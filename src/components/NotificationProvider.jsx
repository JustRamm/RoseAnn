/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const NotificationContext = createContext(null);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', title = 'Notification', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title, duration }]);
    
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const showConfirm = useCallback((message) => {
    return new Promise((resolve) => {
      setConfirmDialog({ message, resolve });
    });
  }, []);

  // Intercept native browser alert and confirm
  useEffect(() => {
    const originalAlert = window.alert;
    const originalConfirm = window.confirm;

    window.alert = (message) => {
      if (!message) return;
      
      const msgStr = String(message);
      const msgLower = msgStr.toLowerCase();
      let type = 'info';
      let title = 'Atelier Info';

      if (
        msgLower.includes('success') ||
        msgLower.includes('added') ||
        msgLower.includes('curated') ||
        msgLower.includes('updated') ||
        msgLower.includes('published') ||
        msgLower.includes('sent') ||
        msgLower.includes('completed') ||
        msgLower.includes('registered') ||
        msgLower.includes('secured')
      ) {
        type = 'success';
        title = 'Atelier Success';
      } else if (
        msgLower.includes('failed') ||
        msgLower.includes('error') ||
        msgLower.includes('could not') ||
        msgLower.includes('cannot') ||
        msgLower.includes('invalid') ||
        msgLower.includes('incorrect') ||
        msgLower.includes('must be') ||
        msgLower.includes('maximum') ||
        msgLower.includes('delete') ||
        msgLower.includes('remove')
      ) {
        type = 'error';
        title = 'Atelier Error';
      } else if (
        msgLower.includes('warning') ||
        msgLower.includes('attention') ||
        msgLower.includes('confirm') ||
        msgLower.includes('irreversible')
      ) {
        type = 'warning';
        title = 'Atelier Attention';
      }

      addToast(msgStr, type, title);
    };

    window.confirm = (message) => {
      if (!message) return Promise.resolve(false);
      return showConfirm(String(message));
    };

    return () => {
      window.alert = originalAlert;
      window.confirm = originalConfirm;
    };
  }, [addToast, showConfirm]);

  const handleConfirmResponse = (choice) => {
    if (confirmDialog) {
      confirmDialog.resolve(choice);
      setConfirmDialog(null);
    }
  };

  return (
    <NotificationContext.Provider value={{ addToast, removeToast, showConfirm }}>
      {children}

      {/* Elegant Toast List Container */}
      <div className="atelier-toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`atelier-toast toast-${toast.type} animate-slide-in`}>
            <div className="toast-icon-wrapper">
              {toast.type === 'success' && <i className="ph ph-check-circle toast-icon"></i>}
              {toast.type === 'error' && <i className="ph ph-warning-octagon toast-icon"></i>}
              {toast.type === 'warning' && <i className="ph ph-warning toast-icon"></i>}
              {toast.type === 'info' && <i className="ph ph-info toast-icon"></i>}
            </div>
            <div className="toast-content">
              <span className="toast-title">{toast.title}</span>
              <p className="toast-message">{toast.message}</p>
            </div>
            <button className="toast-close-btn" onClick={() => removeToast(toast.id)}>
              <i className="ph ph-x"></i>
            </button>
            <div 
              className="toast-progress" 
              style={{ animationDuration: `${toast.duration}ms` }}
            />
          </div>
        ))}
      </div>

      {/* Luxury Confirmation Modal */}
      {confirmDialog && (
        <div className="atelier-confirm-overlay animate-fade-in-quick">
          <div className="atelier-confirm-modal animate-scale-up-quick">
            <div className="confirm-header">
              <div className="confirm-icon-wrapper">
                <i className="ph ph-shield-warning confirm-header-icon"></i>
              </div>
              <h3 className="confirm-title">ATELIER CONFIRMATION</h3>
            </div>
            <div className="confirm-body">
              <p className="confirm-message">{confirmDialog.message}</p>
            </div>
            <div className="confirm-actions">
              <button 
                className="confirm-btn cancel-btn" 
                onClick={() => handleConfirmResponse(false)}
              >
                CANCEL
              </button>
              <button 
                className="confirm-btn proceed-btn" 
                onClick={() => handleConfirmResponse(true)}
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style>{`
        /* Toast Container */
        .atelier-toast-container {
          position: fixed;
          top: 1.5rem;
          right: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          z-index: 100000;
          max-width: 380px;
          width: calc(100vw - 3rem);
          pointer-events: none;
        }

        /* Toast Card */
        .atelier-toast {
          pointer-events: auto;
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
          background: rgba(26, 26, 26, 0.95);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(140, 98, 57, 0.25);
          border-radius: 3px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.19, 1, 0.22, 1);
        }

        .atelier-toast.toast-success {
          border-left: 3px solid #8c6239;
        }

        .atelier-toast.toast-error {
          border-left: 3px solid #b83b3b;
        }

        .atelier-toast.toast-warning {
          border-left: 3px solid #d4933a;
        }

        .atelier-toast.toast-info {
          border-left: 3px solid #a08466;
        }

        /* Icon wrapper */
        .toast-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.35rem;
          flex-shrink: 0;
          margin-top: 0.15rem;
        }

        .toast-success .toast-icon { color: #c5a880; }
        .toast-error .toast-icon { color: #f28b8b; }
        .toast-warning .toast-icon { color: #f5c480; }
        .toast-info .toast-icon { color: #dfcfbc; }

        /* Toast Content */
        .toast-content {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          flex: 1;
        }

        .toast-title {
          font-family: var(--font-serif);
          font-size: 0.85rem;
          color: #c5a880;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          font-weight: 500;
        }

        .toast-message {
          font-family: var(--font-sans);
          font-size: 0.75rem;
          color: #f6f5f2;
          line-height: 1.5;
          letter-spacing: 0.02em;
          word-break: break-word;
        }

        /* Close Button */
        .toast-close-btn {
          background: none;
          border: none;
          color: rgba(246, 245, 242, 0.5);
          font-size: 1rem;
          cursor: pointer;
          padding: 0.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease;
        }

        .toast-close-btn:hover {
          color: #f6f5f2;
        }

        /* Progress Bar */
        .toast-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 2px;
          background: rgba(197, 168, 128, 0.4);
          width: 100%;
          animation: shrinkProgress linear forwards;
          transform-origin: left;
        }

        .toast-error .toast-progress {
          background: rgba(242, 139, 139, 0.4);
        }

        @keyframes shrinkProgress {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }

        /* Confirm Dialog Overlay */
        .atelier-confirm-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(10, 10, 10, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100010;
          padding: 1.5rem;
        }

        /* Dialog Box */
        .atelier-confirm-modal {
          background: #ffffff;
          border: 1px solid rgba(140, 98, 57, 0.3);
          border-radius: 4px;
          max-width: 460px;
          width: 100%;
          padding: 2.25rem 2rem;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .confirm-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          text-align: center;
        }

        .confirm-icon-wrapper {
          font-size: 2.2rem;
          color: #8c6239;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .confirm-title {
          font-family: var(--font-serif);
          font-size: 1.05rem;
          letter-spacing: 0.15em;
          color: var(--text-dark);
          font-weight: 500;
        }

        .confirm-body {
          text-align: center;
        }

        .confirm-message {
          font-family: var(--font-sans);
          font-size: 0.82rem;
          color: var(--text-light);
          line-height: 1.6;
          letter-spacing: 0.02em;
        }

        /* Action Buttons */
        .confirm-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 0.5rem;
        }

        .confirm-btn {
          flex: 1;
          padding: 0.85rem 1.5rem;
          font-size: 0.78rem;
          letter-spacing: 0.12em;
          font-weight: 600;
          text-transform: uppercase;
          transition: all 0.3s ease;
          border-radius: 2px;
          text-align: center;
        }

        .cancel-btn {
          border: 1px solid rgba(0, 0, 0, 0.15);
          background: transparent;
          color: var(--text-dark);
        }

        .cancel-btn:hover {
          border-color: var(--text-dark);
          background: rgba(0, 0, 0, 0.02);
        }

        .proceed-btn {
          background-color: var(--accent-color);
          border: 1px solid var(--accent-color);
          color: white;
        }

        .proceed-btn:hover {
          background-color: var(--accent-hover);
          border-color: var(--accent-hover);
        }

        /* Animations */
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(120%) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        .animate-slide-in {
          animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes fadeInQuick {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .animate-fade-in-quick {
          animation: fadeInQuick 0.25s ease-out forwards;
        }

        @keyframes scaleUpQuick {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .animate-scale-up-quick {
          animation: scaleUpQuick 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        /* Mobile adaptation */
        @media (max-width: 480px) {
          .atelier-toast-container {
            top: 1rem;
            right: 1rem;
            left: 1rem;
            width: auto;
          }
          
          .atelier-confirm-modal {
            padding: 1.75rem 1.25rem;
          }
          
          .confirm-actions {
            flex-direction: column-reverse;
            gap: 0.5rem;
          }
          
          .confirm-btn {
            width: 100%;
          }
        }
      `}</style>
    </NotificationContext.Provider>
  );
};
