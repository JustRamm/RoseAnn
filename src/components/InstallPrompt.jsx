import { useState, useEffect } from 'react';

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isIOS] = useState(() => {
    if (typeof navigator !== 'undefined') {
      return /iPhone|iPad|iPod/i.test(navigator.userAgent) && !window.MSStream;
    }
    return false;
  });

  useEffect(() => {
    // Don't show if already installed (standalone)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    if (isIOS) {
      // iOS Safari does not support beforeinstallprompt, show instructions after delay
      setTimeout(() => setVisible(true), 1800);
      return;
    }

    // Check if prompt was already captured globally by index.html
    if (window.deferredPrompt) {
      setTimeout(() => {
        setDeferredPrompt(window.deferredPrompt);
        setVisible(true);
      }, 1800);
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => setVisible(true), 1800);
    };

    const handleGlobalPrompt = () => {
      if (window.deferredPrompt) {
        setDeferredPrompt(window.deferredPrompt);
        setTimeout(() => setVisible(true), 1800);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('pwa-prompt-available', handleGlobalPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('pwa-prompt-available', handleGlobalPrompt);
    };
  }, [isIOS]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
      setDeferredPrompt(null);
      if (window.deferredPrompt) {
        Reflect.set(window, 'deferredPrompt', null);
      }
    } else {
      handleDismiss();
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setVisible(false);
  };

  if (!visible || dismissed) return null;

  return (
    <>
      <div className="install-prompt-overlay" onClick={handleDismiss} />
      <div className="install-prompt" role="dialog" aria-label="Install Roseann app">
        <div className="install-prompt-icon">
          <img src="/brand/roseann_pwa_icon.png" alt="Roseann" />
        </div>
        <div className="install-prompt-body">
          <p className="install-prompt-title">ADD TO HOME SCREEN</p>
          <p className="install-prompt-sub">Experience Roseann as a native app — faster, offline-ready, and distraction-free.</p>
        </div>
        <div className="install-prompt-actions">
          {isIOS ? (
            <span className="install-ios-instructions">
              TAP <i className="ph ph-export" style={{ fontSize: '0.85rem', verticalAlign: 'middle', margin: '0 0.15rem 0.15rem 0.15rem', color: '#8c6239' }}></i> THEN <strong>'ADD TO HOME SCREEN'</strong>
            </span>
          ) : (
            <button className="install-btn-primary" onClick={handleInstall} id="pwa-install-btn">
              INSTALL
            </button>
          )}
          <button className="install-btn-dismiss" onClick={handleDismiss} id="pwa-dismiss-btn" aria-label="Dismiss install prompt">
            ✕
          </button>
        </div>
      </div>

      <style>{`
        .install-prompt-overlay {
          position: fixed;
          inset: 0;
          z-index: 8888;
          background: transparent;
        }

        .install-prompt {
          position: fixed;
          bottom: 1.5rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 8889;
          background: #1a1a1a;
          border: 1px solid rgba(140, 98, 57, 0.4);
          border-radius: 16px;
          padding: 1rem 1.2rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          max-width: calc(100vw - 2.5rem);
          width: 420px;
          box-shadow: 0 8px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(140,98,57,0.15);
          animation: install-slide-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        @keyframes install-slide-up {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        .install-prompt-icon {
          flex-shrink: 0;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(140, 98, 57, 0.3);
        }

        .install-prompt-icon img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .install-prompt-body {
          flex: 1;
          min-width: 0;
        }

        .install-prompt-title {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
          margin: 0 0 0.25rem 0;
          font-family: 'Inter', sans-serif;
        }

        .install-prompt-sub {
          font-size: 0.6rem;
          letter-spacing: 0.05em;
          color: rgba(255, 255, 255, 0.55);
          margin: 0;
          line-height: 1.5;
          font-family: 'Inter', sans-serif;
        }

        .install-prompt-actions {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-shrink: 0;
        }

        .install-btn-primary {
          background: linear-gradient(135deg, #8c6239, #a0734a);
          color: #fff;
          border: none;
          border-radius: 8px;
          padding: 0.5rem 1rem;
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          white-space: nowrap;
          transition: opacity 0.2s;
        }

        .install-btn-primary:hover {
          opacity: 0.85;
        }

        .install-btn-dismiss {
          background: none;
          border: none;
          color: rgba(255,255,255,0.35);
          font-size: 0.9rem;
          cursor: pointer;
          padding: 0.25rem;
          line-height: 1;
          transition: color 0.2s;
        }

        .install-btn-dismiss:hover {
          color: rgba(255,255,255,0.7);
        }

        .install-ios-instructions {
          font-size: 0.58rem;
          color: rgba(255, 255, 255, 0.7);
          letter-spacing: 0.05em;
          font-family: 'Inter', sans-serif;
          line-height: 1.4;
          max-width: 160px;
          text-align: right;
        }

        .install-ios-instructions strong {
          color: #8c6239;
          font-weight: 700;
        }
      `}</style>
    </>
  );
};

export default InstallPrompt;
