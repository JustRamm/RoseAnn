import { useEffect } from 'react';
import Footer from '../components/Footer';

const ShippingPolicy = () => {
  useEffect(() => {
    document.title = "Shipping Policy | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Shipping and delivery policy for Roseann Atelier. Read about our domestic transit, London/UK delivery services, and international concierge rates.");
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
            Roseann Atelier ("Roseann", "we", "us", or "our") partners with specialized, fully-insured logistics carriers to transport our architectural fine jewelry commissions. Because each piece is custom-made or structurally calculated to order, shipping and handling processes adhere to strict safety protocols.
          </p>

          <div className="legal-section">
            <h2>1. Domestic Shipping (India)</h2>
            <p>
              We provide complimentary 100% fully-insured shipping to all major pin codes across India exclusively via <strong>Sequel Logistics</strong> (Sequel Global Secure Transit).
            </p>
            <ul>
              <li><strong>Delivery Timeline:</strong> Typically 3 to 5 business days after order dispatch from our workshop.</li>
              <li><strong>Armored Transit Security:</strong> Shipments are packed in sealed, tamper-evident armored vaults. All packages carry full replacement insurance until hand-signed and delivered.</li>
              <li><strong>Doorstep OTP & ID Verification:</strong> For client protection, Sequel delivery agents require a digital OTP and a government-issued photo ID (Aadhaar, PAN, or Passport) matching the registered buyer prior to handing over the shipment.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>2. UK & London Concierge Service</h2>
            <p>
              For our patrons in the United Kingdom, we coordinate safe transit from our partner vaults.
            </p>
            <ul>
              <li><strong>Delivery Timeline:</strong> 5 to 7 business days from dispatch.</li>
              <li><strong>Knightsbridge Atelier Pickup:</strong> You may opt for hand-delivery or personal collection at our private viewing rooms in Knightsbridge, London, by scheduling an appointment with your dedicated curator.</li>
              <li><strong>In-Transit Insurance:</strong> All packages carry 100% replacement value coverage until hand-signed and delivered.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>3. International Concierge Delivery</h2>
            <p>
              We deliver to selected global destinations under strict customs compliance.
            </p>
            <ul>
              <li><strong>Delivery Timeline:</strong> 7 to 10 business days for international destinations.</li>
              <li><strong>Customs & Duties:</strong> All international shipments are subject to local import taxes, customs duties, and brokerage fees. These are calculated at checkout or billed by the customs clearance broker. Patrons are responsible for local compliance.</li>
              <li><strong>Concierge Rates:</strong> Calculated dynamically during checkout based on destination, weight, and valuation class.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>4. Dispatch & Processing Timelines</h2>
            <p>
              Standard orders are processed and dispatched within 2 to 3 business days of structural approval. Bespoke orders, custom metal settings, or custom diamond setting commissions require 3 to 4 weeks of workshop time prior to dispatch. You will receive real-time tracking links via email/SMS once your shipment is active.
            </p>
          </div>

          <div className="legal-section Grievance-Box">
            <h3>Shipping Queries & Vault Inquiries</h3>
            <p>
              If you have any questions regarding secure transport, customized transit routes, or premium armored delivery, please contact our logistics team:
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
