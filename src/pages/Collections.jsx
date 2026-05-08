import { useState } from 'react';
import { Link } from 'react-router-dom';

const Collections = () => {
  const [activeCategory, setActiveCategory] = useState('RINGS');

  const productData = {
    RINGS: [
      { id: 1, name: "The Column Solitaire", price: "8,400", description: "18K ROSE GOLD • 1.5CT EMERALD CUT", image: "/collections/column_solitaire.png" },
      { id: 2, name: "Trilithon Pavilion", price: "12,600", description: "WHITE GOLD • PAVÉ STRUCTURAL", image: "/collections/trilithon_pavilion.png" },
      { id: 3, name: "Cantilever Arch", price: "9,200", description: "YELLOW GOLD • PRINCESS CUT SAPPHIRE", image: "/collections/cantilever_arch.png" },
      { id: 4, name: "Monolith Tension", price: "11,500", description: "CERAMIC & PLATINUM • ROUND BRILLIANT", image: "/collections/monolith_tension.png" },
      { id: 5, name: "The Spires Band", price: "6,800", description: "22K GOLD • MICRO-PAVÉ ELEMENTS", image: "/collections/spires_band.png" },
      { id: 6, name: "Bifurcated Void", price: "15,900", description: "PLATINUM • 2.0CT OVAL DIAMOND", image: "/collections/bifurcated_void.png" }
    ],
    EARRINGS: [
      { id: 7, name: "Geometric Studs", price: "3,200", description: "18K WHITE GOLD • BRUTALIST DESIGN", image: "/collections/geometric_studs.png" },
      { id: 8, name: "Tension Drop", price: "5,600", description: "PLATINUM • ASSCHER CUT DROPS", image: "/collections/tension_drop.png" }
    ],
    BRACELETS: [
      { id: 9, name: "Crystalline Cuff", price: "18,400", description: "WHITE GOLD • FULL PAVÉ RADIANCE", image: "/collections/crystalline_cuff.png" }
    ],
    PENDANTS: [
      { id: 10, name: "Solstice Pendant", price: "7,900", description: "18K ROSE GOLD • SOLAR GEOMETRY", image: "/collections/solstice_pendant.png" }
    ]
  };

  const categories = ['EARRINGS', 'RINGS', 'BRACELETS', 'PENDANTS'];

  return (
    <div className="collections-page animate-fade">
      <header className="collections-header">
        <div className="overline">FOUNDATIONS OF ELEGANCE</div>
        <h1 className="collections-title">Architectural {activeCategory.charAt(0) + activeCategory.slice(1).toLowerCase()}</h1>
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

      <div className="product-grid">
        {productData[activeCategory].map(product => (
          <div key={product.id} className="product-card">
            <div className="product-image-wrapper">
              <img src={product.image} alt={product.name} />
            </div>
            <div className="product-info">
              <div className="product-header">
                <h3>{product.name}</h3>
                <span className="price-label">From ${product.price}</span>
              </div>
              <p className="product-specs">{product.description}</p>
            </div>
          </div>
        ))}
      </div>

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
        }

        .journey-cta {
          background-color: #f6f5f2;
          padding: 8rem 3rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          margin: 0 -3rem; /* Offset the parent padding to go full width */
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
