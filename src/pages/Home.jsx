import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-scroller animate-fade">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="overline">EST. MCMLXXXIV</div>
          <h1 className="hero-title">The<br/>Architecture of<br/>Adornment.</h1>
          <p className="hero-desc">
            Every Roseann piece begins as a technical study in symmetry, tension, and structural integrity. Where fine art meets mechanical precision.
          </p>
          <div className="hero-actions">
            <Link to="/collections" className="btn btn-primary">Explore The Atelier</Link>
            <button className="btn btn-secondary">Bespoke Inquiry</button>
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

      {/* Atelier Collection Section */}
      <section className="atelier-collection">
        <h2 className="section-title">The Atelier Collection</h2>
        <div className="atelier-grid">
          <div className="atelier-main">
            <img src="/solstice_pendant.png" alt="The Solstice Pendant" />
            <div className="product-tag">
              <span className="label">NEW ARRIVAL</span>
              <span className="name">The Solstice Pendant</span>
              <button className="btn-link">SHOP PIECE</button>
            </div>
          </div>
          <div className="atelier-side">
            <div className="side-item">
              <img src="/geometric_studs.png" alt="Geometric Studs" />
              <div className="item-name">Geometric Studs</div>
            </div>
            <div className="side-item">
              <img src="/precision_bands.png" alt="Precision Bands" />
              <div className="item-name">Precision Bands</div>
            </div>
          </div>
        </div>
      </section>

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

      {/* Signature Series Section */}
      <section className="signature-series">
        <div className="series-header">
          <div className="header-left">
            <div className="overline">CURATED PIECES</div>
            <h2 className="series-title">Signature Series</h2>
          </div>
          <div className="header-right">
            <button className="nav-btn"><i className="ph ph-caret-left"></i></button>
            <button className="nav-btn"><i className="ph ph-caret-right"></i></button>
          </div>
        </div>
        <div className="series-grid">
          <div className="series-card">
            <img src="/nexus_ring.png" alt="The Nexus Ring" />
            <div className="card-info">
              <h3>The Nexus Ring</h3>
              <p>18K YELLOW GOLD / 2.0CT</p>
              <span className="price">$12,400</span>
            </div>
          </div>
          <div className="series-card">
            <img src="/tension_drop.png" alt="Tension Drop Earrings" />
            <div className="card-info">
              <h3>Tension Drop Earrings</h3>
              <p>PLATINUM / ASSCHER CUT</p>
              <span className="price">$8,900</span>
            </div>
          </div>
          <div className="series-card">
            <img src="/crystalline_cuff.png" alt="Crystalline Cuff" />
            <div className="card-info">
              <h3>Crystalline Cuff</h3>
              <p>WHITE GOLD / PAVÉ SET</p>
              <span className="price">$15,200</span>
            </div>
          </div>
          <div className="series-card">
            <img src="/vector_band.png" alt="The Vector Band" />
            <div className="card-info">
              <h3>The Vector Band</h3>
              <p>ROSE GOLD / MATTE FINISH</p>
              <span className="price">$3,600</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-logo">ROSEANN</div>
        <div className="footer-links">
          <a href="#">SUSTAINABILITY</a>
          <a href="#">TECHNICAL DRAWINGS</a>
          <a href="#">CONCIERGE</a>
          <a href="#">LEGAL</a>
        </div>
        <div className="footer-bottom">
          <p>© 2024 ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.</p>
          <div className="footer-social">
            <i className="ph ph-globe"></i>
            <i className="ph ph-share-network"></i>
            <i className="ph ph-map-pin"></i>
          </div>
        </div>
      </footer>

      <style>{`
        .home-scroller {
          display: flex;
          flex-direction: column;
          gap: 12rem;
          width: 100%;
        }

        .home-scroller section {
          padding-left: 6rem;
          padding-right: 6rem;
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
          background: #f9f9f9;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 2rem;
        }

        .side-item img {
          max-width: 80%;
          height: auto;
        }

        .item-name {
          position: absolute;
          bottom: 2rem;
          left: 2rem;
          font-size: 1.25rem;
          font-family: 'Playfair Display', serif;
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

        .nav-btn {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 1px solid rgba(0,0,0,0.1);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-left: 1rem;
          color: #888;
          transition: all 0.3s;
          background: transparent;
        }

        .nav-btn:hover {
          border-color: #8c6239;
          color: #8c6239;
        }

        .series-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem; /* Tighter gap matching screenshot */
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

        /* Footer */
        .footer {
          margin-top: 6rem;
          padding-top: 6rem;
          border-top: 1px solid rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4rem;
          text-align: center;
        }

        .footer-logo {
          font-family: 'Playfair Display', serif;
          font-size: 2rem;
          letter-spacing: 0.2em;
          color: #8c6239;
        }

        .footer-links {
          display: flex;
          gap: 3rem;
        }

        .footer-links a {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          color: #888;
          font-weight: 600;
        }

        .footer-bottom {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          padding: 4rem 0;
          background-color: rgba(0,0,0,0.02);
          margin: 0 -4rem -2.5rem;
        }

        .footer-bottom p {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #999;
        }

        .footer-social {
          display: flex;
          justify-content: center;
          gap: 2rem;
          color: #8c6239;
          font-size: 1.1rem;
        }
      `}</style>
    </div>
  );
};

export default Home;
