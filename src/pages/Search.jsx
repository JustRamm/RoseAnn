import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';
import { ProductCardSkeleton } from '../components/Skeleton';

const Search = ({ profile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract query parameter
  const getQueryParam = () => {
    return new URLSearchParams(location.search).get('q') || '';
  };
  
  const [query, setQuery] = useState(getQueryParam());
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [ratings, setRatings] = useState({});
  const [recommendations, setRecommendations] = useState([]);

  // Sync state if query in URL changes (e.g. from navbar search)
  useEffect(() => {
    const urlQuery = getQueryParam();
    setQuery(urlQuery);
  }, [location.search]);

  // Fetch all products + ratings
  useEffect(() => {
    const loadSearchData = async () => {
      try {
        setLoading(true);
        const [{ data: pdts, error: pdtsError }, { data: ratingSummary }] = await Promise.all([
          supabase
            .from('products')
            .select('*')
            .not('seller_id', 'is', null)
            .order('created_at', { ascending: false }),
          supabase
            .from('product_rating_summary')
            .select('product_id, avg_rating, review_count')
        ]);

        if (pdtsError) throw pdtsError;
        
        setProducts(pdts || []);

        // Load top 4 items for empty search recommendations
        const recommendedItems = (pdts || []).slice(0, 4);
        setRecommendations(recommendedItems);

        // Map ratings by product_id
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
        console.error('Error loading search page content:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadSearchData();
  }, []);

  // Filter products based on search term
  useEffect(() => {
    if (!query.trim()) {
      setFilteredProducts([]);
      return;
    }

    const q = query.toLowerCase().trim();
    const words = q.split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      setFilteredProducts([]);
      return;
    }

    const filtered = products.filter(p => {
      // We check if all typed words are matched somewhere in name, category, material, specs, description, tags, price
      return words.every(word => {
        const nameMatch = (p.name || '').toLowerCase().includes(word);
        const catMatch = (p.category || '').toLowerCase().includes(word);
        const matMatch = (p.material || '').toLowerCase().includes(word);
        const descMatch = (p.description || '').toLowerCase().includes(word);
        const specsMatch = (p.specs || '').toLowerCase().includes(word);
        const tagsMatch = (p.tags || []).some(t => t.toLowerCase().includes(word));
        
        // Price matching: e.g. "under 10000" or just matching numeric bounds
        const priceNum = parseFloat(word.replace(/[^0-9]/g, ''));
        const priceMatch = !isNaN(priceNum) && p.price <= priceNum;
        
        return nameMatch || catMatch || matMatch || descMatch || specsMatch || tagsMatch || priceMatch;
      });
    });

    setFilteredProducts(filtered);
  }, [query, products]);

  // Handle Add to Cart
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

  // Handle Add to Wishlist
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

  // Submit search refinement
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    // Save to local storage
    try {
      const saved = JSON.parse(localStorage.getItem('ra_recent_searches') || '[]');
      const updated = [query.trim(), ...saved.filter(s => s !== query.trim())].slice(0, 6);
      localStorage.setItem('ra_recent_searches', JSON.stringify(updated));
    } catch (_) {}
    
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  // Highlight matches text function
  const highlightText = (text, queryStr) => {
    if (!text) return '';
    if (!queryStr) return text;
    
    const words = queryStr.split(/\s+/).filter(Boolean);
    if (words.length === 0) return text;
    
    const escapedWords = words.map(w => w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const regex = new RegExp(`(${escapedWords.join('|')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} style={{ backgroundColor: 'rgba(140, 98, 57, 0.25)', color: 'inherit', padding: '0 2px', borderRadius: '2px', fontWeight: 'bold' }}>{part}</mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="search-page animate-fade">
      
      {/* Search Header and Refinement Input */}
      <div className="search-header-section">
        <h1 className="search-page-title">Search Archives</h1>
        <p className="search-page-subtitle">
          {query.trim() 
            ? `Displaying blueprint coordinates matching: "${query}"`
            : 'Explore the blueprint catalog of fine jewelry.'}
        </p>

        <form onSubmit={handleSearchSubmit} className="search-refinement-form">
          <div className="search-input-wrapper">
            <i className="ph ph-magnifying-glass search-field-icon"></i>
            <input
              type="text"
              placeholder="Search by name, category, material, tags..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="search-refinement-input"
            />
            {query && (
              <button 
                type="button" 
                onClick={() => setQuery('')} 
                className="search-clear-btn"
              >
                Clear
              </button>
            )}
          </div>
          <button type="submit" className="search-submit-btn">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="product-grid animate-fade" style={{ marginTop: '2rem' }}>
          {[1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="search-results-content">
          {filteredProducts.length > 0 ? (
            <>
              <div className="results-count-bar">
                <span>{filteredProducts.length} blueprint{filteredProducts.length === 1 ? '' : 's'} registered</span>
              </div>

              <div className="product-grid">
                {filteredProducts.map(product => (
                  <div key={product.id} className="product-card">
                    <div 
                      className="product-image-wrapper" 
                      onClick={() => navigate(`/product/${product.id}`)} 
                      style={{ cursor: 'pointer', position: 'relative' }}
                    >
                      <img 
                        src={product.image || '/diamond_ring_sketch.png'} 
                        alt={product.name} 
                        onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} 
                      />
                      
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

                      {/* Stock availability warning (Top-Right if < 5) */}
                      {product.stock_quantity !== undefined && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                        <div className="stock-alert-badge" style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', background: '#b22222', zIndex: 10 }}>
                          ONLY {product.stock_quantity} LEFT
                        </div>
                      )}
                    </div>
                    <div className="product-info">
                      <div className="product-header">
                        <h3 onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                          {highlightText(product.name, query)}
                        </h3>
                        <span className="price-label">From ₹{parseFloat(product.price).toLocaleString('en-IN')} (Incl. GST)</span>
                      </div>
                      
                      {/* Meta information row (Category and Material) */}
                      <p className="product-meta">
                        Category: <span className="highlight-wrapper">{highlightText(product.category, query)}</span>
                        {product.material && (
                          <>
                            {' • '}
                            Material: <span className="highlight-wrapper">{highlightText(product.material, query)}</span>
                          </>
                        )}
                      </p>

                      <p className="product-specs-description">
                        {highlightText(product.specs || product.description, query)}
                      </p>

                      {/* Render product tags */}
                      {product.tags && product.tags.length > 0 && (
                        <div className="product-tags-row">
                          {product.tags.map((tag, idx) => (
                            <span key={idx} className="product-tag-chip">
                              #{highlightText(tag, query)}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Star Rating Display */}
                      {ratings[product.id] ? (
                        <div className="rating-row">
                          <div className="stars-group">
                            {[1, 2, 3, 4, 5].map(star => (
                              <i
                                key={star}
                                className={`ph-star ${star <= Math.round(ratings[product.id].avg) ? 'ph-fill' : 'ph'}`}
                              ></i>
                            ))}
                          </div>
                          <span className="rating-avg">{ratings[product.id].avg.toFixed(1)}</span>
                          <span className="rating-count">({ratings[product.id].count})</span>
                        </div>
                      ) : (
                        <div className="no-reviews-tag">NO REVIEWS YET</div>
                      )}

                      {profile?.role === 'admin' ? (
                        <div className="admin-blueprint-badge">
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
                ))}
              </div>
            </>
          ) : (
            
            /* Graceful Empty State with Suggestions and Recommendations */
            <div className="search-empty-container">
              <div className="empty-message-box">
                <i className="ph ph-compass-draw empty-icon"></i>
                <h2>No blueprint matches discovered</h2>
                <p>
                  No available designs match your query {query ? `"${query}"` : ''}. We suggest trying different search terms, checking spelling, or browsing catalog filters.
                </p>

                <div className="suggestions-box">
                  <h3>Suggested Search Vectors:</h3>
                  <div className="category-shortcuts-row">
                    {['RINGS', 'EARRINGS', 'PENDANTS', 'BRACELETS'].map(cat => (
                      <button 
                        key={cat} 
                        onClick={() => navigate(`/collections?category=${cat}`)}
                        className="shortcut-btn"
                      >
                        Browse {cat}
                      </button>
                    ))}
                    <button 
                      onClick={() => navigate('/bespoke')}
                      className="shortcut-btn bespoke-shortcut"
                    >
                      Custom CAD Drafting
                    </button>
                  </div>
                </div>
              </div>

              {/* Curated Recommendations */}
              {recommendations.length > 0 && (
                <div className="recommendations-section">
                  <h2 className="recommendations-title">Featured Curations from the Atelier</h2>
                  <div className="product-grid">
                    {recommendations.map(product => (
                      <div key={product.id} className="product-card">
                        <div 
                          className="product-image-wrapper" 
                          onClick={() => navigate(`/product/${product.id}`)}
                          style={{ cursor: 'pointer', position: 'relative' }}
                        >
                          <img 
                            src={product.image || '/diamond_ring_sketch.png'} 
                            alt={product.name} 
                            onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} 
                          />
                          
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

                          {/* Stock status warning (Top-Right if < 5) */}
                          {product.stock_quantity !== undefined && product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                            <div className="stock-alert-badge" style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', background: '#b22222', zIndex: 10 }}>
                              ONLY {product.stock_quantity} LEFT
                            </div>
                          )}
                        </div>
                        <div className="product-info">
                          <div className="product-header">
                            <h3 onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                              {product.name}
                            </h3>
                            <span className="price-label">From ₹{parseFloat(product.price).toLocaleString('en-IN')} (Incl. GST)</span>
                          </div>
                          <p className="product-specs-description">{product.specs || product.description}</p>
                          
                          {ratings[product.id] ? (
                            <div className="rating-row">
                              <div className="stars-group">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <i
                                    key={star}
                                    className={`ph-star ${star <= Math.round(ratings[product.id].avg) ? 'ph-fill' : 'ph'}`}
                                  ></i>
                                ))}
                              </div>
                              <span className="rating-avg">{ratings[product.id].avg.toFixed(1)}</span>
                              <span className="rating-count">({ratings[product.id].count})</span>
                            </div>
                          ) : (
                            <div className="no-reviews-tag">NO REVIEWS YET</div>
                          )}

                          <div className="product-actions-btn-group">
                            <button className="add-cart-btn" onClick={() => handleAddToCart(product)}>
                              <i className="ph ph-shopping-bag"></i> ADD TO BASKET
                            </button>
                            <button className="add-wishlist-btn" onClick={() => handleAddToWishlist(product)}>
                              <i className="ph ph-heart"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <Footer />

      {/* Styled specifically for Search Page */}
      <style>{`
        .search-page {
          display: flex;
          flex-direction: column;
          gap: 4rem;
          padding-top: 3rem;
          min-height: 80vh;
        }

        .search-header-section {
          text-align: center;
          max-width: 650px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 0 1rem;
        }

        .search-page-title {
          font-size: 3.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          letter-spacing: 0.05em;
          color: var(--text-dark);
        }

        .search-page-subtitle {
          font-size: 0.85rem;
          color: var(--text-light);
          letter-spacing: 0.05em;
          font-family: var(--font-sans);
          line-height: 1.6;
        }

        .search-refinement-form {
          display: flex;
          gap: 0.75rem;
          margin-top: 1.5rem;
          width: 100%;
        }

        .search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
        }

        .search-field-icon {
          position: absolute;
          left: 1rem;
          color: var(--accent-color);
          font-size: 1.2rem;
        }

        .search-refinement-input {
          width: 100%;
          padding: 0.85rem 1rem 0.85rem 2.8rem;
          border: 1px solid rgba(0, 0, 0, 0.1);
          font-size: 0.9rem;
          font-family: var(--font-sans);
          outline: none;
          background-color: #fafafa;
          transition: border-color 0.3s;
        }

        .search-refinement-input:focus {
          border-color: var(--accent-color);
          background-color: #fff;
        }

        .search-clear-btn {
          position: absolute;
          right: 1rem;
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--accent-color);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .search-submit-btn {
          padding: 0.85rem 2rem;
          background-color: var(--accent-color);
          color: white;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          transition: background-color 0.3s;
        }

        .search-submit-btn:hover {
          background-color: var(--accent-hover);
        }

        .search-results-content {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .results-count-bar {
          padding: 0.5rem 2rem;
          border-bottom: 1px solid rgba(0, 0, 0, 0.04);
          font-size: 0.7rem;
          color: var(--text-light);
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 6rem 0;
        }

        .load-tag {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: var(--accent-color);
          font-weight: 700;
        }

        /* Product Grid matching collections */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 2.5rem 1.5rem;
          padding: 0 2rem;
        }

        @media (min-width: 1200px) {
          .product-grid {
            grid-template-columns: repeat(4, 1fr);
          }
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

        .stock-alert-badge {
          position: absolute;
          top: 0.6rem;
          left: 0.6rem;
          background: rgba(184, 134, 11, 0.92);
          color: #fff;
          font-size: 0.55rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 0.25rem 0.6rem;
        }

        .product-info {
          display: flex;
          flex-direction: column;
        }

        .product-header {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          margin-bottom: 0.5rem;
        }

        .product-header h3 {
          font-size: 1.15rem;
          font-family: var(--font-serif);
          font-weight: 400;
          color: var(--text-dark);
        }

        .price-label {
          font-size: 0.8rem;
          color: var(--accent-color);
          font-weight: 600;
        }

        .product-meta {
          font-size: 0.6rem;
          color: #777;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
          font-weight: 650;
        }

        .product-specs-description {
          font-size: 0.75rem;
          color: var(--text-light);
          line-height: 1.5;
          margin-bottom: 0.8rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .product-tags-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.3rem;
          margin-bottom: 0.8rem;
        }

        .product-tag-chip {
          font-size: 0.6rem;
          background-color: rgba(140, 98, 57, 0.05);
          color: var(--accent-color);
          padding: 0.2rem 0.5rem;
          border-radius: 2px;
          font-weight: 600;
          letter-spacing: 0.02em;
        }

        .rating-row {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-bottom: 1rem;
        }

        .stars-group {
          display: flex;
          gap: 0.1rem;
          color: var(--accent-color);
          font-size: 0.7rem;
        }

        .rating-avg {
          font-size: 0.65rem;
          color: var(--accent-color);
          font-weight: 700;
        }

        .rating-count {
          font-size: 0.6rem;
          color: #aaa;
          letter-spacing: 0.05em;
        }

        .no-reviews-tag {
          margin-bottom: 1rem;
          font-size: 0.55rem;
          color: #ccc;
          letter-spacing: 0.05em;
          font-weight: 700;
        }

        .admin-blueprint-badge {
          font-size: 0.7rem;
          color: var(--accent-color);
          font-weight: 700;
          letter-spacing: 0.1em;
          margin-top: 0.5rem;
          border: 1px dashed rgba(140, 98, 57, 0.3);
          padding: 0.8rem;
          text-align: center;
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
          border-color: var(--accent-color);
          color: var(--accent-color);
        }

        /* Empty State Styles */
        .search-empty-container {
          padding: 2rem 2rem 4rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 5rem;
          align-items: center;
        }

        .empty-message-box {
          max-width: 550px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.2rem;
        }

        .empty-icon {
          font-size: 3rem;
          color: var(--accent-color);
          margin-bottom: 0.5rem;
          opacity: 0.7;
        }

        .empty-message-box h2 {
          font-size: 2rem;
          font-family: var(--font-serif);
          font-weight: 400;
          color: var(--text-dark);
        }

        .empty-message-box p {
          font-size: 0.85rem;
          color: var(--text-light);
          line-height: 1.6;
        }

        .suggestions-box {
          margin-top: 1.5rem;
          width: 100%;
          border-top: 1px solid rgba(0,0,0,0.06);
          padding-top: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .suggestions-box h3 {
          font-size: 0.8rem;
          font-family: var(--font-sans);
          font-weight: 700;
          color: var(--accent-color);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .category-shortcuts-row {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.6rem;
        }

        .shortcut-btn {
          padding: 0.6rem 1.2rem;
          border: 1px solid rgba(0,0,0,0.1);
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          transition: all 0.3s;
        }

        .shortcut-btn:hover {
          border-color: var(--accent-color);
          color: var(--accent-color);
          background-color: rgba(140, 98, 57, 0.02);
        }

        .bespoke-shortcut {
          background-color: var(--text-dark);
          color: white;
          border-color: var(--text-dark);
        }

        .bespoke-shortcut:hover {
          background-color: #333;
          color: white;
          border-color: #333;
        }

        /* Recommendations Section */
        .recommendations-section {
          width: 100%;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
          padding-top: 4rem;
        }

        .recommendations-title {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          text-align: center;
          margin-bottom: 3rem;
          color: var(--text-dark);
          letter-spacing: 0.02em;
        }
      `}</style>
    </div>
  );
};

export default Search;
