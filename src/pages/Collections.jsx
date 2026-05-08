const Collections = () => {
  return (
    <div className="collections-container animate-fade">
      <div className="collection-header">
        <div className="overline">AVAILABLE NOW</div>
        <h1 className="collection-title">The Solitaire Collection</h1>
      </div>

      <div className="collection-main">
        <div className="product-display">
          <div className="product-image-card">
            <img src="/collection_render.png" alt="Solitaire Diamond Ring" className="product-img" />
          </div>
          
          <div className="product-details">
            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-label">CARAT</span>
                <span className="spec-value">2.05</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">COLOR</span>
                <span className="spec-value">D</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">CLARITY</span>
                <span className="spec-value">IF</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">CUT</span>
                <span className="spec-value">EXCELLENT</span>
              </div>
            </div>
            
            <div className="product-info">
              <h2 className="product-name">Oval Solitaire in Platinum</h2>
              <p className="product-desc">
                A masterclass in minimal design. The razor-thin platinum band is engineered for maximum light return, suspending the D-IF oval diamond in a state of perpetual brilliance.
              </p>
              <div className="price-tag">POA</div>
              <button className="btn btn-primary reserve-btn">RESERVE FROM ATELIER</button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .collections-container {
          display: flex;
          flex-direction: column;
          gap: 4rem;
          width: 100%;
        }
        .collection-header {
          text-align: center;
        }
        .collection-title {
          font-size: 3.5rem;
          margin-top: 1rem;
        }
        .collection-main {
          width: 100%;
        }
        .product-display {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 5rem;
          align-items: center;
        }
        .product-image-card {
          background: white;
          padding: 1rem;
          border-radius: 4px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.03);
          border: 1px solid rgba(0,0,0,0.05);
        }
        .product-img {
          width: 100%;
          height: auto;
          display: block;
        }
        .product-details {
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }
        .specs-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }
        .spec-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .spec-label {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
        }
        .spec-value {
          font-size: 1.25rem;
          font-family: 'Playfair Display', serif;
        }
        .product-info {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .product-name {
          font-size: 2rem;
        }
        .product-desc {
          font-size: 1rem;
          line-height: 1.6;
          color: #666;
        }
        .price-tag {
          font-family: 'Inter', sans-serif;
          font-size: 1.25rem;
          letter-spacing: 0.1em;
          font-weight: 300;
          color: #1a1a1a;
        }
        .reserve-btn {
          width: fit-content;
          padding: 1.25rem 3rem;
        }
        
        @media (max-width: 1024px) {
          .product-display {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Collections;
