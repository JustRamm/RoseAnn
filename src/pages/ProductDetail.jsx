import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const isVideoUrl = (url) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0];
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(cleanUrl);
};

const ProductDetail = ({ profile }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeMediaUrl, setActiveMediaUrl] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProduct(data);
      setActiveMediaUrl(data.image || (data.media && data.media[0]) || '');
    } catch (err) {
      console.error('Error fetching product details:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setActionLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please register/login to add blueprints to your archive.');
        navigate('/auth');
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

      // Dispatch global custom event for Navbar count update
      window.dispatchEvent(new Event('cart-updated'));
      alert(`Added "${product.name}" to your blueprint review.`);
    } catch (err) {
      console.error('Error adding to cart:', err.message);
      alert('Could not update your basket. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!product) return;
    setActionLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login to archive designs.');
        navigate('/auth');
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
        // Dispatch global custom event for Navbar count update
        window.dispatchEvent(new Event('wishlist-updated'));
        alert(`Curated "${product.name}" into your personal archive.`);
      }
    } catch (err) {
      console.error('Error adding to wishlist:', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="product-detail-page loading">
        <div className="loader-container">
          <div className="spinner"></div>
          <span className="load-tag">DECRYPTING DESIGN SCHEMATICS...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page missing-product">
        <div className="error-box">
          <i className="ph ph-compass-draw"></i>
          <h2>Design Missing</h2>
          <p>The requested jewelry blueprint could not be recovered from our archives.</p>
          <Link to="/collections" className="btn btn-primary">RETURN TO CATALOG</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-page animate-fade">
      <div className="detail-breadcrumb">
        <Link to="/collections">← RETURN TO ATELIER CATALOG</Link>
      </div>

      <div className="detail-grid">
        {/* LEFT COLUMN: PRODUCT IMAGE */}
        <div className="detail-image-panel">
          <div className="image-frame" style={{ position: 'relative', width: '100%', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#faf9f6', overflow: 'hidden' }}>
            <div className="frame-corner top-left"></div>
            <div className="frame-corner top-right"></div>
            <div className="frame-corner bottom-left"></div>
            <div className="frame-corner bottom-right"></div>
            {isVideoUrl(activeMediaUrl) ? (
              <video 
                src={activeMediaUrl} 
                controls 
                muted 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <img 
                src={activeMediaUrl || product.image} 
                alt={product.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} 
              />
            )}
          </div>
          {product.media && product.media.length > 1 && (
            <div className="gallery-thumbnails" style={{ display: 'flex', gap: '0.8rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              {product.media.map((url, idx) => (
                <div 
                  key={url} 
                  onClick={() => setActiveMediaUrl(url)} 
                  style={{ 
                    width: '60px', 
                    height: '60px', 
                    border: activeMediaUrl === url ? '2px solid #8c6239' : '1px solid rgba(0,0,0,0.1)', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    background: '#fff',
                    overflow: 'hidden'
                  }}
                >
                  {isVideoUrl(url) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifySelf: 'center', color: '#8c6239' }}>
                      <i className="ph ph-video-camera" style={{ fontSize: '1.4rem' }}></i>
                      <span style={{ fontSize: '0.45rem', fontWeight: '800' }}>PLAY</span>
                    </div>
                  ) : (
                    <img src={url} alt={`Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="technical-blueprint-specs">
            <span className="spec-label">MODEL REGISTRATION: {product.id.substring(0,8).toUpperCase()}</span>
            <span className="spec-label">CATEGORIZATION: {product.category}</span>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT INFO & ACTIONS */}
        <div className="detail-info-panel">
          <div className="detail-header-block">
            <span className="category-overline">{product.category}</span>
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-price">₹{parseFloat(product.price).toLocaleString('en-IN')}</div>
          </div>

          <div className="detail-description-block">
            <h3>DESIGN DESCRIPTION</h3>
            <p className="narrative-text">{product.description || 'No descriptive narrative registered for this masterpiece. A custom study in high jewelry form.'}</p>
          </div>

          <div className="detail-specs-block">
            <h3>BLUEPRINT SCHEMATICS</h3>
            <p className="specs-text">{product.specs || '18K GOLD • EXCLUSIVE GEM GEOMETRY'}</p>
          </div>

          {profile?.role === 'admin' ? (
            <div className="admin-detail-preview">
              <i className="ph ph-shield-check"></i>
              <span>ADMINISTRATIVE PREVIEW MODE — CUSTOMER INTERACTIONS ARE DISABLED ON THIS VIEW.</span>
            </div>
          ) : (
            <div className="detail-actions-block">
              <button 
                className="btn-add-basket" 
                onClick={handleAddToCart}
                disabled={actionLoading}
              >
                <i className="ph ph-shopping-bag"></i> ADD TO BASKET
              </button>
              <button 
                className="btn-add-wishlist" 
                onClick={handleAddToWishlist}
                disabled={actionLoading}
              >
                <i className="ph ph-heart"></i> CURATE DESIGN
              </button>
            </div>
          )}

          <div className="guarantee-box">
            <div className="guarantee-header">
              <i className="ph ph-certificate"></i>
              <span>ATELIER VERIFICATION</span>
            </div>
            <p>Every Roseann architectural design features a micro-engraved serial signature, certifying its structural geometry and gemstone origin.</p>
          </div>
        </div>
      </div>

      <style>{`
        .product-detail-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem 2rem 4rem;
          color: var(--text-dark);
          position: relative;
        }

        .product-detail-page.loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .product-detail-page.missing-product {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .error-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          border: 1px dashed rgba(0,0,0,0.1);
          padding: 4rem;
          max-width: 500px;
          text-align: center;
        }

        .error-box i {
          font-size: 3rem;
          color: var(--accent-color);
        }

        .detail-breadcrumb {
          margin-bottom: 3rem;
        }

        .detail-breadcrumb a {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--accent-color);
          transition: color 0.3s;
        }

        .detail-breadcrumb a:hover {
          color: var(--text-dark);
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 6rem;
        }

        .detail-image-panel {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          border: 1px solid rgba(0, 0, 0, 0.08);
          background: #fafaf9;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }

        .image-frame img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .frame-corner {
          position: absolute;
          width: 8px;
          height: 8px;
          border-color: #8c6239;
          border-style: solid;
          border-width: 0;
        }

        .frame-corner.top-left {
          top: -1px;
          left: -1px;
          border-top-width: 1px;
          border-left-width: 1px;
        }

        .frame-corner.top-right {
          top: -1px;
          right: -1px;
          border-top-width: 1px;
          border-right-width: 1px;
        }

        .frame-corner.bottom-left {
          bottom: -1px;
          left: -1px;
          border-bottom-width: 1px;
          border-left-width: 1px;
        }

        .frame-corner.bottom-right {
          bottom: -1px;
          right: -1px;
          border-bottom-width: 1px;
          border-right-width: 1px;
        }

        .technical-blueprint-specs {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
          padding-top: 1rem;
        }

        .spec-label {
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
        }

        .detail-info-panel {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .detail-header-block {
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
          padding-bottom: 2rem;
        }

        .category-overline {
          font-size: 0.6rem;
          letter-spacing: 0.25em;
          color: var(--accent-color);
          font-weight: 700;
          display: block;
          margin-bottom: 0.8rem;
        }

        .detail-title {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 1.1;
          margin-bottom: 1rem;
        }

        .detail-price {
          font-size: 1.8rem;
          font-family: var(--font-serif);
          color: var(--accent-color);
        }

        .detail-description-block h3,
        .detail-specs-block h3 {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #999;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .narrative-text {
          font-size: 0.95rem;
          line-height: 1.8;
          color: #444;
        }

        .specs-text {
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: var(--text-dark);
          font-weight: 600;
          text-transform: uppercase;
        }

        .admin-detail-preview {
          border: 1px dashed rgba(140, 98, 57, 0.3);
          background: rgba(140, 98, 57, 0.02);
          color: var(--accent-color);
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        .admin-detail-preview i {
          font-size: 1.5rem;
        }

        .detail-actions-block {
          display: flex;
          gap: 1.5rem;
        }

        .btn-add-basket {
          flex: 1;
          background: var(--accent-color);
          color: white;
          border: 1px solid var(--accent-color);
          padding: 1.2rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
        }

        .btn-add-basket:hover:not(:disabled) {
          background: var(--accent-hover);
          border-color: var(--accent-hover);
        }

        .btn-add-wishlist {
          width: 180px;
          background: transparent;
          color: var(--text-dark);
          border: 1px solid rgba(0, 0, 0, 0.15);
          padding: 1.2rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn-add-wishlist:hover:not(:disabled) {
          border-color: var(--accent-color);
          color: var(--accent-color);
        }

        .btn-add-basket:disabled,
        .btn-add-wishlist:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .guarantee-box {
          border: 1px solid rgba(0, 0, 0, 0.05);
          padding: 2rem;
          background: #fafaf9;
        }

        .guarantee-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.65rem;
          letter-spacing: 0.25em;
          font-weight: 700;
          color: var(--accent-color);
          margin-bottom: 0.8rem;
        }

        .guarantee-header i {
          font-size: 1.2rem;
        }

        .guarantee-box p {
          font-size: 0.75rem;
          line-height: 1.6;
          color: #777;
        }

        @media (max-width: 900px) {
          .detail-grid {
            grid-template-columns: 1fr;
            gap: 4rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;
