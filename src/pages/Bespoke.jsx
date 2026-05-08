import { useState } from 'react';

const Bespoke = () => {
  const [step, setStep] = useState('intake'); // 'intake' or 'process'
  const [foundation, setFoundation] = useState('ROSE GOLD');
  const [geometry, setGeometry] = useState('OVAL');
  const [template, setTemplate] = useState('CLASSICAL');
  const [metal, setMetal] = useState('rose');

  const foundations = [
    { name: 'ROSE GOLD', detail: '18K ROSE' },
    { name: 'PLATINUM', detail: 'PT 950' },
    { name: 'YELLOW GOLD', detail: '18K YELLOW' },
    { name: 'WHITE GOLD', detail: '18K WHITE' }
  ];

  const geometries = [
    { name: 'OVAL', icon: 'ph-diamond' },
    { name: 'BRILLIANT', icon: 'ph-pentagon' },
    { name: 'EMERALD', icon: 'ph-square' },
    { name: 'HEART', icon: 'ph-heart' },
    { name: 'PEAR', icon: 'ph-triangle' }
  ];

  const renderIntake = () => (
    <div className="bespoke-intake-wrapper animate-fade">
      <header className="bespoke-header">
        <div className="overline">THE ATELIER EXPERIENCE</div>
        <h1 className="bespoke-title">Bespoke Intake</h1>
        <p className="bespoke-intro">
          Translate your vision into a structural masterpiece. Our master jewelers 
          collaborate with you to define every facet of your legacy.
        </p>
      </header>

      <main className="bespoke-main">
        <div className="bespoke-sidebar">
          <div className="figure-box">
            <span className="fig-label">FIG. 01_REFERENCE</span>
            <div className="upload-placeholder">
              <img src="/bespoke/diamond_ring_sketch.png" alt="Reference Sketch" />
              <div className="upload-overlay">
                <i className="ph ph-upload-simple"></i>
                <span>DROP INSPIRATION IMAGES OR VIDEOS HERE</span>
              </div>
            </div>
          </div>

          <div className="process-note">
            <span className="note-label">PROCESS NOTE</span>
            <p className="note-text">
              "The beauty of the bespoke lies in the balance between the structural integrity and the emotional narrative."
            </p>
            <div className="note-image">
              <img src="/bespoke/bespoke_craftsman.png" alt="Process" />
            </div>
          </div>
        </div>

        <div className="bespoke-form">
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">01</span>
              <span className="step-title">STRUCTURAL FOUNDATION</span>
            </div>
            <div className="selection-grid foundations">
              {foundations.map(f => (
                <button 
                  key={f.name}
                  className={`selection-card ${foundation === f.name ? 'active' : ''}`}
                  onClick={() => setFoundation(f.name)}
                >
                  <span className="card-name">{f.name}</span>
                  <span className="card-detail">{f.detail}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="form-step">
            <div className="step-header">
              <span className="step-num">02</span>
              <span className="step-title">ARCHITECTURAL GEOMETRY</span>
            </div>
            <div className="selection-grid geometries">
              {geometries.map(g => (
                <button 
                  key={g.name}
                  className={`selection-card geo ${geometry === g.name ? 'active' : ''}`}
                  onClick={() => setGeometry(g.name)}
                >
                  <i className={`ph ${g.icon}`}></i>
                  <span className="card-name">{g.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="form-step">
            <div className="step-header">
              <span className="step-num">03</span>
              <span className="step-title">NARRATIVE & CONSTRAINTS</span>
            </div>
            <div className="textarea-wrapper">
              <textarea placeholder="DESCRIBE THE INTENT, THE OCCASION, AND ANY SPECIFIC DESIGN ELEMENTS YOU WISH TO INCORPORATE..."></textarea>
              <div className="blueprint-decoration"></div>
            </div>
          </section>

          <div className="form-footer">
            <div className="lead-time">
              <span className="label">EXPECTED LEAD TIME</span>
              <span className="value">8 - 12 Weeks from Blueprint Approval</span>
            </div>
            <button className="btn-submit" onClick={() => setStep('process')}>SUBMIT INQUIRY</button>
          </div>
        </div>
      </main>
    </div>
  );

  const renderProcess = () => (
    <div className="bespoke-process-wrapper animate-fade">
      <nav className="process-steps-nav">
        <div className="step-item active">
          <span className="step-code">01</span>
          <span className="step-label">CONCEPT</span>
        </div>
        <div className="step-item">
          <span className="step-code">02</span>
          <span className="step-label">MANIFESTATION</span>
        </div>
        <div className="step-item">
          <span className="step-code">03</span>
          <span className="step-label">CONSULTATION</span>
        </div>
      </nav>

      <main className="process-main">
        <div className="blueprint-view">
          <div className="blueprint-header">
            <span className="blueprint-id">TECHNICAL BLUEPRINT V1.02</span>
          </div>
          <div className="blueprint-content">
            <img src="/bespoke/diamond_ring_sketch.png" alt="Technical Blueprint" />
          </div>
        </div>

        <div className="process-controls">
          <section className="control-group">
            <span className="control-label">SELECT TEMPLATE</span>
            <div className="template-btns">
              <button 
                className={`template-btn ${template === 'CLASSICAL' ? 'active' : ''}`}
                onClick={() => setTemplate('CLASSICAL')}
              >
                CLASSICAL
              </button>
              <button 
                className={`template-btn ${template === 'GEOMETRIC' ? 'active' : ''}`}
                onClick={() => setTemplate('GEOMETRIC')}
              >
                GEOMETRIC
              </button>
            </div>
          </section>

          <section className="control-group">
            <span className="control-label">PRIMARY METAL</span>
            <div className="metal-swatches">
              <button className={`swatch rose ${metal === 'rose' ? 'active' : ''}`} onClick={() => setMetal('rose')}></button>
              <button className={`swatch yellow ${metal === 'yellow' ? 'active' : ''}`} onClick={() => setMetal('yellow')}></button>
              <button className={`swatch white ${metal === 'white' ? 'active' : ''}`} onClick={() => setMetal('white')}></button>
            </div>
          </section>

          <button className="btn-phase-next">
            NEXT PHASE: THE MANIFESTATION
            <i className="ph ph-arrow-right"></i>
          </button>
        </div>
      </main>
    </div>
  );

  return (
    <div className="bespoke-page">
      <div className="bespoke-grid-bg"></div>
      
      {step === 'intake' ? renderIntake() : renderProcess()}

      <footer className="simple-footer">
        <div className="footer-logo">ROSE ARCHITECTURAL JEWELRY</div>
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
        .bespoke-page {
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

        /* INTAKE STYLES */
        .bespoke-header {
          text-align: center;
          position: relative;
          z-index: 1;
          margin-bottom: 6rem;
        }

        .bespoke-title {
          font-size: 5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          font-style: italic;
          margin: 1rem 0;
        }

        .bespoke-intro {
          max-width: 600px;
          margin: 0 auto;
          font-size: 1.1rem;
          line-height: 1.6;
          color: #666;
        }

        .bespoke-main {
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 6rem;
          padding: 0 6rem;
          position: relative;
          z-index: 1;
          align-items: start;
        }

        .figure-box {
          margin-bottom: 4rem;
        }

        .fig-label, .note-label, .step-num, .control-label, .blueprint-id, .step-code {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          display: block;
          margin-bottom: 1rem;
        }

        .upload-placeholder {
          position: relative;
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          padding: 1rem;
          aspect-ratio: 1 / 1.1;
        }

        .upload-placeholder img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.3;
        }

        .upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          text-align: center;
          padding: 2rem;
        }

        .upload-overlay i {
          font-size: 2rem;
          color: #8c6239;
          border: 1px solid rgba(140, 98, 57, 0.3);
          padding: 1rem;
        }

        .upload-overlay span {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #999;
          max-width: 150px;
        }

        .process-note {
          padding-left: 1.5rem;
          border-left: 1px solid rgba(140, 98, 57, 0.2);
        }

        .note-text {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.1rem;
          line-height: 1.6;
          color: #444;
          margin-bottom: 2rem;
        }

        .note-image img {
          width: 100%;
          filter: grayscale(1);
          opacity: 0.8;
        }

        .form-step {
          margin-bottom: 5rem;
        }

        .step-header {
          display: flex;
          align-items: baseline;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .step-num {
          font-size: 2rem;
          font-family: var(--font-serif);
          margin-bottom: 0;
        }

        .step-title, .step-label {
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #1a1a1a;
          text-transform: uppercase;
        }

        .selection-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .selection-grid.geometries {
          grid-template-columns: repeat(5, 1fr);
        }

        .selection-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 2rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
        }

        .selection-card.active {
          background: #8c6239;
          border-color: #8c6239;
        }

        .selection-card.active .card-name,
        .selection-card.active .card-detail,
        .selection-card.active i {
          color: #fff;
        }

        .card-name {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #1a1a1a;
        }

        .card-detail {
          font-size: 0.55rem;
          color: #999;
          font-weight: 500;
        }

        .selection-card i {
          font-size: 1.5rem;
          color: #555;
          margin-bottom: 0.5rem;
        }

        .textarea-wrapper {
          position: relative;
        }

        textarea {
          width: 100%;
          min-height: 250px;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 2rem;
          font-family: inherit;
          font-size: 0.9rem;
          line-height: 1.8;
          resize: none;
          outline: none;
          background: transparent;
        }

        .blueprint-decoration {
          position: absolute;
          bottom: -2rem;
          right: 2rem;
          width: 150px;
          height: 150px;
          border: 1px dashed rgba(140, 98, 57, 0.2);
          border-radius: 50%;
          pointer-events: none;
        }

        .blueprint-decoration::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 60px;
          height: 60px;
          border: 1px solid rgba(140, 98, 57, 0.1);
        }

        .form-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4rem;
        }

        .lead-time {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .lead-time .label {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #999;
          font-weight: 700;
        }

        .lead-time .value {
          font-size: 0.9rem;
          font-weight: 500;
          color: #444;
        }

        .btn-submit {
          background: #1a1a1a;
          color: #fff;
          padding: 1.25rem 3.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          border-radius: 0;
          transition: all 0.3s;
        }

        .btn-submit:hover {
          background: #333;
          transform: translateY(-2px);
        }

        /* PROCESS STYLES */
        .process-steps-nav {
          display: flex;
          justify-content: space-between;
          padding: 0 6rem;
          margin-bottom: 4rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.2);
        }

        .step-item {
          display: flex;
          align-items: baseline;
          gap: 1rem;
          padding-bottom: 1.5rem;
          opacity: 0.3;
          position: relative;
        }

        .step-item.active {
          opacity: 1;
        }

        .step-item.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 2px;
          background: #8c6239;
        }

        .step-code {
          margin-bottom: 0;
          font-size: 0.8rem;
        }

        .process-main {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          padding: 0 6rem;
          position: relative;
          z-index: 1;
        }

        .blueprint-view {
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          padding: 2rem;
          box-shadow: 0 20px 40px rgba(0,0,0,0.02);
        }

        .blueprint-content img {
          width: 100%;
          height: auto;
        }

        .process-controls {
          display: flex;
          flex-direction: column;
          gap: 4rem;
          padding-top: 2rem;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .template-btns {
          display: flex;
          gap: 1.5rem;
        }

        .template-btn {
          padding: 1.5rem 3rem;
          border: 1px solid rgba(0,0,0,0.1);
          background: #fff;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 600;
          transition: all 0.3s;
        }

        .template-btn.active {
          background: #8c6239;
          color: #fff;
          border-color: #8c6239;
        }

        .metal-swatches {
          display: flex;
          gap: 1.5rem;
        }

        .swatch {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid transparent;
          transition: all 0.3s;
        }

        .swatch.rose { background: #e0b09d; }
        .swatch.yellow { background: #e6c991; }
        .swatch.white { background: #d9d9d9; }

        .swatch.active {
          border-color: #1a1a1a;
          transform: scale(1.1);
        }

        .btn-phase-next {
          background: #8c6239;
          color: #fff;
          padding: 1.5rem 3rem;
          font-size: 0.85rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          transition: all 0.3s;
          margin-top: 2rem;
        }

        .btn-phase-next:hover {
          background: #734d2b;
          transform: translateY(-2px);
        }

        /* FOOTER STYLES */
        .simple-footer {
          padding: 8rem 6rem 4rem;
          text-align: center;
          background: #fff;
          position: relative;
          z-index: 1;
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 2.5rem;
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
          .bespoke-main, .process-main {
            grid-template-columns: 1fr;
          }
          .bespoke-sidebar {
            display: none;
          }
          .bespoke-title {
            font-size: 3.5rem;
          }
          .selection-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .selection-grid.geometries {
            grid-template-columns: repeat(3, 1fr);
          }
          .process-steps-nav {
            padding: 0 2rem;
          }
          .process-main {
            padding: 0 2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Bespoke;
