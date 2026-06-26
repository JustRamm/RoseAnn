import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import Footer from '../components/Footer';
import { ProductCardSkeleton } from '../components/Skeleton';

const Collections = ({ profile }) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [products, setProducts] = useState([]);
  const [materialFilter, setMaterialFilter] = useState('ALL');
  const [priceFilter, setPriceFilter] = useState(150000);
  const [maxPriceLimit, setMaxPriceLimit] = useState(150000);
  const [sortBy, setSortBy] = useState('newest');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [tempMaterial, setTempMaterial] = useState('ALL');
  const [tempPrice, setTempPrice] = useState(150000);
  const [tempSort, setTempSort] = useState('newest');
  const [ratings, setRatings] = useState({}); // { [product_id]: { avg_rating, review_count } }
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 10;

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    document.title = "Architectural Collections | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Browse the Roseann collections. Filter by rings, pendants, bracelets, and earrings structured on gothic drawing principles.");
    }
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, materialFilter, priceFilter, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const [{ data, error }, { data: ratingSummary }] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .not('seller_id', 'is', null)
          .order('created_at', { ascending: false }),
        supabase
          .from('product_rating_summary')
          .select('product_id, avg_rating, review_count')
      ]);

      if (error) throw error;
      setProducts(data || []);

      // Compute dynamic max price from catalog
      if (data && data.length > 0) {
        const maxP = Math.max(...data.map(p => p.price || 0));
        setPriceFilter(maxP);
        setMaxPriceLimit(maxP);
        setTempPrice(maxP);
      }

      // Map ratings by product_id for fast lookup
      if (ratingSummary) {
        const ratingMap = {};
        ratingSummary.forEach(r => {
          ratingMap[r.product_id] = {
            avg: parseFloat(r.avg_rating),
            count: parseInt(r.review_count)
          };
        });
        setRatings(ratingMap);
      }
    } catch (err) {
      console.error('Error fetching catalog products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['ALL', 'EARRINGS', 'RINGS', 'BRACELETS', 'PENDANTS'];

  // Filter and sort products dynamically
  const filteredProducts = products
    .filter(
      (p) =>
        (activeCategory === 'ALL' || p.category === activeCategory) &&
        (materialFilter === 'ALL' || (p.material && p.material.toLowerCase() === materialFilter.toLowerCase())) &&
        p.price <= priceFilter &&
        p.stock_status !== 'sold' &&
        (p.stock_quantity === undefined || p.stock_quantity === null || p.stock_quantity > 0)
    )
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'price_asc') {
        return a.price - b.price;
      } else if (sortBy === 'price_desc') {
        return b.price - a.price;
      }
      return 0;
    });

  const indexOfLastProduct = currentPage * cardsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - cardsPerPage;
  const paginatedProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / cardsPerPage);

  const handleAddToCart = async (product) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please register/login to add blueprints to your archive.');
        return;
      }

      // Check if already in cart
      const { data: existing, error: checkError } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('product_id', product.id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        // Increment quantity
        const { error: updateError } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + 1 })
          .eq('id', existing.id);
        if (updateError) throw updateError;
      } else {
        // Insert new cart item
        const { error: insertError } = await supabase
          .from('cart_items')
          .insert({
            user_id: session.user.id,
            product_id: product.id,
            quantity: 1
          });
        if (insertError) throw insertError;
      }

      window.dispatchEvent(new Event('cart-updated'));
      alert(`Added "${product.name}" to your blueprint review.`);
    } catch (err) {
      console.error('Error adding to cart:', err.message);
      alert('Could not update your basket. Please try again.');
    }
  };

  const handleAddToWishlist = async (product) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login to archive designs.');
        return;
      }

      const { error } = await supabase
        .from('wishlist_items')
        .insert({
          user_id: session.user.id,
          product_id: product.id
        });

      if (error) {
        if (error.code === '23505') {
          alert('This piece is already curated in your archive.');
        } else {
          throw error;
        }
      } else {
        window.dispatchEvent(new Event('wishlist-updated'));
        alert(`Curated "${product.name}" into your personal archive.`);
      }
    } catch (err) {
      console.error('Error adding to wishlist:', err.message);
    }
  };

  return (
    <div className="collections-page animate-fade">
      <nav className="filter-nav" style={{ marginTop: '0rem', display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '3rem', borderTop: '1px solid rgba(0,0,0,0.05)', borderBottom: '1px solid rgba(0,0,0,0.05)', padding: '2rem 2rem' }}>
        <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {cat}
            </button>
          ))}
          
          {/* Toggle Button for Filter Popup Modal */}
          <button 
            onClick={() => {
              setTempMaterial(materialFilter);
              setTempPrice(priceFilter);
              setTempSort(sortBy);
              setIsFilterModalOpen(true);
            }}
            className="filter-toggle-modal-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.65rem',
              fontWeight: '700',
              letterSpacing: '0.15em',
              color: 'var(--accent-color)',
              background: 'none',
              border: '1px solid rgba(140, 98, 57, 0.25)',
              padding: '0.6rem 1.2rem',
              cursor: 'pointer',
              textTransform: 'uppercase',
              transition: 'all 0.3s',
              marginLeft: '0.5rem',
              borderRadius: '2px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(140, 98, 57, 0.05)';
              e.currentTarget.style.borderColor = 'var(--accent-color)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = 'rgba(140, 98, 57, 0.25)';
            }}
          >
            <i className="ph ph-sliders"></i> Filter / Sort
          </button>
        </div>
      </nav>

      {/* FILTER & SORT MODAL POPUP */}
      <AnimatePresence>
        {isFilterModalOpen && (
          <motion.div 
            className="filter-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(5px)',
              zIndex: 99999,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '1.5rem'
            }}
            onClick={() => setIsFilterModalOpen(false)}
          >
            <motion.div
              className="filter-modal-content"
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              style={{
                width: '100%',
                maxWidth: '460px',
                background: '#ffffff',
                padding: '2.5rem',
                borderRadius: '3px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '2rem'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '1rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: '400', margin: 0, letterSpacing: '0.05em', color: 'var(--text-dark)' }}>
                  Filter & Sort Blueprints
                </h3>
                <button 
                  onClick={() => setIsFilterModalOpen(false)}
                  style={{ fontSize: '1.25rem', color: '#888', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  aria-label="Close filters"
                >
                  <i className="ph ph-x"></i>
                </button>
              </div>

              {/* Form Body */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
                
                {/* Predefined Material Selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                    Material Selection
                  </label>
                  <select 
                    value={tempMaterial} 
                    onChange={(e) => setTempMaterial(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.8rem 1rem',
                      fontSize: '0.8rem',
                      fontFamily: 'var(--font-sans)',
                      border: '1px solid rgba(0,0,0,0.15)',
                      background: '#fff',
                      outline: 'none',
                      fontWeight: '600',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="ALL">All Materials</option>
                    <option value="Gold">Gold</option>
                    <option value="Silver">Silver</option>
                    <option value="Platinum">Platinum</option>
                    <option value="Rose Gold">Rose Gold</option>
                  </select>
                </div>

                {/* Price Slider */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                    Max Price Limit
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <input 
                      type="range" 
                      min="0" 
                      max={maxPriceLimit || 150000} 
                      step="1000"
                      value={tempPrice} 
                      onChange={(e) => setTempPrice(parseFloat(e.target.value))}
                      style={{
                        width: '100%',
                        accentColor: 'var(--accent-color)',
                        cursor: 'pointer',
                        height: '4px',
                        background: '#e0e0e0',
                        outline: 'none'
                      }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#888', fontWeight: '700' }}>
                      <span>₹0</span>
                      <span style={{ color: 'var(--accent-color)', fontWeight: '800' }}>₹{tempPrice.toLocaleString('en-IN')}</span>
                      <span>₹{(maxPriceLimit || 150000).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Sorting options with Arrows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                    Sort Criteria
                  </label>
                  <select 
                    value={tempSort} 
                    onChange={(e) => setTempSort(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.8rem 1rem',
                      fontSize: '0.8rem',
                      fontFamily: 'var(--font-sans)',
                      border: '1px solid rgba(0,0,0,0.15)',
                      background: '#fff',
                      outline: 'none',
                      fontWeight: '600',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="newest">Newest Arrivals</option>
                    <option value="price_asc">Price: Low to High ↑</option>
                    <option value="price_desc">Price: High to Low ↓</option>
                  </select>
                </div>

              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                <button 
                  onClick={() => {
                    setTempMaterial('ALL');
                    setTempPrice(maxPriceLimit);
                    setTempSort('newest');
                  }}
                  style={{
                    flex: 1,
                    padding: '0.85rem',
                    border: '1px solid rgba(0,0,0,0.1)',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    background: '#fff',
                    color: '#1a1a1a'
                  }}
                  onMouseEnter={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.3)'}
                  onMouseLeave={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.1)'}
                >
                  Reset
                </button>
                <button 
                  onClick={() => {
                    setMaterialFilter(tempMaterial);
                    setPriceFilter(tempPrice);
                    setSortBy(tempSort);
                    setIsFilterModalOpen(false);
                  }}
                  style={{
                    flex: 2,
                    padding: '0.85rem',
                    background: 'var(--text-dark)',
                    color: '#fff',
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    border: '1px solid var(--text-dark)'
                  }}
                  onMouseEnter={(e) => e.target.style.background = 'var(--accent-color)'}
                  onMouseLeave={(e) => e.target.style.background = 'var(--text-dark)'}
                >
                  Apply Filters
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="product-grid animate-fade" style={{ marginTop: '2rem' }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="product-grid">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image-wrapper" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer', position: 'relative' }}>
                  <img src={product.image || '/diamond_ring_sketch.png'} alt={`${product.name} - Gothic Architectural Jewelry Design Blueprint`} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  
                  {/* Promotional Badges (Top-Left) */}
                  <div style={{ position: 'absolute', top: '0.6rem', left: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', zIndex: 10 }}>
                    {product.is_best_seller && (
                      <div style={{ background: '#8c6239', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        BEST SELLER
                      </div>
                    )}
                    {product.is_new_arrival && (
                      <div style={{ background: '#1a1a1a', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        NEW ARRIVAL
                      </div>
                    )}
                  </div>

                  {/* Stock Availability status indicator (Top-Right if < 5) */}
                  {product.stock_quantity !== undefined && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                    <div style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', background: '#b22222', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', zIndex: 10 }}>
                      ONLY {product.stock_quantity} LEFT
                    </div>
                  )}
                </div>
                <div className="product-info">
                  <div className="product-header">
                    <h3 onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    <span className="price-label">From ₹{parseFloat(product.price).toLocaleString('en-IN')} (Incl. GST)</span>
                  </div>
                  <p className="product-specs">
                    {product.material ? `${product.material} • ` : ''}{product.specs || product.description}
                  </p>
                  
                  {/* Star Rating Display */}
                  {ratings[product.id] ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.8rem' }}>
                      <div style={{ display: 'flex', gap: '0.1rem', color: '#8c6239' }}>
                        {[1,2,3,4,5].map(star => (
                          <i
                            key={star}
                            className={`ph-star ${star <= Math.round(ratings[product.id].avg) ? 'ph-fill' : 'ph'}`}
                            style={{ fontSize: '0.7rem' }}
                          ></i>
                        ))}
                      </div>
                      <span style={{ fontSize: '0.6rem', color: '#8c6239', fontWeight: '700' }}>
                        {ratings[product.id].avg.toFixed(1)}
                      </span>
                      <span style={{ fontSize: '0.55rem', color: '#aaa', letterSpacing: '0.05em' }}>
                        ({ratings[product.id].count})
                      </span>
                    </div>
                  ) : (
                    <div style={{ marginBottom: '0.8rem', fontSize: '0.55rem', color: '#ccc', letterSpacing: '0.05em' }}>
                      NO REVIEWS YET
                    </div>
                  )}

                  {profile?.role === 'admin' ? (
                    <div className="admin-pdt-preview-badge" style={{ fontSize: '0.7rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em', marginTop: '1rem', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '0.8rem', textAlign: 'center' }}>
                      ADMIN BLUEPRINT PREVIEW
                    </div>
                  ) : (
                    <div className="product-actions-btn-group">
                      <button className="add-cart-btn" onClick={() => handleAddToCart(product)}>
                        <i className="ph ph-shopping-bag"></i> ADD TO BASKET
                      </button>
                      <button className="add-wishlist-btn" onClick={() => handleAddToWishlist(product)}>
                        <i className="ph ph-heart"></i>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            ))
          ) : (
            <div className="no-products-dossier">
              <i className="ph ph-compass-draw"></i>
              <p>No available blueprints registered under {activeCategory === 'ALL' ? 'any' : activeCategory} category.</p>
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination-container">
          <button 
            className="pagination-btn prev" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          >
            ← PREVIOUS
          </button>
          
          <div className="pagination-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                className={`pagination-number-btn ${currentPage === num ? 'active' : ''}`}
                onClick={() => setCurrentPage(num)}
              >
                {num}
              </button>
            ))}
          </div>

          <button 
            className="pagination-btn next" 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          >
            NEXT →
          </button>
        </div>
      )}



      <Footer />

      <style>{`
        .collections-page {
          display: flex;
          flex-direction: column;
          gap: 6rem;
          padding-top: 1.5rem;
        }

        .collections-header {
          text-align: center;
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .collections-title {
          font-size: 4.5rem;
          font-weight: 400;
          color: var(--text-dark);
        }

        .collections-intro {
          font-size: 1.1rem;
          line-height: 1.7;
          color: #666;
        }

        .filter-nav {
          display: flex;
          justify-content: center;
          gap: 3rem;
          border-top: 1px solid rgba(0,0,0,0.05);
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding: 2rem 0;
        }

        .filter-btn {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          color: #999;
          font-weight: 600;
          position: relative;
          transition: color 0.3s;
        }

        .filter-btn.active {
          color: var(--accent-color);
        }

        .filter-btn.active::after {
          content: '';
          position: absolute;
          bottom: -0.5rem;
          left: 0;
          width: 100%;
          height: 1px;
          background-color: var(--accent-color);
        }

        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 8rem 0;
        }

        .load-tag {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
        }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2rem 1.2rem;
          padding: 0 2rem;
        }

        .product-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .product-image-wrapper {
          aspect-ratio: 1 / 1;
          background-color: #f9f9f9;
          overflow: hidden;
          border: 1px solid rgba(0,0,0,0.02);
        }

        .product-image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s ease;
        }

        .product-card:hover .product-image-wrapper img {
          transform: scale(1.05);
        }

        .product-header {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          margin-bottom: 0.3rem;
        }

        .product-header h3 {
          font-size: 1.15rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .price-label {
          font-size: 0.8rem;
          color: var(--accent-color);
          font-weight: 600;
        }

        .product-specs {
          font-size: 0.55rem;
          letter-spacing: 0.12em;
          color: #555;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }

        .product-actions-btn-group {
          display: flex;
          gap: 0.8rem;
        }

        .add-cart-btn {
          flex: 1;
          background: #1a1a1a;
          color: #fff;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: all 0.3s;
        }

        .add-cart-btn:hover {
          background: #333;
        }

        .add-wishlist-btn {
          width: 44px;
          border: 1px solid rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          color: #666;
          transition: all 0.3s;
        }

        .add-wishlist-btn:hover {
          border-color: #8c6239;
          color: #8c6239;
        }

        .no-products-dossier {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 6rem 0;
          border: 1px dashed rgba(0,0,0,0.1);
          color: #999;
          font-size: 0.9rem;
        }

        .no-products-dossier i {
          font-size: 3rem;
          color: #8c6239;
          opacity: 0.5;
        }



        .pagination-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          margin-top: 4rem;
          padding: 2rem 0;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .pagination-btn {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #1a1a1a;
          background: transparent;
          border: 1px solid rgba(0,0,0,0.15);
          padding: 0.8rem 1.8rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .pagination-btn:hover:not(:disabled) {
          border-color: #8c6239;
          color: #8c6239;
          transform: translateY(-1px);
        }

        .pagination-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .pagination-numbers {
          display: flex;
          gap: 0.5rem;
        }

        .pagination-number-btn {
          font-size: 0.75rem;
          font-weight: 600;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          background: transparent;
          color: #777;
          cursor: pointer;
          transition: all 0.3s;
        }

        .pagination-number-btn:hover {
          color: #1a1a1a;
        }

        .pagination-number-btn.active {
          color: #fff;
          background: #8c6239;
          border-color: #8c6239;
        }

        @media (max-width: 1200px) {
          .product-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }

        @media (max-width: 1024px) {
          .product-grid {
            grid-template-columns: repeat(3, 1fr);
          }
          .collections-title {
            font-size: 3rem;
          }
          .cta-title {
            font-size: 2.5rem;
          }
        }

        @media (max-width: 768px) {
          .product-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 480px) {
          .product-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Collections;
