import { useEffect } from 'react';
import Footer from '../components/Footer';

const ShippingPolicy = () => {
  useEffect(() => {
    document.title = "Shipping Policy | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Shipping and delivery policy for Roseann Atelier. Read about our domestic transit across India exclusively via Sequel Logistics Armored Vaults.");
    }
  }, []);

  return (
    <div className="legal-policy-page animate-fade">
      <div className="legal-policy-container">
        <div className="legal-header">
          <div className="overline">LEGAL DECREE // DISPATCH & SECURE TRANSIT</div>
          <h1 className="legal-title">Shipping Policy</h1>
          <p className="legal-subtitle">Effective Date: June 26, 2026</p>
        </div>

        <section className="legal-content">
          <p className="intro-text">
            Roseann Atelier ("Roseann", "we", "us", or "our") partners exclusively with <strong>Sequel Logistics</strong> (Sequel Global Secure Transit) to transport our architectural fine jewelry commissions. Because each piece contains high-value gold, platinum, and gemstone allocations, all shipments adhere strictly to armored vault transit protocols.
          </p>

          <div className="legal-section">
            <h2>1. Domestic Shipping Scope (India Only)</h2>
            <p>
              Deliveries are currently fulfilled <strong>exclusively within India</strong> to all valid major pin codes. We do not offer international shipping or overseas concierge delivery at this time.
            </p>
            <ul>
              <li><strong>Armored Transit Partner:</strong> 100% of shipments are dispatched in sealed, tamper-evident armored vaults managed by Sequel Logistics.</li>
              <li><strong>Delivery Timeline:</strong> Typically 3 to 5 business days after order dispatch from our workshop.</li>
              <li><strong>Full Replacement Insurance:</strong> Every package carries 100% full replacement transit insurance until hand-signed and delivered.</li>
              <li><strong>Doorstep OTP & Photo ID Verification:</strong> For client security, Sequel delivery agents require a digital OTP and a government-issued photo ID (Aadhaar, PAN, or Passport) matching the registered buyer prior to handing over the shipment.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>2. Dispatch & Workshop Processing Timelines</h2>
            <p>
              Standard orders are processed and dispatched within 2 to 3 business days of structural approval. Bespoke orders, custom metal settings, or custom diamond setting commissions require 3 to 4 weeks of workshop time prior to dispatch. You will receive real-time Sequel tracking dockets via email/SMS once your shipment is active.
            </p>
          </div>

          <div className="legal-section Grievance-Box">
            <h3>Shipping Queries & Vault Inquiries</h3>
            <p>
              If you have any questions regarding secure transport, Sequel docket tracking, or delivery verification, please contact our logistics concierge:
            </p>
            <div className="officer-details">
              <strong>Roseann Concierge Logistics</strong><br/>
              <strong>Email:</strong> roseanndiamond41@gmail.com<br/>
              <strong>Support Hotline:</strong> +91 99473 37800
            </div>
          </div>
        </section>
      </div>

      <Footer />

      <style>{`
        .legal-policy-page {
          background-color: #ffffff;
          padding-top: 2rem;
          color: #1a1a1a;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .legal-policy-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem 1.5rem 6rem;
        }

        .legal-header {
          border-bottom: 1px solid rgba(140, 98, 57, 0.1);
          padding-bottom: 2rem;
          margin-bottom: 3rem;
          text-align: center;
        }

        .legal-title {
          font-family: var(--font-serif);
          font-size: 3.5rem;
          font-weight: 400;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .legal-subtitle {
          font-size: 0.75rem;
          color: #8c6239;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-weight: 600;
        }

        .legal-content {
          font-family: var(--font-sans);
          line-height: 1.8;
          color: #333;
        }

        .intro-text {
          font-size: 1rem;
          color: #555;
          margin-bottom: 2.5rem;
        }

        .legal-section {
          margin-bottom: 2.5rem;
        }

        .legal-section h2 {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1rem;
          border-left: 2px solid var(--accent-color);
          padding-left: 0.8rem;
          letter-spacing: 0.02em;
        }

        .legal-section p {
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }

        .legal-section ul {
          margin-left: 1.5rem;
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }

        .legal-section li {
          margin-bottom: 0.5rem;
        }

        .Grievance-Box {
          background-color: #faf9f6;
          border: 1px solid rgba(140, 98, 57, 0.15);
          padding: 1.5rem;
          margin-top: 4rem;
          border-radius: 2px;
        }

        .Grievance-Box h3 {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 400;
          color: #8c6239;
          margin-bottom: 1rem;
        }

        .officer-details {
          background: #ffffff;
          border: 1px solid rgba(0, 0, 0, 0.04);
          padding: 1.2rem;
          margin-top: 1rem;
          font-size: 0.85rem;
          line-height: 1.6;
          color: #555;
        }

        @media (max-width: 768px) {
          .legal-title {
            font-size: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ShippingPolicy;
