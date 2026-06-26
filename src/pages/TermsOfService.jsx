import { useEffect } from 'react';
import Footer from '../components/Footer';

const TermsOfService = () => {
  useEffect(() => {
    document.title = "Terms of Service | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Terms of Service for Roseann Atelier. Read our user agreement, payment conditions, GST invoicing rules, and jurisdictional terms under Indian law.");
    }
  }, []);

  return (
    <div className="legal-policy-page animate-fade">
      <div className="legal-policy-container">
        <div className="legal-header">
          <div className="overline">LEGAL DECREE // ATELIER CHARTER</div>
          <h1 className="legal-title">Terms of Service</h1>
          <p className="legal-subtitle">Effective Date: June 26, 2026</p>
        </div>

        <section className="legal-content">
          <p className="intro-text">
            Welcome to Roseann Atelier. These Terms of Service ("Terms") constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("user", "you"), and Roseann Atelier Private Limited ("Roseann", "we", "us", or "our"), concerning your access to and use of our digital storefront, Client Archive portal, and physical customization workshop services.
          </p>

          <div className="legal-section">
            <h2>1. Legal Acceptance</h2>
            <p>
              By creating an identity profile or completing a purchase in our digital showcase, you acknowledge that you have read, understood, and agree to be bound by these Terms, our Privacy Policy, and our Returns Policy. If you do not agree, you are prohibited from using the platform.
            </p>
          </div>

          <div className="legal-section">
            <h2>2. User Representations & Registration</h2>
            <p>
              To access order histories and customization panels, you must create a secure identity profile. Under the Information Technology Act 2000:
            </p>
            <ul>
              <li>You agree to provide true, accurate, and complete registration information.</li>
              <li>You are solely responsible for maintaining the confidentiality of your credentials.</li>
              <li>If you are under 18 years of age, you must obtain parental/guardian guidance to purchase jewelry items.</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>3. GST & Tax Invoicing</h2>
            <p>
              In compliance with the <strong>Goods and Services Tax (GST) Act, 2017</strong> and Legal Metrology standards:
            </p>
            <ul>
              <li>All pricing displayed on collections and detail screens represents the Maximum Retail Price (MRP) and is fully **inclusive of all applicable taxes (GST at 18%)**.</li>
              <li>Your order summary and final invoice will list the split breakdown: Taxable Base Value, CGST (Central GST at 9%), and SGST (State GST at 9%) or IGST (Integrated GST at 18%).</li>
            </ul>
          </div>

          <div className="legal-section">
            <h2>4. Intellectual Property</h2>
            <p>
              All designs, CAD schematics, technical sketches, rendering files, text, layout themes, and micro-engraving marks on this website are protected under Indian copyright, patent, and trademark laws. Unauthorized reproduction or reverse-engineering of Roseann structural designs is strictly prohibited.
            </p>
          </div>

          <div className="legal-section">
            <h2>5. Governing Law & Jurisdiction</h2>
            <p>
              These Terms and your relationship with Roseann shall be governed by, and construed in accordance with, the laws of the Republic of India.
            </p>
            <p>
              Any disputes, legal claims, or arbitration arising from purchases or platform usage shall be subject to the exclusive jurisdiction of the competent courts in <strong>Mumbai, Maharashtra, India</strong>.
            </p>
          </div>

          <div className="legal-section Grievance-Box">
            <h3>Nodal Contact & Grievance Redressal</h3>
            <p>
              For grievances or technical compliance inquiries regarding our service terms:
            </p>
            <div className="officer-details">
              <strong>Mr. Arjun Mehta</strong><br/>
              Grievance Officer & Nodal Officer, Roseann Atelier<br/>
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

export default TermsOfService;
