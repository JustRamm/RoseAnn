import { useEffect } from 'react';
import Footer from '../components/Footer';

const ReturnsPolicy = () => {
  useEffect(() => {
    document.title = "Returns & Refunds Policy | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Returns and refunds policy for Roseann Atelier. Read about our 14-day return framework under Indian e-commerce consumer protection laws.");
    }
  }, []);

  return (
    <div className="legal-policy-page animate-fade">
      <div className="legal-policy-container">
        <div className="legal-header">
          <div className="overline">LEGAL DECREE // CONSUMER PROTECTION</div>
          <h1 className="legal-title">Returns Policy</h1>
          <p className="legal-subtitle">Effective Date: June 26, 2026</p>
        </div>

        <section className="legal-content">
          <p className="intro-text">
            Roseann Atelier Private Limited ("Roseann", "we", "us", or "our") values customer satisfaction and precision engineering. This Returns & Refunds Policy complies with the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong> framed under the Consumer Protection Act, 2019 of India.
          </p>

          <div className="legal-section">
            <h2>1. 14-Day Return Window</h2>
            <p>
              In compliance with consumer protection guidelines, we offer a <strong>14-day return and refund window</strong> for eligible items. You may request a return or structural replacement within fourteen (14) calendar days from the date of order delivery.
            </p>
          </div>

          <div className="legal-section">
            <h2>2. Eligibility Criteria</h2>
            <p>
              To protect the value and high-carat materials of our architectural jewelry, returns are subject to the following strict conditions:
            </p>
            <ul>
              <li>The piece must be completely unworn, undamaged, and in its original, pristine physical condition.</li>
              <li>The security seal and GIA diamond certification tag must remain intact and untampered.</li>
              <li>All original packaging (including the technical drawing case and structural certificate) must be returned in full.</li>
              <li>Customized bespoke commissions that contain custom-engraved signatures or non-standard dimensions cannot be returned unless they contain manufacturing defects.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>3. Return Procedure</h2>
            <p>
              To initiate a return or replacement, please contact our concierge team at <strong>concierge@roseann.com</strong>.
            </p>
            <ul>
              <li>Our team will verify the purchase and GIA registration details.</li>
              <li>A secured, insured pick-up will be scheduled by our logistics partner. Do not return packages via unapproved shipping channels.</li>
              <li>Upon receipt at our workshop, our master metallurgists will audit the piece (micro-engraving signature and stone composition verification).</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>4. Refund Processing</h2>
            <p>
              Once the workshop verification is complete (typically 3-5 business days), we will approve the refund:
            </p>
            <ul>
              <li>Refunds are processed back to the original payment source.</li>
              <li>Under Indian banking regulations, refunds may take 5 to 7 business days to reflect in your account.</li>
              <li>Taxes paid (GST) will be fully refunded and reported in our tax filings.</li>
            </ul>
          </div>

          <div className="legal-section Grievance-Box">
            <h3>Customer Grievance Officer</h3>
            <p>
              Under Section 5(6) of the Consumer Protection (E-Commerce) Rules 2020, we have designated a Grievance Officer for consumer support:
            </p>
            <div className="officer-details">
              <strong>Mr. Arjun Mehta</strong><br/>
              Nodal Officer & Grievance Manager, Roseann Atelier<br/>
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

export default ReturnsPolicy;
