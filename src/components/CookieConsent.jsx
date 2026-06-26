import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check if consent is already decided
    const consent = localStorage.getItem('roseann_cookie_consent');
    if (!consent) {
      // Show with a slight delay for smooth entry
      const timer = setTimeout(() => {
        setVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('roseann_cookie_consent', 'accepted');
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('roseann_cookie_consent', 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent-banner animate-slide-up">
      <div className="cookie-consent-content">
        <div className="cookie-text">
          <i className="ph ph-shield-check cookie-icon"></i>
          <span>
            We use technical cookies to align and optimize your design archive browsing. By continuing, you consent to our{' '}
            <Link to="/privacy-policy" className="cookie-link">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/terms-of-service" className="cookie-link">
              Terms of Service
            </Link>{' '}
            aligned with India's DPDP Act, 2023.
          </span>
        </div>
        <div className="cookie-actions">
          <button className="cookie-btn decline" onClick={handleDecline}>
            DECLINE
          </button>
          <button className="cookie-btn accept" onClick={handleAccept}>
            ACCEPT ALL
          </button>
        </div>
      </div>

      <style>{`
        .cookie-consent-banner {
          position: fixed;
          bottom: 1.5rem;
          left: 1.5rem;
          right: 1.5rem;
          background: rgba(26, 26, 26, 0.95);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(140, 98, 57, 0.2);
          padding: 1.25rem 2rem;
          z-index: 9999;
          border-radius: 4px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
          max-width: 1200px;
          margin: 0 auto;
        }

        .cookie-consent-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .cookie-text {
          font-family: var(--font-sans);
          font-size: 0.72rem;
          color: rgba(255, 255, 255, 0.85);
          letter-spacing: 0.03em;
          line-height: 1.5;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          flex: 1;
        }

        .cookie-icon {
          font-size: 1.2rem;
          color: #a08466;
        }

        .cookie-link {
          color: #ffffff;
          text-decoration: underline;
          transition: color 0.2s;
        }

        .cookie-link:hover {
          color: #a08466;
        }

        .cookie-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .cookie-btn {
          font-family: var(--font-sans);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          padding: 0.65rem 1.5rem;
          border-radius: 2px;
          transition: all 0.3s ease;
        }

        .cookie-btn.decline {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: rgba(255, 255, 255, 0.7);
        }

        .cookie-btn.decline:hover {
          border-color: rgba(255, 255, 255, 0.5);
          color: #ffffff;
        }

        .cookie-btn.accept {
          background: #8c6239;
          border: 1px solid #8c6239;
          color: #ffffff;
        }

        .cookie-btn.accept:hover {
          background: #a08466;
          border-color: #a08466;
        }

        .animate-slide-up {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          .cookie-consent-banner {
            bottom: 0;
            left: 0;
            right: 0;
            border-radius: 0;
            border-left: none;
            border-right: none;
            border-bottom: none;
            padding: 1.25rem 1.5rem;
          }

          .cookie-consent-content {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .cookie-actions {
            width: 100%;
            justify-content: flex-end;
          }

          .cookie-btn {
            flex: 1;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default CookieConsent;
