import { useState } from 'react';

const Bespoke = () => {
  const [step, setStep] = useState(1);

  const nextStep = () => setStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="bespoke-container animate-fade">
      {/* Progress Bar */}
      <div className="progress-wrapper">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }}></div>
        </div>
        <div className="progress-labels">
          <span className={step >= 1 ? 'active' : ''}>01 CONCEPT</span>
          <span className={step >= 2 ? 'active' : ''}>02 MANIFESTATION</span>
          <span className={step >= 3 ? 'active' : ''}>03 CONSULTATION</span>
        </div>
      </div>

      <div className="bespoke-content">
        {step === 1 && (
          <div className="step-grid">
            <div className="step-left">
              <div className="blueprint-card">
                <div className="card-label">TECHNICAL BLUEPRINT V1.02</div>
                <img src="/diamond_ring_sketch.png" alt="Blueprint" className="blueprint-img" />
              </div>
            </div>
            <div className="step-right">
              <div className="selection-group">
                <div className="overline">SELECT TEMPLATE</div>
                <div className="template-options">
                  <div className="option-card active">CLASSICAL</div>
                  <div className="option-card">GEOMETRIC</div>
                </div>
              </div>
              <div className="selection-group">
                <div className="overline">PRIMARY METAL</div>
                <div className="metal-options">
                  <div className="metal-circle rose-gold active"></div>
                  <div className="metal-circle yellow-gold"></div>
                  <div className="metal-circle platinum"></div>
                </div>
              </div>
              <button className="btn btn-primary next-btn" onClick={nextStep}>
                NEXT PHASE: The Manifestation <i className="ph ph-arrow-right"></i>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-grid">
            <div className="step-left">
              <div className="blueprint-card">
                <div className="card-label">STONE SELECTION SPECS</div>
                <img src="/diamond_shapes.png" alt="Stone Shapes" className="blueprint-img" />
              </div>
            </div>
            <div className="step-right">
              <div className="selection-group">
                <div className="overline">SELECT DIAMOND SHAPE</div>
                <div className="shape-grid">
                  <div className="shape-item active">OVAL</div>
                  <div className="shape-item">BRILLIANT</div>
                  <div className="shape-item">PEAR</div>
                  <div className="shape-item">EMERALD</div>
                </div>
              </div>
              <div className="info-box">
                <i className="ph ph-calendar"></i>
                <span>ESTIMATED COMPLETION: 6-8 WEEKS</span>
              </div>
              <button className="btn btn-primary next-btn" onClick={nextStep}>
                SECURE CONSULTATION <i className="ph ph-arrow-right"></i>
              </button>
              <button className="btn-text" onClick={prevStep}>BACK TO CONCEPT</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="consultation-view">
            <div className="overline">BOOK YOUR DESIGN CONSULTATION</div>
            <h2 className="consultation-title">Select an Atelier</h2>
            <div className="atelier-grid">
              <div className="atelier-card active">
                <div className="atelier-name">MAYFAIR, LONDON</div>
                <div className="atelier-desc">Global Flagship & Design Studio</div>
              </div>
              <div className="atelier-card">
                <div className="atelier-name">PLACE VENDÔME, PARIS</div>
                <div className="atelier-desc">Haute Joaillerie Atelier</div>
              </div>
              <div className="atelier-card">
                <div className="atelier-name">FIFTH AVENUE, NYC</div>
                <div className="atelier-desc">Private Viewing Gallery</div>
              </div>
            </div>
            <button className="btn btn-primary final-btn">COMPLETE INQUIRY</button>
            <button className="btn-text" onClick={prevStep}>BACK TO MANIFESTATION</button>
          </div>
        )}
      </div>

      <style>{`
        .bespoke-container {
          display: flex;
          flex-direction: column;
          gap: 3rem;
          width: 100%;
        }
        .progress-wrapper {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .progress-track {
          width: 100%;
          height: 2px;
          background-color: rgba(0,0,0,0.05);
          position: relative;
        }
        .progress-fill {
          height: 100%;
          background-color: #8c6239;
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .progress-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #999;
          font-weight: 600;
        }
        .progress-labels span.active {
          color: #8c6239;
        }
        .step-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: flex-start;
        }
        .blueprint-card {
          background: white;
          padding: 2rem;
          border: 1px solid rgba(0,0,0,0.05);
          border-radius: 8px;
          position: relative;
        }
        .card-label {
          position: absolute;
          top: 1rem;
          left: 1rem;
          font-size: 0.6rem;
          color: #8c6239;
          letter-spacing: 0.1em;
          font-weight: 700;
        }
        .blueprint-img {
          width: 100%;
          height: auto;
          mix-blend-mode: multiply;
        }
        .step-right {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }
        .selection-group {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .template-options {
          display: flex;
          gap: 1rem;
        }
        .option-card {
          padding: 1rem 2rem;
          border: 1px solid rgba(0,0,0,0.1);
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.3s;
        }
        .option-card.active {
          background: #8c6239;
          color: white;
          border-color: #8c6239;
        }
        .metal-options {
          display: flex;
          gap: 1.5rem;
        }
        .metal-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid transparent;
          transition: border-color 0.3s;
        }
        .metal-circle.active {
          border-color: #8c6239;
        }
        .rose-gold { background: #e0b09b; }
        .yellow-gold { background: #e5c07b; }
        .platinum { background: #d3d3d3; }
        
        .next-btn {
          width: fit-content;
          gap: 1rem;
          margin-top: 1rem;
        }
        .btn-text {
          background: none;
          border: none;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          color: #999;
          text-decoration: underline;
          cursor: pointer;
          width: fit-content;
        }
        .shape-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }
        .shape-item {
          padding: 1rem;
          border: 1px solid rgba(0,0,0,0.05);
          font-size: 0.7rem;
          text-align: center;
          cursor: pointer;
        }
        .shape-item.active {
          background: rgba(140, 98, 57, 0.05);
          border-color: #8c6239;
          color: #8c6239;
          font-weight: 600;
        }
        .info-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background: rgba(0,0,0,0.02);
          font-size: 0.75rem;
          letter-spacing: 0.05em;
          color: #555;
        }
        .consultation-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 2rem;
        }
        .consultation-title {
          font-size: 3rem;
          color: #1a1a1a;
        }
        .atelier-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          width: 100%;
        }
        .atelier-card {
          padding: 2.5rem;
          border: 1px solid rgba(0,0,0,0.1);
          transition: all 0.4s;
          cursor: pointer;
        }
        .atelier-card:hover, .atelier-card.active {
          border-color: #8c6239;
          background: white;
          box-shadow: 0 20px 40px rgba(0,0,0,0.05);
        }
        .atelier-name {
          font-family: 'Playfair Display', serif;
          font-size: 1.25rem;
          margin-bottom: 0.5rem;
        }
        .atelier-desc {
          font-size: 0.75rem;
          color: #888;
          letter-spacing: 0.05em;
        }
        .final-btn {
          margin-top: 2rem;
          padding: 1.25rem 4rem;
        }
      `}</style>
    </div>
  );
};

export default Bespoke;
