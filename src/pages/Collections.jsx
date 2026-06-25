import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const Collections = ({ profile }) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .not('seller_id', 'is', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching catalog products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['ALL', 'EARRINGS', 'RINGS', 'BRACELETS', 'PENDANTS'];

  // Filter products by category and status
  const filteredProducts = products.filter(
    (p) => (activeCategory === 'ALL' || p.category === activeCategory) && p.stock_status !== 'sold'
  );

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
      <header className="collections-header">
        <div className="overline">FOUNDATIONS OF ELEGANCE</div>
        <h1 className="collections-title">Architectural {activeCategory === 'ALL' ? 'Collection' : activeCategory.charAt(0) + activeCategory.slice(1).toLowerCase()}</h1>
        <p className="collections-intro">
          Inspired by the skeletal strength of gothic arches and the precision of modern industrial design. 
          Each piece in this collection is a study of structure, balancing the ethereal lightness of 
          diamonds with the grounded strength of architectural gold.
        </p>
      </header>

      <nav className="filter-nav">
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
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image-wrapper" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                  <img src={product.image} alt={product.name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                </div>
                <div className="product-info">
                  <div className="product-header">
                    <h3 onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    <span className="price-label">From ₹{parseFloat(product.price).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="product-specs">{product.specs || product.description}</p>
                  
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

      <section className="journey-cta">
        <div className="overline">PERSONAL CONSULTATION</div>
        <h2 className="cta-title">Begin Your Design Journey</h2>
        <p className="cta-desc">
          Our master jewelers and architects collaborate to bring your vision to life. Schedule a bespoke session at our atelier.
        </p>
        <div className="cta-actions">
          <button className="btn btn-primary">BOOK ATELIER VISIT</button>
          <button className="btn btn-secondary">DIGITAL LOOKBOOK</button>
        </div>
      </section>

      <footer className="simple-footer">
        <div className="footer-logo">ROSE</div>
        <div className="footer-nav">
          <a href="#">Customization</a>
          <a href="#">Contact</a>
          <a href="#">Technical Specifications</a>
          <a href="#">Privacy</a>
          <a href="#">Sustainability</a>
        </div>
        <div className="footer-copyright">
          © 2024 ROSE ARCHITECTURAL JEWELRY. ALL RIGHTS RESERVED.
        </div>
      </footer>

      <style>{`
        .collections-page {
          display: flex;
          flex-direction: column;
          gap: 6rem;
          padding-top: 4rem;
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
          grid-template-columns: repeat(3, 1fr);
          gap: 4rem 2rem;
          padding: 0 3rem;
        }

        .product-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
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
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 0.5rem;
        }

        .product-header h3 {
          font-size: 2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .price-label {
          font-size: 0.85rem;
          color: var(--accent-color);
          font-weight: 600;
        }

        .product-specs {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #555;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }

        .product-actions-btn-group {
          display: flex;
          gap: 1rem;
        }

        .add-cart-btn {
          flex: 1;
          background: #1a1a1a;
          color: #fff;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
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

        .journey-cta {
          background-color: #f6f5f2;
          padding: 8rem 3rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          margin: 0 -3rem;
        }

        .cta-title {
          font-size: 4rem;
          font-weight: 400;
        }

        .cta-desc {
          max-width: 600px;
          line-height: 1.7;
          color: #666;
          margin-bottom: 2rem;
        }

        .cta-actions {
          display: flex;
          gap: 1.5rem;
        }

        .simple-footer {
          padding: 6rem 3rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4rem;
          text-align: center;
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 3rem;
          letter-spacing: 0.2em;
          color: var(--text-dark);
        }

        .footer-nav {
          display: flex;
          gap: 2.5rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        .footer-nav a {
          font-size: 0.85rem;
          color: #555;
          transition: color 0.3s;
        }

        .footer-nav a:hover {
          color: var(--accent-color);
        }

        .footer-copyright {
          font-size: 0.75rem;
          color: #999;
          letter-spacing: 0.1em;
        }

        @media (max-width: 1024px) {
          .product-grid {
            grid-template-columns: repeat(2, 1fr);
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
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Collections;
