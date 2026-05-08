import { Link } from 'react-router-dom';

const Wishlist = () => {
  const archiveItems = [
    {
      id: 1,
      name: "Orion Lattice Ring",
      price: "12,400",
      description: "18K ROSE GOLD / 2.5CT EMERALD CUT",
      image: "/wishlist/orion_lattice_ring.png"
    },
    {
      id: 2,
      name: "Prism Drop Pillars",
      price: "4,200",
      description: "18K YELLOW GOLD / HAND-POLISHED",
      image: "/wishlist/prism_drop_pillars.png"
    },
    {
      id: 3,
      name: "Axis Solitaire",
      price: "8,900",
      description: "PLATINUM / 1.2CT BRILLIANT CUT",
      image: "/wishlist/axis_solitaire.png"
    },
    {
      id: 4,
      name: "Vault Pendant",
      price: "5,600",
      description: "18K WHITE GOLD / PAVE INLAY",
      image: "/wishlist/vault_pendant.png"
    }
  ];

  return (
    <div className="wishlist-page animate-fade">
      <header className="wishlist-header">
        <div className="header-top">
          <div className="overline">CURATION NO. 04</div>
          <div className="header-actions">
            <button className="action-btn"><i className="ph ph-share-network"></i> SHARE ARCHIVE</button>
            <button className="action-btn"><i className="ph ph-export"></i> EXPORT PDF</button>
          </div>
        </div>
        <h1 className="wishlist-title">My Archive</h1>
        <p className="wishlist-intro">
          A digital dossier of architectural precision. Each piece represents a technical 
          milestone in the Roseann design language.
        </p>
      </header>

      <div className="archive-grid">
        {archiveItems.map(item => (
          <div key={item.id} className="archive-card">
            <div className="card-image-wrapper">
              <img src={item.image} alt={item.name} />
              <button className="remove-btn"><i className="ph ph-x"></i></button>
            </div>
            <div className="card-info">
              <div className="info-row">
                <h3>{item.name}</h3>
                <span className="price">${item.price}</span>
              </div>
              <p className="specs">{item.description}</p>
            </div>
            <div className="card-actions">
              <button className="btn-move-cart">MOVE TO CART</button>
              <button className="btn-view"><i className="ph ph-eye"></i></button>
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

      <section className="consultation-summary-section">
        <div className="consultation-box">
          <h2 className="section-title">Bespoke Consultations</h2>
          <p>
            Our master jewelers can adapt any archived piece to your unique 
            specifications. Every custom adjustment is documented in your technical dossier.
          </p>
          <button className="btn-outline">SCHEDULE APPOINTMENT</button>
        </div>

        <div className="account-summary-box">
          <div className="summary-header">
            <span className="label">ACCOUNT SUMMARY</span>
            <span className="meta">ARCHIVE_LOG_V2.0</span>
          </div>
          <div className="summary-rows">
            <div className="summary-row">
              <span>Items in Archive</span>
              <span className="val">04</span>
            </div>
            <div className="summary-row">
              <span>Total Evaluation</span>
              <span className="val">$30,900</span>
            </div>
            <div className="summary-row">
              <span>Active Reservations</span>
              <span className="val">01</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="wishlist-footer">
        <div className="footer-logo">ROSEANN</div>
        <div className="footer-nav">
          <a href="#">SUSTAINABILITY</a>
          <a href="#">TECHNICAL DRAWINGS</a>
          <a href="#">CONCIERGE</a>
          <a href="#">LEGAL</a>
        </div>
        <div className="footer-copyright">
          © 2024 ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.
        </div>
      </footer>

      <style>{`
        .wishlist-page {
          padding: 6rem 6rem 0;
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

        .archive-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4rem 2rem;
          margin-bottom: 8rem;
        }

        .archive-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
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
          top: 1rem;
          right: 1rem;
          width: 32px;
          height: 32px;
          background: rgba(255,255,255,0.9);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #1a1a1a;
          font-size: 0.8rem;
          transition: all 0.3s;
        }

        .remove-btn:hover {
          background: #1a1a1a;
          color: #fff;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 0.5rem;
        }

        .info-row h3 {
          font-size: 2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .info-row .price {
          font-size: 0.9rem;
          color: #8c6239;
          font-weight: 600;
        }

        .specs {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #666;
          font-weight: 700;
          text-transform: uppercase;
        }

        .card-actions {
          display: flex;
          gap: 0.75rem;
        }

        .btn-move-cart {
          flex: 1;
          background: #1a1a1a;
          color: #fff;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          padding: 1rem;
          transition: background 0.3s;
        }

        .btn-move-cart:hover {
          background: #333;
        }

        .btn-view {
          padding: 1rem;
          border: 1px solid rgba(0,0,0,0.1);
          color: #1a1a1a;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
        }

        .btn-view:hover {
          border-color: #1a1a1a;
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

        @media (max-width: 1024px) {
          .wishlist-page { padding: 4rem 2rem; }
          .archive-grid { grid-template-columns: 1fr 1fr; }
          .consultation-summary-section { grid-template-columns: 1fr; gap: 4rem; }
          .wishlist-title { font-size: 3.5rem; }
        }

        @media (max-width: 768px) {
          .archive-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Wishlist;
