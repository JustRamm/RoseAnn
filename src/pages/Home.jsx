import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';

const Home = () => {
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ra_recently_viewed') || '[]');
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();

  const fetchSellerProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .not('seller_id', 'is', null) // Only show products uploaded by the seller
        .order('created_at', { ascending: false });

      if (error) throw error;
      const activeProducts = data || [];
      setSellerProducts(activeProducts);

      // Auto-prune recently viewed items if they were deleted from Supabase
      try {
        const stored = JSON.parse(localStorage.getItem('ra_recently_viewed') || '[]');
        if (stored.length > 0) {
          const activeIds = new Set(activeProducts.map(p => p.id));
          const synced = stored.filter(p => activeIds.has(p.id));
          if (synced.length !== stored.length) {
            localStorage.setItem('ra_recently_viewed', JSON.stringify(synced));
            setRecentlyViewed(synced);
          }
        }
      } catch {
        // Safe fallback
      }
    } catch (err) {
      console.error('Error fetching seller products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      fetchSellerProducts();
    }, 0);
  }, []);

  useEffect(() => {
    document.title = "Roseann | Fine Architectural & Gothic Jewelry Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Explore our structural design sanctuary. Discover premium architectural gold and platinum pieces hand-crafted to celebrate geometry.");
    }
  }, []);

  const hasUploads = sellerProducts.length > 0;
  const signatureList = sellerProducts.slice(0, 4);

  return (
    <div className="home-scroller animate-fade">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="overline">EST. MMXXVI</div>
          <h1 className="hero-title">The<br/>Architecture of<br/>Adornment.</h1>
          <p className="hero-desc">
            Every Roseann piece begins as a technical study in symmetry, tension, and structural integrity. Where fine art meets mechanical precision.
          </p>
          <div className="hero-actions">
            <Link to="/collections" className="btn btn-primary">Explore The Atelier</Link>
            <Link to="/bespoke" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>Bespoke Inquiry</Link>
          </div>
        </div>

        <div className="hero-image-wrapper">
          <img 
            src="/diamond_ring_sketch.png" 
            alt="Technical sketch of a diamond ring" 
            className="hero-image"
          />
          <div className="image-label-top">
            REF: RA-0422<br/>SERIES: TULIP
          </div>
          <div className="image-label-bottom">
            4.2CT OVAL / 18K ROSE GOLD / D-IF
          </div>
        </div>
      </section>

      {/* Dynamic Atelier Collection Section - Hidden if no seller uploads exist */}
      {hasUploads && (
        <section className="atelier-collection">
          <h2 className="section-title">The Atelier Collection</h2>
          <div className="atelier-grid">
            <div className="atelier-main" onClick={() => navigate(`/product/${sellerProducts[0].id}`)} style={{ cursor: 'pointer' }}>
              <img src={sellerProducts[0].image || '/diamond_ring_sketch.png'} alt={sellerProducts[0].name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
              <div className="product-tag">
                <span className="label">NEW ARRIVAL</span>
                <span className="name">{sellerProducts[0].name}</span>
                <button className="btn-link" onClick={(e) => { e.stopPropagation(); navigate(`/product/${sellerProducts[0].id}`); }}>SHOP PIECE</button>
              </div>
            </div>
            <div className="atelier-side">
              {sellerProducts[1] && (
                <div className="side-item" onClick={() => navigate(`/product/${sellerProducts[1].id}`)} style={{ cursor: 'pointer' }}>
                  <img src={sellerProducts[1].image || '/diamond_ring_sketch.png'} alt={sellerProducts[1].name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  <div className="item-name">{sellerProducts[1].name}</div>
                </div>
              )}
              {sellerProducts[2] && (
                <div className="side-item" onClick={() => navigate(`/product/${sellerProducts[2].id}`)} style={{ cursor: 'pointer' }}>
                  <img src={sellerProducts[2].image || '/diamond_ring_sketch.png'} alt={sellerProducts[2].name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                  <div className="item-name">{sellerProducts[2].name}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Bespoke Journey Section */}
      <section className="bespoke-journey">
        <div className="journey-grid">
          <div className="journey-image">
            <img src="/bespoke_craftsman.png" alt="Master Craftsman" />
            <div className="quote-box">
              <p>"The soul of a piece is found in the hidden structures that support the brilliance."</p>
              <span className="author">— ROSEANN ATELIER</span>
            </div>
          </div>
          <div className="journey-content">
            <div className="overline">BESPOKE JOURNEY</div>
            <h2 className="journey-title">From Blueprint to Brilliance.</h2>
            <p className="journey-desc">
              Our bespoke service is a collaborative architectural study. We provide full technical renderings, material load calculations, and light-refraction simulations for every custom commission.
            </p>
            <ul className="journey-steps">
              <li>
                <strong>I. TECHNICAL CONSULTATION</strong>
                <span>Defining the structural parameters and gemstone geometry.</span>
              </li>
              <li>
                <strong>II. SKETCH & CAD RENDERING</strong>
                <span>Refining the silhouette through precise architectural sketches.</span>
              </li>
              <li>
                <strong>III. MASTER HAND-ASSEMBLY</strong>
                <span>Translating the blueprint into a physical masterpiece.</span>
              </li>
            </ul>
            <Link to="/bespoke" className="btn-outline">START YOUR COMMISSION <i className="ph ph-arrow-right"></i></Link>
          </div>
        </div>
      </section>

      {/* Dynamic Curated Signature Series - Hidden if no seller uploads exist */}
      {hasUploads && (
        <section className="signature-series">
          <div className="series-header">
            <div className="header-left">
              <div className="overline">CURATED PIECES</div>
              <h2 className="series-title">Signature Series</h2>
            </div>
          </div>
          <div className="series-grid">
            {signatureList.map((item, idx) => (
              <div key={idx} className="series-card" onClick={() => navigate(`/product/${item.id}`)} style={{ cursor: 'pointer' }}>
                <img src={item.image || '/diamond_ring_sketch.png'} alt={item.name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                <div className="card-info">
                  <h3>{item.name}</h3>
                  <p>{item.specs || item.description || 'Exclusive Seller Design'}</p>
                  <span className="price" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem', color: '#8c6239', fontWeight: '700' }}>Price upon Inquiry</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Holding message if no seller uploads yet */}
      {!hasUploads && !loading && (
        <section className="holding-notice-section" style={{ padding: '6rem 3rem', textAlignment: 'center', background: '#fcfcfc', border: '1px dashed rgba(0,0,0,0.05)', margin: '0 3rem' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
            <i className="ph ph-compass-draw" style={{ fontSize: '3rem', color: '#8c6239', opacity: 0.6 }}></i>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', fontWeight: '400' }}>Atelier Blueprint Catalog Offline</h2>
            <p style={{ color: '#666', fontSize: '0.95rem', lineHeight: '1.6' }}>
              The digital showcase is currently under maintenance. Our master artisans are updating structural plans. Please log in or initiate a Bespoke Inquiry below to compile custom configurations.
            </p>
            <Link to="/bespoke" className="btn btn-primary" style={{ padding: '1rem 2rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem', fontWeight: '700' }}>
              BEGIN BESPOKE BLUEPRINT
            </Link>
          </div>
        </section>
      )}

      {/* Recently Viewed Section */}
      {recentlyViewed.length > 0 && (
        <section className="recently-viewed-section">
          <div className="rv-header">
            <div className="rv-header-left">
              <span className="overline">YOUR JOURNEY</span>
              <h2 className="rv-title">Recently Viewed</h2>
            </div>
            <button
              className="rv-clear-btn"
              onClick={() => { localStorage.removeItem('ra_recently_viewed'); setRecentlyViewed([]); }}
            >
              <i className="ph ph-trash"></i> CLEAR
            </button>
          </div>
          <div className="rv-scroll-strip">
            {recentlyViewed.map((item) => (
              <div key={item.id} className="rv-card" onClick={() => navigate(`/product/${item.id}`)}>
                <div className="rv-card-img">
                  <img src={item.image || '/diamond_ring_sketch.png'} alt={item.name} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                </div>
                <div className="rv-card-info">
                  <span className="rv-category">{item.category}</span>
                  <h4>{item.name}</h4>
                  <span className="rv-price" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.7rem', color: '#8c6239', fontWeight: '700' }}>Price upon Inquiry</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <Footer />

      <style>{`
        .home-scroller {
          display: flex;
          flex-direction: column;
          gap: 12rem;
          width: 100%;
        }

        .home-scroller section {
          padding-left: 3rem;
          padding-right: 3rem;
        }

        .section-title {
          font-size: 3rem;
          text-align: center;
          margin-bottom: 4rem;
        }

        /* Atelier Grid */
        .atelier-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 2rem;
        }

        .atelier-main {
          position: relative;
          background: #eee;
          overflow: hidden;
        }

        .atelier-main img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s ease;
        }

        .atelier-main:hover img {
          transform: scale(1.05);
        }

        .product-tag {
          position: absolute;
          bottom: 2rem;
          left: 2rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          color: white;
          z-index: 2;
        }

        .product-tag .label {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #8c6239;
          font-weight: 700;
        }

        .product-tag .name {
          font-size: 1.5rem;
          font-family: 'Playfair Display', serif;
        }

        .btn-link {
          background: none;
          border: none;
          color: white;
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          text-decoration: underline;
          cursor: pointer;
          width: fit-content;
          padding: 0;
          margin-top: 0.5rem;
        }

        .atelier-side {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .side-item {
          flex: 1;
          background: #eee;
          position: relative;
          overflow: hidden;
        }

        .side-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s ease;
        }

        .side-item:hover img {
          transform: scale(1.05);
        }

        .item-name {
          position: absolute;
          bottom: 1.5rem;
          left: 1.5rem;
          font-family: var(--font-serif);
          color: #1a1a1a;
          background: rgba(255, 255, 255, 0.85);
          -webkit-backdrop-filter: blur(4px);
          backdrop-filter: blur(4px);
          padding: 0.4rem 0.8rem;
          border: 1px solid rgba(140, 98, 57, 0.2);
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-size: 0.7rem;
          font-weight: 700;
          z-index: 2;
        }

        /* Bespoke Journey */
        .journey-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6rem;
          align-items: center;
        }

        .journey-image {
          position: relative;
        }

        .journey-image img {
          width: 100%;
          height: auto;
          box-shadow: 0 40px 80px rgba(0,0,0,0.1);
        }

        .quote-box {
          position: absolute;
          bottom: -2rem;
          right: -2rem;
          background: white;
          padding: 2.5rem;
          width: 80%;
          box-shadow: 0 20px 40px rgba(0,0,0,0.05);
          border: 1px solid rgba(0,0,0,0.05);
        }

        .quote-box p {
          font-style: italic;
          font-size: 0.95rem;
          line-height: 1.6;
          color: #555;
          margin-bottom: 1rem;
        }

        .quote-box .author {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
        }

        .journey-title {
          font-size: 3.5rem;
          line-height: 1.1;
          margin: 1.5rem 0 2rem;
        }

        .journey-desc {
          color: #666;
          line-height: 1.7;
          margin-bottom: 2.5rem;
        }

        .journey-steps {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .journey-steps li {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .journey-steps li strong {
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: #1a1a1a;
        }

        .journey-steps li span {
          font-size: 0.85rem;
          color: #888;
        }

        .btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          border: 1px dashed #8c6239;
          color: #8c6239;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 600;
          transition: all 0.3s;
        }

        .btn-outline:hover {
          background: rgba(140, 98, 57, 0.05);
        }

        /* Signature Series */
        .series-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 4rem;
        }

        .series-title {
          font-size: 3.5rem;
          margin-top: 0.5rem;
          font-weight: 400;
        }

        .series-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .series-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .series-card img {
          width: 100%;
          aspect-ratio: 1 / 1;
          object-fit: cover;
          background: #f4f4f4;
        }

        .card-info {
          text-align: left;
        }

        .card-info h3 {
          font-size: 1.25rem;
          margin-bottom: 0.4rem;
          font-family: 'Playfair Display', serif;
          font-weight: 400;
        }

        .card-info p {
          font-size: 0.55rem;
          letter-spacing: 0.15em;
          color: #555;
          margin-bottom: 0.6rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .card-info .price {
          font-size: 0.9rem;
          font-weight: 400;
          color: #8c6239;
        }

        /* RECENTLY VIEWED */
        .recently-viewed-section {
          padding-left: 3rem;
          padding-right: 3rem;
        }

        .rv-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 2.5rem;
        }

        .rv-header-left {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .rv-title {
          font-family: 'Playfair Display', serif;
          font-size: 2.5rem;
          font-weight: 400;
          margin: 0;
        }

        .rv-clear-btn {
          background: none;
          border: 1px solid rgba(0,0,0,0.1);
          padding: 0.6rem 1.2rem;
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #999;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          transition: all 0.2s;
        }
        .rv-clear-btn:hover {
          color: #d9534f;
          border-color: rgba(217,83,79,0.3);
        }

        .rv-scroll-strip {
          display: flex;
          gap: 1.5rem;
          overflow-x: auto;
          padding-bottom: 1rem;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE and Edge */
        }
        .rv-scroll-strip::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }

        .rv-card {
          flex: 0 0 200px;
          scroll-snap-align: start;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 0;
          transition: transform 0.3s;
        }
        .rv-card:hover {
          transform: translateY(-4px);
        }

        .rv-card-img {
          width: 200px;
          height: 220px;
          overflow: hidden;
          background: #faf9f6;
          border: 1px solid rgba(0,0,0,0.04);
        }
        .rv-card-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s;
        }
        .rv-card:hover .rv-card-img img {
          transform: scale(1.05);
        }

        .rv-card-info {
          padding: 1rem 0.2rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .rv-category {
          font-size: 0.5rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: #8c6239;
        }

        .rv-card-info h4 {
          font-size: 0.85rem;
          font-weight: 500;
          margin: 0;
          color: #1a1a1a;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .rv-price {
          font-size: 0.78rem;
          color: #8c6239;
          font-weight: 400;
        }

        @media (max-width: 768px) {
          .recently-viewed-section {
            padding-left: 1.5rem;
            padding-right: 1.5rem;
          }
          .rv-title {
            font-size: 1.8rem;
          }
          .rv-card {
            flex: 0 0 160px;
          }
          .rv-card-img {
            width: 160px;
            height: 180px;
          }
        }


      `}</style>
    </div>
  );
};

export default Home;
