import { useEffect } from 'react';
import Footer from '../components/Footer';

const PrivacyPolicy = () => {
  useEffect(() => {
    document.title = "Privacy Policy | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Privacy Policy for Roseann Atelier. Read how we protect and process client personal data under India's DPDP Act, 2023.");
    }
  }, []);

  return (
    <div className="legal-policy-page animate-fade">
      <div className="legal-policy-container">
        <div className="legal-header">
          <div className="overline">LEGAL DECREE // DPDP COMPLIANCE</div>
          <h1 className="legal-title">Privacy Policy</h1>
          <p className="legal-subtitle">Effective Date: August 11, 2023 (Updated: June 26, 2026)</p>
        </div>

        <section className="legal-content">
          <p className="intro-text">
            Roseann Atelier Private Limited ("Roseann", "we", "us", or "our") operates the e-commerce design showcase and customer portal. We are committed to protecting the personal data of our esteemed clients. This Privacy Policy details how we process and protect personal data under the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong> of India and other applicable data protection laws.
          </p>

          <div className="legal-section">
            <h2>1. Consent & Information Collection</h2>
            <p>
              Under the DPDP Act 2023, we collect personal data only with your explicit, unambiguous, and withdrawable consent. We collect information when you register an identity, request a bespoke inquiry, or make purchases:
            </p>
            <ul>
              <li><strong>Identity Details:</strong> Full Name, email address, password hash, and contact numbers.</li>
              <li><strong>Transactional Details:</strong> Shipping address, billing details, purchase history, and GIA blueprint certifications.</li>
              <li><strong>Customization Details:</strong> CAD dimensions, sizing specifications, metal/gem preferences, and design sketches.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>2. Purpose of Processing</h2>
            <p>
              Your personal data is collected and processed solely for the following specified, lawful purposes:
            </p>
            <ul>
              <li>To initialize and secure your Client Archive portal.</li>
              <li>To execute purchases, process workshop orders, and schedule concierge deliveries.</li>
              <li>To process bespoke inquiries, design modifications, and structural recalculations.</li>
              <li>To fulfill statutory tax obligations (GST invoice filings) and Legal Metrology requirements.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>3. Rights of the Data Principal</h2>
            <p>
              Under the DPDP Act 2023, you are the "Data Principal" and have the following enforceable rights:
            </p>
            <ul>
              <li><strong>Right to Access:</strong> Request details of what personal data we hold and process.</li>
              <li><strong>Right to Correction & Erasure:</strong> Rectify inaccuracies or request permanent deletion of your profile data.</li>
              <li><strong>Right to Withdraw Consent:</strong> You may withdraw your consent for future processing at any time.</li>
              <li><strong>Right to Grievance Redressal:</strong> Direct compliance questions or issues to our Grievance Officer.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>4. Security Safeguards</h2>
            <p>
              We implement industry-standard encryption protocols (SSL/TLS), secure database infrastructure (Supabase), and restricted database permissions to shield your digital blueprints, addresses, and order histories from unauthorized access or breach.
            </p>
          </div>

          <div className="legal-section Grievance-Box">
            <h3>5. Data Protection & Grievance Officer</h3>
            <p>
              If you wish to exercise your rights, file a complaint, or inquire about our data practices, please contact our designated Grievance Officer (pursuant to IT Rules, 2011 and the DPDP Act):
            </p>
            <div className="officer-details">
              <strong>Mr. Arjun Mehta</strong><br/>
              Grievance Officer & Data Protection Lead<br/>
              <strong>Email:</strong> grievance.officer@roseann.com<br/>
              <strong>Address:</strong> Roseann Atelier Private Limited, 5th Floor, Maker Chambers VI, Nariman Point, Mumbai - 400021, Maharashtra, India.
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

export default PrivacyPolicy;
