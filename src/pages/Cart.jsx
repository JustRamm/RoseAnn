import { useState } from 'react';

const Cart = () => {
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: 'The Column Solitaire',
      price: 12400.0,
      image: '/cart/column_solitaire.png',
      fig: 'FIG. 01 / SOLITAIRE',
      details: [
        { label: 'STONE ARCHITECTURE', value: '2.0ct Oval Brilliant' },
        { label: 'FOUNDATION METAL', value: '18K Polished Rose Gold' },
        { label: 'BAND WIDTH', value: '1.8mm Precision Taper' },
      ],
      quantity: 1
    },
    {
      id: 2,
      name: 'Horizon Faceted Band',
      price: 3200.0,
      image: '/cart/horizon_band.png',
      fig: 'FIG. 02 / BAND',
      details: [
        { label: 'STRUCTURE', value: 'Octagonal Geometry' },
        { label: 'MATERIAL', value: '18K Matte Rose Gold' },
        { label: 'FINISH', value: 'Hand-Brushed Linear' },
      ],
      quantity: 1
    }
  ]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const vat = 0; // As per screenshot
  const total = subtotal + vat;

  return (
    <div className="cart-page">
      <div className="cart-grid-bg">
        <div className="dot-pattern"></div>
      </div>

      <header className="cart-header animate-fade">
        <div className="header-overline">
          <span className="line"></span>
          CLIENT ARCHIVE
          <span className="line"></span>
        </div>
        <h1 className="cart-title">Blueprint Review</h1>
      </header>

      <main className="cart-container animate-fade">
        <div className="cart-items-section">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item-card">
              <div className="item-image-box">
                <span className="item-fig">{item.fig}</span>
                <img src={item.image} alt={item.name} />
              </div>
              
              <div className="item-details-box">
                <div className="item-header">
                  <h2 className="item-name">{item.name}</h2>
                  <span className="item-price">${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="item-specs-grid">
                  {item.details.map((spec, idx) => (
                    <div key={idx} className="spec-item">
                      <span className="spec-label">{spec.label}</span>
                      <span className="spec-value">{spec.value}</span>
                    </div>
                  ))}
                </div>

                <div className="item-controls">
                  <div className="quantity-selector">
                    <span className="control-label">QUANTITY</span>
                    <select 
                      value={item.quantity} 
                      onChange={(e) => {
                        const newItems = cartItems.map(i => i.id === item.id ? {...i, quantity: parseInt(e.target.value)} : i);
                        setCartItems(newItems);
                      }}
                    >
                      <option value="1">01</option>
                      <option value="2">02</option>
                      <option value="3">03</option>
                    </select>
                  </div>

                  <div className="action-links">
                    <button className="action-btn">
                      <i className="ph ph-bookmark-simple"></i>
                      SAVE FOR LATER
                    </button>
                    <button className="action-btn remove">
                      <i className="ph ph-x"></i>
                      REMOVE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <section className="concierge-services">
            <h3 className="services-title">Concierge Services</h3>
            <div className="services-grid">
              <div className="service-card">
                <div className="service-icon">
                  <img src="/cart/service_resizing.png" alt="Resizing" />
                </div>
                <span className="service-id">SERVICE A1</span>
                <h4 className="service-name">Resizing & Re-engineering</h4>
                <p className="service-desc">Precision adjustments to maintain structural integrity.</p>
              </div>
              <div className="service-card">
                <div className="service-icon">
                  <img src="/cart/service_certification.png" alt="Certification" />
                </div>
                <span className="service-id">SERVICE A2</span>
                <h4 className="service-name">Certification Archive</h4>
                <p className="service-desc">Digital GIA dossier and architectural provenance files.</p>
              </div>
              <div className="service-card">
                <div className="service-icon">
                  <img src="/cart/service_showroom.png" alt="Showroom" />
                </div>
                <span className="service-id">SERVICE A3</span>
                <h4 className="service-name">Showroom Viewing</h4>
                <p className="service-desc">Private appointment for final tactile inspection.</p>
              </div>
            </div>
          </section>
        </div>

        <aside className="cart-summary-sidebar">
          <div className="summary-box">
            <h3 className="summary-title">REVIEW SUMMARY</h3>
            
            <div className="summary-row">
              <span className="summary-label">SUBTOTAL</span>
              <span className="summary-value">${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            
            <div className="summary-row">
              <span className="summary-label">VAT (INCLUDED)</span>
              <span className="summary-value">${vat.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="shipping-strategy">
              <span className="strategy-title">SHIPPING STRATEGY</span>
              <div className="strategy-options">
                <label className="strategy-option">
                  <input type="radio" name="shipping" defaultChecked />
                  <span className="radio-custom"></span>
                  <div className="strategy-info">
                    <span className="strategy-name">Concierge Delivery</span>
                    <span className="strategy-price">Free</span>
                  </div>
                </label>
                <label className="strategy-option">
                  <input type="radio" name="shipping" />
                  <span className="radio-custom"></span>
                  <div className="strategy-info">
                    <span className="strategy-name">Courier Delivery</span>
                    <span className="strategy-price">Free</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="total-investment">
              <div className="total-label">
                <span className="total-overline">TOTAL</span>
                INVESTMENT
              </div>
              <div className="total-amount">${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            </div>

            <button className="btn-checkout">
              PROCEED TO SECURE CHECKOUT
            </button>

            <div className="trust-badges">
              <div className="trust-item">
                <i className="ph ph-lock-simple"></i>
                <span>END-TO-END ENCRYPTION SECURED</span>
              </div>
              <div className="trust-item">
                <i className="ph ph-shield-check"></i>
                <span>ARCHITECTURAL INTEGRITY GUARANTEE</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <footer className="cart-footer">
        <div className="footer-logo">ROSEANN</div>
        <nav className="footer-links">
          <a href="#">SUSTAINABILITY</a>
          <a href="#">TECHNICAL DRAWINGS</a>
          <a href="#">CONCIERGE</a>
          <a href="#">LEGAL</a>
        </nav>
        <div className="footer-copy">
          © 2024 ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.
          <p>Crafted with technical excellence and timeless aesthetic.</p>
        </div>
      </footer>

      <style>{`
        .cart-page {
          position: relative;
          min-height: 100vh;
          background-color: #fff;
          color: #1a1a1a;
          padding: 6rem 4rem 2rem;
          overflow-x: hidden;
        }

        .cart-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 80px 80px;
        }

        .dot-pattern {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px);
          background-size: 80px 80px;
          background-position: -0.5px -0.5px;
        }

        .cart-header {
          text-align: left;
          margin-bottom: 4rem;
          position: relative;
          z-index: 1;
        }

        .header-overline {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.7rem;
          letter-spacing: 0.3em;
          color: #8c6239;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .header-overline .line {
          width: 30px;
          height: 1px;
          background-color: #8c6239;
        }

        .cart-title {
          font-size: 4.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin: 0;
        }

        .cart-container {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 6rem;
          position: relative;
          z-index: 1;
        }

        .cart-item-card {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 3rem;
          margin-bottom: 4rem;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding-bottom: 4rem;
        }

        .item-image-box {
          position: relative;
          background: #fdfdfd;
          padding: 1rem;
          border: 1px solid rgba(0,0,0,0.03);
          aspect-ratio: 1;
        }

        .item-fig {
          position: absolute;
          top: 1.5rem;
          left: 1.5rem;
          background: rgba(255,255,255,0.9);
          padding: 0.4rem 0.8rem;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          border: 1px solid rgba(0,0,0,0.05);
          z-index: 2;
        }

        .item-image-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .item-details-box {
          display: flex;
          flex-direction: column;
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 2.5rem;
        }

        .item-name {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .item-price {
          font-size: 1.8rem;
          font-family: var(--font-serif);
          color: #8c6239;
        }

        .item-specs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .spec-label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .spec-value {
          font-size: 0.95rem;
          color: #444;
          font-weight: 500;
        }

        .item-controls {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }

        .quantity-selector {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .control-label {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #999;
        }

        .quantity-selector select {
          border: none;
          background: none;
          font-size: 1rem;
          font-weight: 600;
          padding: 0.2rem 0;
          border-bottom: 1px solid #1a1a1a;
          outline: none;
          cursor: pointer;
          width: 60px;
        }

        .action-links {
          display: flex;
          gap: 2rem;
        }

        .action-btn {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          transition: opacity 0.2s;
        }

        .action-btn i {
          font-size: 1rem;
        }

        .action-btn.remove {
          color: #d9534f;
        }

        .action-btn:hover {
          opacity: 0.7;
        }

        /* Concierge Services */
        .concierge-services {
          margin-top: 4rem;
          padding-top: 4rem;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .services-title {
          font-size: 2.5rem;
          font-family: var(--font-serif);
          margin-bottom: 3rem;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .service-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2.5rem;
          transition: transform 0.3s ease;
        }

        .service-card:hover {
          transform: translateY(-5px);
        }

        .service-icon {
          width: 50px;
          height: 50px;
          margin-bottom: 1.5rem;
          opacity: 0.8;
        }

        .service-icon img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .service-id {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #8c6239;
          margin-bottom: 0.8rem;
        }

        .service-name {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          line-height: 1.4;
        }

        .service-desc {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.6;
        }

        /* Sidebar Summary */
        .summary-box {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 3rem;
          position: sticky;
          top: 6rem;
        }

        .summary-title {
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 3rem;
          text-align: center;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
        }

        .summary-label {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #1a1a1a;
        }

        .summary-value {
          font-size: 0.95rem;
          font-weight: 600;
          color: #444;
        }

        .shipping-strategy {
          margin: 2rem 0;
        }

        .strategy-title {
          display: block;
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #999;
          margin-bottom: 1.5rem;
        }

        .strategy-options {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .strategy-option {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          border: 1px solid rgba(0,0,0,0.05);
          cursor: pointer;
          transition: all 0.3s;
        }

        .strategy-option:has(input:checked) {
          border-color: #8c6239;
          background: #fdfaf7;
        }

        .strategy-option input {
          display: none;
        }

        .radio-custom {
          width: 16px;
          height: 16px;
          border: 1px solid #8c6239;
          border-radius: 50%;
          position: relative;
        }

        .strategy-option input:checked + .radio-custom::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 8px;
          height: 8px;
          background: #8c6239;
          border-radius: 50%;
        }

        .strategy-info {
          display: flex;
          justify-content: space-between;
          width: 100%;
          align-items: center;
        }

        .strategy-name {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .strategy-price {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .total-investment {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin: 3rem 0;
          padding-top: 2rem;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .total-label {
          font-size: 1.1rem;
          font-weight: 600;
          line-height: 1;
        }

        .total-overline {
          display: block;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          color: #999;
          margin-bottom: 0.3rem;
        }

        .total-amount {
          font-size: 2.8rem;
          font-family: var(--font-serif);
          color: #8c6239;
          line-height: 1;
        }

        .btn-checkout {
          width: 100%;
          background: #1a1a1a;
          color: #fff;
          padding: 1.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          margin-bottom: 2rem;
          transition: all 0.3s;
        }

        .btn-checkout:hover {
          background: #333;
          transform: translateY(-2px);
        }

        .trust-badges {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .trust-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          font-size: 0.65rem;
          letter-spacing: 0.05em;
          color: #999;
          font-weight: 600;
        }

        .trust-item i {
          font-size: 1rem;
          color: #666;
        }

        /* Footer */
        .cart-footer {
          margin-top: 8rem;
          padding: 6rem 0 4rem;
          text-align: center;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          letter-spacing: 0.3em;
          margin-bottom: 3rem;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        .footer-links a {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #666;
        }

        .footer-copy {
          font-size: 0.7rem;
          color: #999;
          letter-spacing: 0.1em;
          line-height: 2;
        }

        @media (max-width: 1200px) {
          .cart-container {
            grid-template-columns: 1fr;
          }
          .cart-summary-sidebar {
            order: -1;
          }
          .summary-box {
            position: static;
          }
        }

        @media (max-width: 768px) {
          .cart-page {
            padding: 4rem 2rem;
          }
          .cart-title {
            font-size: 3rem;
          }
          .cart-item-card {
            grid-template-columns: 1fr;
          }
          .item-specs-grid {
            grid-template-columns: 1fr 1fr;
          }
          .services-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
