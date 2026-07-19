import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Footer from '../components/Footer';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || 'N/A';
  const paymentId = searchParams.get('paymentId') || 'N/A';

  useEffect(() => {
    document.title = "Order Secured | Roseann Atelier";
  }, []);

  return (
    <div className="success-page animate-fade">
      <main className="success-container">
        <div className="success-card">
          <div className="success-badge">
            <i className="ph ph-seal-check animate-pulse"></i>
          </div>
          
          <div className="overline">COMMISSION TRANSACTION REGISTERED</div>
          <h1 className="success-title">Order Secured</h1>
          
          <p className="success-message">
            Your jewelry commission has been successfully compiled and transmitted to the atelier. 
            The workshop master craftsmen have been notified of your configurations.
          </p>

          <div className="success-details">
            <div className="detail-row">
              <span className="label">ORDER BLUEPRINT ID</span>
              <span className="value font-mono">{orderId.toUpperCase()}</span>
            </div>
            <div className="detail-row">
              <span className="label">RAZORPAY PAYMENT ID</span>
              <span className="value font-mono">{paymentId}</span>
            </div>
            <div className="detail-row">
              <span className="label">COMMISSION STATUS</span>
              <span className="value status-badge">PLACED</span>
            </div>
          </div>

          <div className="vault-notice">
            <i className="ph ph-shield-check"></i>
            <div>
              <strong>Secure Transit Vault</strong>
              <p>A detailed invoice, blueprint receipt, and tracking information have been dispatched to your email address via Resend.</p>
            </div>
          </div>

          <div className="success-actions">
            <Link to="/profile" className="btn-archive">
              VIEW CLIENT ARCHIVE
            </Link>
            <Link to="/collections" className="btn-continue">
              CONTINUE EXPLORING
            </Link>
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        .success-page {
          min-height: 100vh;
          background-color: #fcfcfc;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding-top: 5rem;
        }

        .success-container {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem 1.5rem;
        }

        .success-card {
          background: #ffffff;
          border: 1px solid rgba(0,0,0,0.06);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.02);
          max-width: 580px;
          width: 100%;
          padding: 3rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .success-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 70px;
          height: 70px;
          background: rgba(140, 98, 57, 0.05);
          border-radius: 50%;
          margin-bottom: 2rem;
        }

        .success-badge i {
          font-size: 2.2rem;
          color: #8c6239;
        }

        .overline {
          font-size: 0.65rem;
          font-weight: 700;
          color: #8c6239;
          letter-spacing: 0.15em;
          margin-bottom: 0.75rem;
        }

        .success-title {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1.25rem;
          letter-spacing: 0.02em;
        }

        .success-message {
          font-size: 0.9rem;
          color: #666;
          line-height: 1.7;
          margin-bottom: 2.5rem;
          max-width: 440px;
        }

        .success-details {
          width: 100%;
          background: #faf9f6;
          border: 1px solid rgba(0,0,0,0.03);
          padding: 1.5rem 2rem;
          margin-bottom: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          border-bottom: 1px solid rgba(0,0,0,0.04);
          padding-bottom: 0.75rem;
        }

        .detail-row:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .detail-row .label {
          font-weight: 700;
          color: #888;
          font-size: 0.65rem;
          letter-spacing: 0.05em;
        }

        .detail-row .value {
          color: #1a1a1a;
          font-weight: 600;
          word-break: break-all;
          margin-left: 1rem;
          text-align: right;
        }

        .font-mono {
          font-family: monospace;
          letter-spacing: 0.05em;
        }

        .status-badge {
          background: #8c6239;
          color: #fff;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 0.25rem 0.75rem;
        }

        .vault-notice {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
          text-align: left;
          background: rgba(140, 98, 57, 0.02);
          border: 1px dashed rgba(140, 98, 57, 0.15);
          padding: 1.25rem 1.5rem;
          margin-bottom: 2.5rem;
          width: 100%;
        }

        .vault-notice i {
          font-size: 1.3rem;
          color: #8c6239;
          margin-top: 0.15rem;
        }

        .vault-notice strong {
          display: block;
          font-size: 0.75rem;
          color: #8c6239;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 0.25rem;
        }

        .vault-notice p {
          margin: 0;
          font-size: 0.75rem;
          color: #666;
          line-height: 1.5;
        }

        .success-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          width: 100%;
        }

        .btn-archive {
          display: block;
          width: 100%;
          padding: 1.2rem;
          background: #1a1a1a;
          color: #ffffff;
          border: none;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-decoration: none;
          transition: background 0.3s ease;
        }

        .btn-archive:hover {
          background: #333333;
        }

        .btn-continue {
          display: block;
          width: 100%;
          padding: 1.2rem;
          background: transparent;
          color: #1a1a1a;
          border: 1px solid rgba(0,0,0,0.15);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .btn-continue:hover {
          background: #fafafa;
          border-color: #1a1a1a;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }

        .animate-pulse {
          animation: pulse 2s infinite ease-in-out;
        }

        @media (max-width: 480px) {
          .success-container {
            padding: 1.5rem 1rem;
          }
          .success-card {
            padding: 2rem 1.5rem;
          }
          .success-title {
            font-size: 1.8rem;
          }
          .success-message {
            margin-bottom: 1.5rem;
          }
          .success-details {
            padding: 1rem;
          }
          .detail-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }
          .detail-row .value {
            margin-left: 0;
            text-align: left;
            width: 100%;
          }
          .vault-notice {
            flex-direction: column;
            gap: 0.5rem;
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderSuccess;
