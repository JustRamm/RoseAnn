import { useState, useEffect } from 'react';
import Footer from '../components/Footer';
import RingSizerModal from '../components/RingSizerModal';

const SizeGuide = () => {
  const [showRingSizer, setShowRingSizer] = useState(false);

  useEffect(() => {
    document.title = "Jewelry Size Guide & Structural Measurements | Roseann";
  }, []);

  const ringSizes = [
    { us: "5", diameter: "15.7 mm", circumference: "49.3 mm", description: "Petite Fit" },
    { us: "6", diameter: "16.5 mm", circumference: "51.8 mm", description: "Standard Small" },
    { us: "7", diameter: "17.3 mm", circumference: "54.4 mm", description: "Standard Medium" },
    { us: "8", diameter: "18.1 mm", circumference: "56.9 mm", description: "Standard Large" },
    { us: "9", diameter: "18.9 mm", circumference: "59.5 mm", description: "Wide Fit" },
    { us: "10", diameter: "19.8 mm", circumference: "62.1 mm", description: "Robust Fit" }
  ];

  const pendantSizes = [
    { chain: "16 inch (40 cm)", fit: "Choker / Collar level", description: "Rests high on the neck, framing the collarbone." },
    { chain: "18 inch (45 cm)", fit: "Standard Princess level", description: "Rests beautifully at the collarbone. Ideal for everyday pendants." },
    { chain: "20 inch (50 cm)", fit: "Matinee level", description: "Hangs slightly below the collarbone, excellent for layering." },
    { chain: "22 inch (55 cm)", fit: "Low Matinee level", description: "Hangs deep, resting close to the chest line." }
  ];

  const braceletSizes = [
    { size: "6.0 inch (15 cm)", fit: "Petite wrist frame" },
    { size: "6.5 inch (16.5 cm)", fit: "Standard slender frame" },
    { size: "7.0 inch (18 cm)", fit: "Standard average frame" },
    { size: "7.5 inch (19 cm)", fit: "Comfort loose frame" },
    { size: "8.0 inch (20 cm)", fit: "Wide wrist frame" }
  ];

  return (
    <div className="size-page animate-fade">
      <main className="size-container">
        <header className="size-header">
          <div className="overline">SESSILITY & ALIGNMENT / MEASUREMENT BLUEPRINTS</div>
          <h1 className="size-title">Sizing Guide</h1>
          <p className="size-subtitle">
            Fine jewelry requires absolute architectural precision. Use our official measurements and verification methods below to secure a flawless custom fit.
          </p>
        </header>

        {/* Interactive Calibrator Banner */}
        <div 
          style={{
            background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2520 100%)',
            color: '#fff',
            padding: '2rem 2.5rem',
            borderRadius: '2px',
            marginBottom: '3.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            border: '1px solid rgba(140, 98, 57, 0.4)'
          }}
        >
          <div>
            <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#c5a059', textTransform: 'uppercase' }}>
              VISUAL ON-SCREEN MEASUREMENT
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: '400', margin: '0.3rem 0', color: '#fff' }}>
              Interactive Ring Sizer & Guide
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#ccc', margin: 0, maxWidth: '520px', lineHeight: '1.5' }}>
              Place your existing ring directly on the screen to match its inner diameter, browse the international conversion matrix, or follow our finger measurement guide.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRingSizer(true)}
            style={{
              background: '#8c6239',
              color: '#fff',
              border: 'none',
              padding: '0.9rem 1.8rem',
              fontSize: '0.75rem',
              fontWeight: '700',
              letterSpacing: '0.12em',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              borderRadius: '2px',
              transition: 'background 0.2s',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => e.target.style.background = '#a67746'}
            onMouseLeave={(e) => e.target.style.background = '#8c6239'}
          >
            <i className="ph ph-ruler" style={{ fontSize: '1.1rem' }}></i>
            LAUNCH SCREEN SIZER
          </button>
        </div>

        {/* Ring Section */}
        <section className="size-section">
          <div className="section-meta">
            <h2>01 / Ring Diameter Matrix</h2>
            <p>Compare your current ring size, or measure the inner diameter of an existing ring to find your corresponding US size.</p>
          </div>
          <div className="table-wrapper">
            <table className="size-table">
              <thead>
                <tr>
                  <th>US Size</th>
                  <th>Inner Diameter</th>
                  <th>Inner Circumference</th>
                  <th>Standard Fit Class</th>
                </tr>
              </thead>
              <tbody>
                {ringSizes.map(size => (
                  <tr key={size.us}>
                    <td className="highlight-cell">Size {size.us}</td>
                    <td>{size.diameter}</td>
                    <td>{size.circumference}</td>
                    <td className="sub-text">{size.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pendant Section */}
        <section className="size-section">
          <div className="section-meta">
            <h2>02 / Pendant Chain Geometry</h2>
            <p>Select the ideal suspension length for neck ornaments. Our chains are balanced for gothic architectural proportions.</p>
          </div>
          <div className="table-wrapper">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Chain Length</th>
                  <th>Chest Alignment</th>
                  <th>Detailed Allocation</th>
                </tr>
              </thead>
              <tbody>
                {pendantSizes.map(size => (
                  <tr key={size.chain}>
                    <td className="highlight-cell">{size.chain}</td>
                    <td>{size.fit}</td>
                    <td className="sub-text">{size.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bracelet Section */}
        <section className="size-section">
          <div className="section-meta">
            <h2>03 / Bracelet Vault Dimensions</h2>
            <p>Measure your wrist circumference tightly above the bone, then add 0.5 inches for a standard comfortable drape.</p>
          </div>
          <div className="table-wrapper">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Wrist Circumference</th>
                  <th>Recommended Fit Allocation</th>
                </tr>
              </thead>
              <tbody>
                {braceletSizes.map(size => (
                  <tr key={size.size}>
                    <td className="highlight-cell">{size.size}</td>
                    <td>{size.fit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Method Section */}
        <section className="method-section">
          <div className="overline" style={{ textAlign: 'center', marginBottom: '1rem' }}>VERIFICATION METHODS</div>
          <h3 className="method-title">How to Measure at Home</h3>
          
          <div className="method-grid">
            <div className="method-card">
              <span className="method-num">METHOD A</span>
              <h4>The Inner Diameter Test</h4>
              <p>Take an existing ring that fits the intended finger perfectly. Use a millimeter ruler to measure the straight line across the absolute center of the inner ring circle from edge to edge. Match this millimeter measurement to the table above.</p>
            </div>
            
            <div className="method-card">
              <span className="method-num">METHOD B</span>
              <h4>The Circumference Wrap</h4>
              <p>Wrap a thin strip of paper or non-stretchy string snugly around the base of the intended finger. Mark the exact point where the paper meets. Lay the paper flat against a ruler and measure the length in millimeters to find the inner circumference.</p>
            </div>
          </div>
        </section>
      </main>

      {/* INTERACTIVE RING SIZER & CARD CALIBRATION MODAL */}
      <RingSizerModal
        isOpen={showRingSizer}
        onClose={() => setShowRingSizer(false)}
      />

      <Footer />

      <style>{`
        .size-page {
          background-color: #ffffff;
          padding-top: 6rem;
        }

        .size-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 2rem 5rem 2rem;
        }

        .size-header {
          text-align: center;
          margin-bottom: 5rem;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }

        .overline {
          font-size: 0.65rem;
          font-weight: 700;
          color: #8c6239;
          letter-spacing: 0.15em;
          margin-bottom: 1rem;
        }

        .size-title {
          font-family: var(--font-serif);
          font-size: 3rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1.5rem;
          letter-spacing: 0.02em;
        }

        .size-subtitle {
          font-size: 0.95rem;
          color: #666;
          line-height: 1.7;
        }

        .size-section {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 3rem;
          border-top: 1px solid rgba(0,0,0,0.06);
          padding: 4rem 0;
          align-items: start;
        }

        .section-meta h2 {
          font-family: var(--font-serif);
          font-size: 1.4rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1rem;
          letter-spacing: 0.01em;
        }

        .section-meta p {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.6;
        }

        .table-wrapper {
          overflow-x: auto;
          width: 100%;
          border: 1px solid rgba(0,0,0,0.05);
        }

        .size-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          background: #ffffff;
        }

        .size-table th {
          background: #faf9f6;
          padding: 1.2rem 1.5rem;
          font-size: 0.65rem;
          font-weight: 700;
          color: #8c6239;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .size-table td {
          padding: 1.2rem 1.5rem;
          font-size: 0.85rem;
          color: #444;
          border-bottom: 1px solid rgba(0,0,0,0.04);
        }

        .size-table tr:last-child td {
          border-bottom: none;
        }

        .highlight-cell {
          font-weight: 700;
          color: #1a1a1a !important;
          font-family: var(--font-serif);
        }

        .sub-text {
          color: #888 !important;
          font-size: 0.8rem !important;
        }

        .method-section {
          border-top: 1px solid rgba(0,0,0,0.06);
          padding: 5rem 0 2rem 0;
        }

        .method-title {
          font-family: var(--font-serif);
          font-size: 1.8rem;
          font-weight: 400;
          color: #1a1a1a;
          text-align: center;
          margin-bottom: 3.5rem;
        }

        .method-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2.5rem;
        }

        .method-card {
          background: #faf9f6;
          border: 1px solid rgba(0,0,0,0.03);
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .method-num {
          font-size: 0.65rem;
          font-weight: 700;
          color: #8c6239;
          letter-spacing: 0.1em;
        }

        .method-card h4 {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 400;
          color: #1a1a1a;
          margin: 0;
        }

        .method-card p {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.7;
          margin: 0;
        }

        @media (max-width: 868px) {
          .size-section {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding: 3rem 0;
          }
          
          .method-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .size-container {
            padding: 0 1rem 3rem 1rem;
          }
          .size-title {
            font-size: 2.2rem;
          }
          .method-card {
            padding: 1.5rem;
          }
          .size-table th, .size-table td {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default SizeGuide;
