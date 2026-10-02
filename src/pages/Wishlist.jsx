import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ProductCardSkeleton } from '../components/Skeleton';
import { playNotificationSound, playCancelSound } from '../utils/audio';

const Wishlist = () => {
  // SEO: private user-specific page — noindex
  useEffect(() => {
    document.title = 'Curated Wishlist | Roseann Atelier';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex, nofollow';
    return () => { meta.content = 'index, follow'; };
  }, []);

  const [archiveItems, setArchiveItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchWishlistItems = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setArchiveItems([]);
        return;
      }

      const { data, error } = await supabase
        .from('wishlist_items')
        .select(`
          id,
          product:products(
            id,
            name,
            price,
            image,
            specs,
            description
          )
        `)
        .eq('user_id', session.user.id);

      if (error) throw error;
      setArchiveItems(data || []);
    } catch (err) {
      console.error('Error loading wishlist:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      fetchWishlistItems(false);
    }, 0);
  }, []);

  const handleRemove = async (itemId) => {
    try {
      const { error } = await supabase
        .from('wishlist_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      setArchiveItems(prev => prev.filter(item => item.id !== itemId));
      window.dispatchEvent(new Event('wishlist-updated'));
      playCancelSound();
    } catch (err) {
      console.error('Error removing wishlist item:', err.message);
    }
  };

  const handleMoveToCart = async (item) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // 1. Add to cart (upsert)
      const { data: existing } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('product_id', item.product.id)
        .maybeSingle();

      if (existing) {
        alert('This design draft is already under review in your basket.');
      } else {
        await supabase
          .from('cart_items')
          .insert({
            user_id: session.user.id,
            product_id: item.product.id,
            quantity: 1
          });
      }

      // 2. Remove from wishlist
      await supabase
        .from('wishlist_items')
        .delete()
        .eq('id', item.id);

      // 3. Update State
      setArchiveItems(prev => prev.filter(i => i.id !== item.id));
      window.dispatchEvent(new Event('cart-updated'));
      window.dispatchEvent(new Event('wishlist-updated'));
      playNotificationSound();
      alert(`Moved "${item.product.name}" to your blueprint review.`);
    } catch (err) {
      console.error('Error moving item to cart:', err.message);
    }
  };

  const totalValue = archiveItems.reduce((acc, item) => acc + parseFloat(item.product?.price || 0), 0);

  return (
    <div className="wishlist-page animate-fade">
      {/* Headings removed as requested */}

      {loading ? (
        <div className="archive-grid animate-fade">
          {[1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : archiveItems.length === 0 ? (
        <div className="empty-wishlist-view animate-fade">
          <i className="ph ph-compass-draw"></i>
          <h2>Your archive is empty.</h2>
          <p>No designs have been saved yet. Explore the collections and archive blueprints that resonate.</p>
          <button className="btn btn-primary" onClick={() => navigate('/collections')}>EXPLORE DESIGNS</button>
        </div>
      ) : (
        <>
          <div className="archive-grid">
            {archiveItems.map(item => (
              <div key={item.id} className="archive-card">
                <div className="card-image-wrapper">
                  <img src={item.product?.image || '/diamond_ring_sketch.png'} alt={`${item.product?.name || 'Saved Design'} - Gothic Architectural Jewelry Design Curation`} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  <button className="remove-btn" onClick={() => handleRemove(item.id)}><i className="ph ph-x"></i></button>
                </div>
                <div className="card-info">
                  <div className="info-row">
                    <h3>{item.product?.name}</h3>
                    <span className="price" style={{ fontSize: '0.8rem', color: '#8c6239', fontWeight: '700', textTransform: 'uppercase' }}>Price upon Inquiry</span>
                  </div>
                  <p className="specs">{item.product?.specs || item.product?.description}</p>
                </div>
                <div className="card-actions">
                  <button className="btn-move-cart" onClick={() => handleMoveToCart(item)}>MOVE TO BASKET</button>
                </div>
              </div>
            ))}
            <Link to="/collections" className="archive-card explore-card">
              <div className="explore-content">
                <div className="plus-icon"><i className="ph ph-plus"></i></div>
                <span>CONTINUE EXPLORING</span>
              </div>
            </Link>
          </div>

          <section className="consultation-summary-section" style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <div className="account-summary-box" style={{ maxWidth: '600px', width: '100%', margin: '0 auto' }}>
              <div className="summary-header">
                <span className="label">ACCOUNT SUMMARY</span>
                <span className="meta">ARCHIVE_LOG_V2.0</span>
              </div>
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Items in Archive</span>
                  <span className="val">{archiveItems.length < 10 ? `0${archiveItems.length}` : archiveItems.length}</span>
                </div>
                <div className="summary-row">
                  <span>Valuation</span>
                  <span className="val" style={{ color: '#8c6239' }}>Upon Direct Inquiry</span>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      <footer className="wishlist-footer">
        <div className="footer-logo">R<img src="/O.png" alt="O" className="logo-o-char" />SEANN</div>
        <div className="footer-nav">
          <Link to="/terms-of-service">TERMS</Link>
          <Link to="/privacy-policy">PRIVACY</Link>
        </div>
        <div className="footer-copyright">
          © 2024 ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.
        </div>
      </footer>

      <style>{`
        .wishlist-page {
          padding: 1.5rem 6rem 0;
          color: #1a1a1a;
          background: #fff;
        }

        .wishlist-header {
          margin-bottom: 6rem;
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 1rem;
        }

        .header-actions {
          display: flex;
          gap: 2rem;
        }

        .action-btn {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #666;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: color 0.3s;
        }

        .action-btn:hover {
          color: var(--accent-color);
        }

        .wishlist-title {
          font-size: 5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          font-style: italic;
          margin-bottom: 1.5rem;
        }

        .wishlist-intro {
          max-width: 400px;
          font-size: 1rem;
          line-height: 1.6;
          color: #666;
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

        .empty-wishlist-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          padding: 8rem 2rem;
          border: 1px dashed rgba(0,0,0,0.08);
          text-align: center;
          color: #666;
          margin-bottom: 4rem;
        }

        .empty-wishlist-view i {
          font-size: 4rem;
          color: #8c6239;
        }

        .empty-wishlist-view h2 {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          color: #1a1a1a;
        }

        .empty-wishlist-view p {
          max-width: 400px;
          margin-bottom: 1rem;
          font-size: 0.95rem;
        }

        .archive-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2rem 1.2rem;
          margin-bottom: 8rem;
        }

        .archive-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .card-image-wrapper {
          position: relative;
          aspect-ratio: 1;
          background: #f9f9f9;
        }

        .card-image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .remove-btn {
          position: absolute;
          top: 0.8rem;
          right: 0.8rem;
          width: 28px;
          height: 28px;
          background: rgba(255,255,255,0.9);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #1a1a1a;
          font-size: 0.75rem;
          transition: all 0.3s;
        }

        .remove-btn:hover {
          background: #1a1a1a;
          color: #fff;
        }

        .info-row {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          margin-bottom: 0.3rem;
        }

        .info-row h3 {
          font-size: 1.15rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .info-row .price {
          font-size: 0.8rem;
          color: #8c6239;
          font-weight: 600;
        }

        .specs {
          font-size: 0.55rem;
          letter-spacing: 0.12em;
          color: #666;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 0.8rem;
        }

        .card-actions {
          display: flex;
          gap: 0.75rem;
        }

        .btn-move-cart {
          flex: 1;
          background: #1a1a1a;
          color: #fff;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          padding: 0.85rem;
          transition: background 0.3s;
        }

        .btn-move-cart:hover {
          background: #333;
        }

        .explore-card {
          border: 1px dashed rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: all 0.3s;
        }

        .explore-card:hover {
          background: #f9f9f9;
          border-color: #8c6239;
        }

        .explore-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .plus-icon {
          width: 48px;
          height: 48px;
          border: 1px solid rgba(0,0,0,0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #8c6239;
        }

        .explore-content span {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #999;
        }

        .consultation-summary-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6rem;
          padding: 6rem 0;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .consultation-box h2 {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
          font-style: italic;
          margin-bottom: 1.5rem;
        }

        .consultation-box p {
          max-width: 450px;
          font-size: 1rem;
          line-height: 1.7;
          color: #666;
          margin-bottom: 2.5rem;
        }

        .btn-outline {
          padding: 1.25rem 2.5rem;
          border: 1px solid rgba(0,0,0,0.2);
          background: transparent;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          transition: all 0.3s;
        }

        .btn-outline:hover {
          border-color: #8c6239;
          color: #8c6239;
        }

        .account-summary-box {
          background: #f6f5f2;
          padding: 3rem;
        }

        .summary-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2rem;
        }

        .summary-header .label {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #8c6239;
        }

        .summary-header .meta {
          font-size: 0.6rem;
          color: #999;
          letter-spacing: 0.1em;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 1rem 0;
          border-top: 1px solid rgba(0,0,0,0.05);
          font-size: 0.95rem;
          color: #444;
        }

        .summary-row .val {
          font-weight: 600;
          color: #1a1a1a;
        }

        .wishlist-footer {
          padding: 8rem 0 4rem;
          text-align: center;
        }

        .wishlist-footer .footer-logo {
          font-family: var(--font-serif);
          font-size: 2rem;
          letter-spacing: 0.2em;
          margin-bottom: 4rem;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .wishlist-footer .footer-nav {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-bottom: 6rem;
        }

        .wishlist-footer .footer-nav a {
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          color: #555;
        }

        .wishlist-footer .footer-copyright {
          font-size: 0.7rem;
          color: #999;
          letter-spacing: 0.1em;
          border-top: 1px solid rgba(0,0,0,0.05);
          padding-top: 4rem;
        }

        @media (max-width: 1200px) {
          .archive-grid { grid-template-columns: repeat(4, 1fr); }
        }

        @media (max-width: 1024px) {
          .wishlist-page { padding: 4rem 2rem; }
          .archive-grid { grid-template-columns: repeat(3, 1fr); }
          .consultation-summary-section { grid-template-columns: 1fr; gap: 4rem; }
          .wishlist-title { font-size: 3.5rem; }
        }

        @media (max-width: 768px) {
          .archive-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 480px) {
          .archive-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Wishlist;
