import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';

const Collections = ({ profile }) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [products, setProducts] = useState([]);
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
  }, [activeCategory]);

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

  // Filter products by category and status
  const filteredProducts = products.filter(
    (p) => (activeCategory === 'ALL' || p.category === activeCategory)
      && p.stock_status !== 'sold'
      && (p.stock_quantity === undefined || p.stock_quantity === null || p.stock_quantity > 0)
  );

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
      <nav className="filter-nav" style={{ marginTop: '0rem' }}>
        {categories.map(cat => (
          <button 
            key={cat} 
            className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <span className="load-tag">LOADING DRAFTS...</span>
        </div>
      ) : (
        <div className="product-grid">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image-wrapper" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer', position: 'relative' }}>
                  <img src={product.image || '/diamond_ring_sketch.png'} alt={product.name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  {product.stock_quantity !== undefined && product.stock_quantity <= 3 && product.stock_quantity > 0 && (
                    <div style={{ position: 'absolute', top: '0.6rem', left: '0.6rem', background: 'rgba(184,134,11,0.92)', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem' }}>
                      ONLY {product.stock_quantity} LEFT
                    </div>
                  )}
                </div>
                <div className="product-info">
                  <div className="product-header">
                    <h3 onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    <span className="price-label">From ₹{parseFloat(product.price).toLocaleString('en-IN')} (Incl. GST)</span>
                  </div>
                  <p className="product-specs">{product.specs || product.description}</p>
                  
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
