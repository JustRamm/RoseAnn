import { useEffect } from 'react';

const SplashScreen = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="splash-screen">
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
          <div className="splash-logo">
            R <span className="logo-icon"><i className="ph ph-bounding-box"></i></span> S E A N N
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
          background-color: #f6f5f2;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        .grid-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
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
          font-size: 3.5rem;
          letter-spacing: 0.3em;
          color: #8c6239;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .logo-icon {
          font-size: 2.5rem;
          opacity: 0.8;
        }

        .splash-subtext {
          font-size: 0.75rem;
          letter-spacing: 0.4em;
          color: #1a1a1a;
          margin-top: 1.5rem;
          font-weight: 500;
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
          right: 3rem;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
        }

        .drafting-image-wrapper {
          width: 220px;
          height: 280px;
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
