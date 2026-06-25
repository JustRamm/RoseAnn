import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const Heritage = () => {
  const [showcaseProducts, setShowcaseProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShowcase = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('showcase', true)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setShowcaseProducts(data || []);
      } catch (err) {
        console.error('Error fetching showcase products:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchShowcase();
  }, []);

  return (
    <div className="heritage-page animate-fade">
      <div className="bespoke-grid-bg"></div>

      {/* Section 1: Engineering Elegance */}
      <section className="heritage-hero">
        <div className="hero-content">
          <div className="archive-badge">ARCHIVE ENTRY: NO. 001</div>
          <h1 className="hero-title">Engineering Elegance</h1>
          <p className="hero-desc">
            Where the rigidity of structural engineering meets the ethereal brilliance 
            of high-carat stones. Each piece is a calculated triumph of physics 
            and aesthetic poetry.
          </p>
          <div className="tolerance-badge">
            TOLERANCE LEVEL <strong>± 0.001mm</strong>
          </div>
        </div>
        <div className="hero-visuals">
          <div className="visual-card sketch">
            <img src="/heritage/engineering_sketch.png" alt="Engineering Sketch" />
          </div>
          <div className="visual-card execution">
            <img src="/diamond_ring_sketch.png" alt="Final Execution" />
            <div className="execution-label">THE FINAL EXECUTION</div>
          </div>
        </div>
      </section>

      {/* Section 2: The Genesis */}
      <section className="genesis-section">
        <div className="genesis-grid">
          <div className="genesis-image">
            <img src="/heritage/julian_roseann.png" alt="Julian Roseann" />
          </div>
          <div className="genesis-content">
            <h2 className="section-title">The Genesis: Julian Roseann</h2>
            <p>
              Julian Roseann's journey did not begin in a jeweler's workshop, 
              but atop the steel beams of London's skyline. A structural engineer 
              by training, Julian viewed the world through the lens of 
              load-bearing capacities and geometric stability.
            </p>
            <blockquote className="genesis-quote">
              "A ring is a bridge between two hearts; it must be as structurally 
              sound as it is beautiful."
            </blockquote>
            <p>
              In 2012, this obsession with precision found a new canvas. By 
              applying the principles of parametric design to the world of fine 
              jewelry, Roseann redefined the traditional setting, creating 
              'Architectural High Jewelry' that celebrates the skeleton of the 
              piece as much as its crown.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: The Master's Archive */}
      <section className="archive-section">
        <div className="overline">THE VAULT</div>
        <h2 className="section-title center">The Master's Archive</h2>
        <div className="schema-grid">
          {loading ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '6rem 0', color: '#8c6239', fontWeight: '600', fontSize: '0.8rem', letterSpacing: '0.15em' }}>
              DECRYPTING ARCHIVE ARTIFACTS...
            </div>
          ) : showcaseProducts.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '6rem 0', color: '#999', fontStyle: 'italic', border: '1px dashed rgba(0,0,0,0.1)' }}>
              No blueprints currently designated for archive showcase.
            </div>
          ) : (
            showcaseProducts.map((pdt, index) => (
              <div key={pdt.id} className={`schema-card ${index === 1 ? 'center' : ''}`}>
                <div className="schema-image">
                  <img src={pdt.image} alt={pdt.name} onError={(e) => { e.target.src = '/collection_render.png'; }} />
                </div>
                <div className="schema-info">
                  <div className="schema-header">
                    <h3>{pdt.name}</h3>
                    <span className="schema-meta">{pdt.specs || 'Structural Blueprint'}</span>
                  </div>
                  <div className="schema-sub">
                    <span>{pdt.category}</span>
                    <span>Ref: ARCH-{pdt.id.substring(0, 3).toUpperCase()}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Section 4: The Mayfair Atelier */}
      <section className="atelier-section">
        <div className="atelier-grid">
          <div className="atelier-image">
            <img src="/heritage/mayfair_atelier.png" alt="Mayfair Atelier" />
          </div>
          <div className="atelier-content">
            <div className="overline">PHYSICAL SPACE</div>
            <h2 className="section-title">The Mayfair Atelier</h2>
            <p>
              Experience the technical mastery in person. Our flagship space is a 
              physical extension of our philosophy—a minimalist sanctuary where 
              engineering and art converge.
            </p>
            <div className="atelier-info">
              <div className="info-item">
                <i className="ph ph-map-pin"></i>
                <span>24 New Bond Street, Mayfair, London</span>
              </div>
              <div className="info-item">
                <i className="ph ph-clock"></i>
                <span>By Private Appointment Only</span>
              </div>
            </div>
            <button className="btn-atelier">SCHEDULE CONSULTATION</button>
          </div>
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
        .heritage-page {
          position: relative;
          min-height: 100vh;
          padding-top: 4rem;
          color: #1a1a1a;
          background-color: #fff;
          overflow-x: hidden;
        }

        .bespoke-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        section {
          padding: 8rem 6rem;
          position: relative;
          z-index: 1;
        }

        .overline {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }

        .section-title {
          font-size: 3.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 2rem;
        }

        .section-title.center {
          text-align: center;
        }

        /* Hero Section */
        .heritage-hero {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 6rem;
          align-items: center;
        }

        .archive-badge {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          color: #999;
          margin-bottom: 1rem;
        }

        .hero-title {
          font-size: 6rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 0.9;
          margin-bottom: 2rem;
        }

        .hero-desc {
          font-size: 1.2rem;
          line-height: 1.6;
          color: #555;
          max-width: 450px;
          margin-bottom: 3rem;
        }

        .tolerance-badge {
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          color: #999;
          padding-left: 1.5rem;
          border-left: 1px solid #8c6239;
        }

        .tolerance-badge strong {
          color: #1a1a1a;
        }

        .hero-visuals {
          display: flex;
          align-items: center;
          gap: 2rem;
          position: relative;
        }

        .visual-card {
          background: #fff;
          padding: 1.5rem;
          box-shadow: 0 30px 60px rgba(0,0,0,0.05);
          border: 1px solid rgba(0,0,0,0.03);
        }

        .visual-card.sketch {
          width: 300px;
          transform: translateY(-2rem);
        }

        .visual-card.execution {
          width: 350px;
          position: relative;
          z-index: 2;
        }

        .visual-card img {
          width: 100%;
          height: auto;
        }

        .execution-label {
          position: absolute;
          bottom: -1rem;
          right: -1rem;
          background: #8c6239;
          color: #fff;
          padding: 1rem 1.5rem;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
        }

        /* Genesis Section */
        .genesis-section {
          background: #f9f9f9;
        }

        .genesis-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6rem;
          align-items: center;
        }

        .genesis-image img {
          width: 100%;
          filter: grayscale(1);
          box-shadow: 0 40px 80px rgba(0,0,0,0.08);
        }

        .genesis-content p {
          font-size: 1.1rem;
          line-height: 1.8;
          color: #555;
          margin-bottom: 2rem;
        }

        .genesis-quote {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.5rem;
          line-height: 1.5;
          color: #8c6239;
          padding: 2rem 0;
          border-top: 1px solid rgba(140, 98, 57, 0.2);
          border-bottom: 1px solid rgba(140, 98, 57, 0.2);
          margin: 2rem 0;
        }

        /* Archive Section */
        .schema-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 3rem;
          margin-top: 4rem;
        }

        .schema-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .schema-card.center {
          transform: translateY(2rem);
        }

        .schema-image {
          aspect-ratio: 1;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .schema-image img {
          width: 100%;
          height: auto;
          mix-blend-mode: multiply;
        }

        .schema-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 0.5rem;
        }

        .schema-header h3 {
          font-family: var(--font-serif);
          font-size: 1.8rem;
          font-weight: 400;
        }

        .schema-meta {
          font-size: 0.7rem;
          color: #999;
        }

        .schema-sub {
          display: flex;
          justify-content: space-between;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #666;
          font-weight: 600;
          text-transform: uppercase;
        }

        /* Atelier Section */
        .atelier-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 6rem;
          align-items: center;
        }

        .atelier-image img {
          width: 100%;
          box-shadow: 0 40px 100px rgba(0,0,0,0.1);
        }

        .atelier-content p {
          font-size: 1.1rem;
          line-height: 1.8;
          color: #555;
          margin-bottom: 3rem;
        }

        .atelier-info {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 4rem;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          color: #8c6239;
        }

        .info-item span {
          color: #1a1a1a;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .btn-atelier {
          background: #1a1a1a;
          color: #fff;
          padding: 1.5rem 3rem;
          font-size: 0.8rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          transition: all 0.3s;
        }

        .btn-atelier:hover {
          background: #333;
          transform: translateY(-3px);
        }

        /* Footer Styles */
        .simple-footer {
          padding: 8rem 6rem 4rem;
          text-align: center;
          background: #fff;
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 3rem;
          letter-spacing: 0.2em;
          color: #1a1a1a;
          margin-bottom: 4rem;
        }

        .footer-nav {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-bottom: 6rem;
        }

        .footer-nav a {
          font-size: 0.85rem;
          color: #666;
        }

        .footer-copyright {
          font-size: 0.75rem;
          color: #999;
          letter-spacing: 0.1em;
          border-top: 1px solid rgba(0,0,0,0.05);
          padding-top: 4rem;
        }

        @media (max-width: 1024px) {
          section {
            padding: 6rem 2rem;
          }
          .heritage-hero, .genesis-grid, .atelier-grid {
            grid-template-columns: 1fr;
            gap: 4rem;
          }
          .hero-title {
            font-size: 4rem;
          }
          .hero-visuals {
            justify-content: center;
          }
          .schema-grid {
            grid-template-columns: 1fr;
          }
          .schema-card.center {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Heritage;
