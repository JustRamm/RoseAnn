import { useState, useEffect } from 'react';

const SplashScreen = ({ onFinish }) => {
  const [phase, setPhase] = useState('initial'); // 'initial', 'animating', 'complete'

  useEffect(() => {
    // Phase 1: Wait for 2 seconds (large rose focus)
    const animTimer = setTimeout(() => {
      setPhase('animating');
    }, 2000);

    // Phase 2: Animation runs for 1.5 seconds, then hold completed logo
    const completeTimer = setTimeout(() => {
      setPhase('complete');
    }, 3500);

    // Phase 3: Hold logo for 1.5 seconds, then transition to main app
    const finishTimer = setTimeout(() => {
      onFinish();
    }, 5000);

    return () => {
      clearTimeout(animTimer);
      clearTimeout(completeTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className={`splash-screen ${phase !== 'initial' ? 'reveal-active' : ''}`}>
      {/* Background Grid Lines */}
      <div className="grid-overlay">
        <div className="center-line-v"></div>
        <div className="center-line-h"></div>
      </div>

      {/* Top Right Info */}
      <div className="info-box top-right">
        <div>PRECISION REF. 802-A</div>
        <div>SYMMETRY CHECK: 100%</div>
      </div>

      {/* Main Content */}
      <div className="splash-center">
        <div className="splash-logo-container">
          <div className="splash-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span>R</span>
            <img src="/O.png" alt="O" className="logo-o-char" />
            <span>S</span>
            <span>E</span>
            <span>A</span>
            <span>N</span>
            <span>N</span>
          </div>
          <div className="splash-subtext">ARCHITECTURAL PRECISION IN FINE JEWELRY</div>
        </div>

        <div className="initializing-box">
          INITIALIZING MASTER DRAWING
        </div>
      </div>

      {/* Bottom Left Info */}
      <div className="info-box bottom-left">
        <div>EST. 1924</div>
        <div>SCALE 1:1</div>
      </div>

      {/* Bottom Center Info */}
      <div className="bottom-center">
        LAT: 51.5074° N / LON: 0.1278° W
      </div>

      {/* Bottom Right Image */}
      <div className="drafting-image-container">
        <div className="drafting-image-wrapper">
          <img src="/diamond_ring_sketch.png" alt="Drafting Phase" className="drafting-img" />
        </div>
        <div className="drafting-label">DRAFTING PHASE: CATHEDRAL SETTING</div>
      </div>

      <style>{`
        .splash-screen {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: #ffffff;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        /* Default state: hidden */
        .grid-overlay,
        .info-box,
        .bottom-center,
        .drafting-image-container,
        .splash-subtext,
        .initializing-box {
          opacity: 0;
          transition: opacity 1.5s ease-in-out;
          pointer-events: none;
        }

        /* Revealed state */
        .reveal-active .grid-overlay,
        .reveal-active .info-box,
        .reveal-active .bottom-center,
        .reveal-active .drafting-image-container,
        .reveal-active .splash-subtext,
        .reveal-active .initializing-box {
          opacity: 1;
        }

        .grid-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }

        .center-line-v {
          position: absolute;
          left: 50%;
          top: 0;
          width: 1px;
          height: 100%;
          background-color: rgba(140, 98, 57, 0.1);
        }

        .center-line-h {
          position: absolute;
          top: 50%;
          left: 0;
          width: 100%;
          height: 1px;
          background-color: rgba(140, 98, 57, 0.1);
        }

        .info-box {
          position: absolute;
          border: 1px solid rgba(140, 98, 57, 0.2);
          padding: 0.75rem 1rem;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #8c6239;
          font-weight: 500;
        }

        .top-right {
          top: 3rem;
          right: 3rem;
          text-align: right;
        }

        .bottom-left {
          bottom: 3rem;
          left: 3rem;
        }

        .bottom-center {
          position: absolute;
          bottom: 3rem;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: #999;
        }

        .splash-center {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4rem;
          z-index: 2;
        }

        .splash-logo-container {
          text-align: center;
        }

        .splash-logo {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.6rem, 8vw, 3.5rem);
          letter-spacing: clamp(0.12em, 0.8vw, 0.3em);
          color: #8c6239;
          display: flex;
          align-items: center;
          gap: 0;
          white-space: nowrap;
          max-width: 100%;
          transition: gap 1.5s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .reveal-active .splash-logo {
          gap: clamp(0.3rem, 1vw, 1rem);
        }

        .splash-logo span {
          display: inline-block;
          max-width: 0;
          opacity: 0;
          overflow: hidden;
          transition: max-width 1.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 1.5s ease-in-out;
        }

        .reveal-active .splash-logo span {
          max-width: 1.2em;
          opacity: 1;
        }

        .logo-o-char {
          height: clamp(180px, 40vw, 250px);
          width: auto;
          transition: height 1.5s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .reveal-active .logo-o-char {
          height: 0.82em;
        }

        .logo-icon {
          font-size: 2.5rem;
          opacity: 0.8;
        }

        .splash-subtext {
          font-size: clamp(0.5rem, 2vw, 0.75rem);
          letter-spacing: clamp(0.1em, 1vw, 0.4em);
          color: #1a1a1a;
          margin-top: 1.5rem;
          font-weight: 500;
          text-align: center;
          padding: 0 1rem;
        }

        @media (max-width: 400px) {
          .top-right, .bottom-left, .bottom-center {
            font-size: 0.5rem;
            padding: 0.4rem 0.6rem;
          }
          .drafting-image-container {
            display: none;
          }
          .splash-center {
            gap: 2.5rem;
          }
        }

        .initializing-box {
          border: 1px solid rgba(140, 98, 57, 0.3);
          padding: 0.5rem 1.5rem;
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          background-color: rgba(255, 255, 255, 0.5);
          animation: pulse 2s infinite ease-in-out;
        }

        .drafting-image-container {
          position: absolute;
          bottom: 3rem;
          right: 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
        }

        .drafting-image-wrapper {
          width: 160px;
          height: 200px;
          background: white;
          padding: 0.5rem;
          border: 1px solid rgba(0,0,0,0.05);
          box-shadow: 0 10px 30px rgba(0,0,0,0.03);
        }

        .drafting-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.9;
        }

        .drafting-label {
          background-color: white;
          padding: 0.4rem 0.8rem;
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: #8c6239;
          font-weight: 700;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
