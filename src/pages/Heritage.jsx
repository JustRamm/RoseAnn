import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const Heritage = () => {
  useEffect(() => {
    document.title = "Our Design Philosophy & Architectural Heritage | Roseann";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Discover the engineering drawings, design ethics, and craftsman assembly processes behind Roseann Architectural High Jewelry.");
    }
  }, []);

  return (
    <div className="heritage-page animate-fade">
      <div className="bespoke-grid-bg"></div>

      {/* Section 1: Engineering Elegance (Hero) */}
      <section className="heritage-hero">
        <div className="hero-content">
          <div className="archive-badge">ARCHIVE ENTRY: NO. 001 • EST. MMXXVI</div>
          <h1 className="hero-title">Engineering<br />Elegance</h1>
          <p className="hero-desc">
            Where the rigidity of structural engineering meets the ethereal brilliance 
            of high-carat stones. Each piece is a calculated triumph of physics, 
            cantilever balance, and aesthetic poetry.
          </p>

          <div className="engineering-pillars">
            <div className="pillar-card">
              <span className="pillar-num">01</span>
              <div className="pillar-meta">
                <span className="pillar-label">TOLERANCE THRESHOLD</span>
                <span className="pillar-val">± 0.001 MM</span>
              </div>
            </div>
            <div className="pillar-card">
              <span className="pillar-num">02</span>
              <div className="pillar-meta">
                <span className="pillar-label">STRUCTURAL ALLOYS</span>
                <span className="pillar-val">750 GOLD • 950 PLATINUM</span>
              </div>
            </div>
            <div className="pillar-card">
              <span className="pillar-num">03</span>
              <div className="pillar-meta">
                <span className="pillar-label">DRAFTING METHOD</span>
                <span className="pillar-val">PARAMETRIC TENSION</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: The Genesis */}
      <section className="genesis-section">
        <div className="genesis-container">
          <div className="overline">PHILOSOPHY & FOUNDATIONS</div>
          <h2 className="section-title">The Genesis: Julian Roseann</h2>
          
          <div className="genesis-text-columns">
            <p>
              Julian Roseann's journey did not begin in a traditional jeweler's workshop, 
              but atop the steel beams of London's skyline. A structural engineer 
              by training, Julian viewed the world through the lens of 
              load-bearing capacities, tensile strength, and geometric stability.
            </p>
            <p>
              By applying the principles of parametric architecture to the world of fine 
              jewelry, Roseann redefined the traditional bezel and prong setting, creating 
              <strong> Architectural High Jewelry</strong> that celebrates the skeleton of the 
              piece as much as its crown.
            </p>
          </div>

          <blockquote className="genesis-quote">
            "A ring is a bridge between two hearts; it must be as structurally 
            sound as it is beautiful."
          </blockquote>

          <div className="manifesto-grid">
            <div className="manifesto-card">
              <div className="card-label">CANON I</div>
              <h3>Zero Compromise on Anatomy</h3>
              <p>Every prong, basket, and shank is engineered to withstand everyday mechanical loads while maintaining optical lightness.</p>
            </div>
            <div className="manifesto-card">
              <div className="card-label">CANON II</div>
              <h3>Conflict-Free Provenance</h3>
              <p>Certified diamonds and refined precious metals sourced exclusively through audited, ethical supply channels.</p>
            </div>
            <div className="manifesto-card">
              <div className="card-label">CANON III</div>
              <h3>Bespoke Immortality</h3>
              <p>Each custom piece is preserved in the Atelier Archive with technical blueprints, metal assays, and individual serials.</p>
            </div>
          </div>

          <div className="heritage-actions">
            <Link to="/bespoke" className="btn-atelier">COMMISSION BESPOKE CREATION</Link>
            <Link to="/collections" className="btn-outline">EXPLORE ATELIER VAULT</Link>
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .heritage-page {
          position: relative;
          min-height: 100vh;
          padding-top: 2rem;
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
          padding: 6rem 4rem;
          position: relative;
          z-index: 1;
        }

        .overline {
          font-size: 0.7rem;
          letter-spacing: 0.25em;
          color: #8c6239;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }

        .section-title {
          font-size: 3.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 2.5rem;
          line-height: 1.15;
          letter-spacing: -0.02em;
        }

        /* Hero Section */
        .heritage-hero {
          max-width: 1100px;
          margin: 0 auto;
          padding-top: 4rem;
          padding-bottom: 6rem;
        }

        .archive-badge {
          font-size: 0.72rem;
          letter-spacing: 0.25em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 1.5rem;
          display: inline-block;
          border-bottom: 1px solid rgba(140, 98, 57, 0.3);
          padding-bottom: 0.35rem;
        }

        .hero-title {
          font-size: 5.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 0.95;
          letter-spacing: -0.03em;
          margin-bottom: 2rem;
          color: #111;
        }

        .hero-desc {
          font-size: 1.25rem;
          line-height: 1.7;
          color: #555;
          max-width: 720px;
          margin-bottom: 3.5rem;
        }

        .engineering-pillars {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          border-top: 1px solid #eaeaea;
          padding-top: 3rem;
        }

        .pillar-card {
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          background: #fafafa;
          border: 1px solid #ededed;
          padding: 1.5rem 1.75rem;
          border-radius: 4px;
        }

        .pillar-num {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          color: #8c6239;
          line-height: 1;
        }

        .pillar-meta {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .pillar-label {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #888;
        }

        .pillar-val {
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #1a1a1a;
        }

        /* Genesis Section */
        .genesis-section {
          background: #fafafa;
          border-top: 1px solid #eee;
          border-bottom: 1px solid #eee;
        }

        .genesis-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .genesis-text-columns {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          font-size: 1.1rem;
          line-height: 1.85;
          color: #444;
          margin-bottom: 3.5rem;
        }

        .genesis-quote {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.8rem;
          line-height: 1.45;
          color: #8c6239;
          padding: 2.5rem 0;
          border-top: 1px solid rgba(140, 98, 57, 0.25);
          border-bottom: 1px solid rgba(140, 98, 57, 0.25);
          margin: 3.5rem 0;
          text-align: center;
        }

        .manifesto-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin: 4rem 0;
        }

        .manifesto-card {
          background: #fff;
          border: 1px solid #e8e8e8;
          padding: 2.5rem 2rem;
          border-radius: 4px;
        }

        .card-label {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: #8c6239;
          margin-bottom: 1rem;
        }

        .manifesto-card h3 {
          font-family: var(--font-serif);
          font-size: 1.35rem;
          font-weight: 400;
          margin-bottom: 1rem;
          color: #1a1a1a;
        }

        .manifesto-card p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #666;
        }

        .heritage-actions {
          display: flex;
          gap: 1.5rem;
          margin-top: 3.5rem;
          justify-content: center;
        }

        .btn-atelier {
          background: #1a1a1a;
          color: #fff;
          padding: 1.2rem 2.5rem;
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          text-decoration: none;
          display: inline-block;
          transition: all 0.25s ease;
          border-radius: 2px;
        }

        .btn-atelier:hover {
          background: #8c6239;
          transform: translateY(-2px);
        }

        .btn-outline {
          background: transparent;
          color: #1a1a1a;
          border: 1px solid #1a1a1a;
          padding: 1.2rem 2.5rem;
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          text-decoration: none;
          display: inline-block;
          transition: all 0.25s ease;
          border-radius: 2px;
        }

        .btn-outline:hover {
          background: #1a1a1a;
          color: #fff;
          transform: translateY(-2px);
        }

        @media (max-width: 1024px) {
          section {
            padding: 4rem 1.5rem;
          }
          .hero-title {
            font-size: 3.5rem;
          }
          .engineering-pillars, .genesis-text-columns, .manifesto-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .heritage-actions {
            flex-direction: column;
          }
          .btn-atelier, .btn-outline {
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Heritage;
