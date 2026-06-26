import { useState, useEffect } from 'react';
import Footer from '../components/Footer';
import { supabase } from '../supabaseClient';

const PrivacyPolicy = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState('Access'); // 'Access', 'Correction', 'Erasure'
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDataRequestSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !requestType) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const { error } = await supabase
        .from('gdpr_requests')
        .insert([
          { name, email, request_type: requestType, message, status: 'pending' }
        ]);

      if (error) throw error;
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      console.error('Error submitting GDPR data request:', err.message);
      setErrorMsg('Failed to submit data request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

          <div className="legal-section dpdp-form-section">
            <h2>6. Digital Personal Data Protection (DPDP) Registry</h2>
            <p>
              In accordance with Section 6 of the DPDP Act 2023, you may submit a formal request to access, correct, or erase your personal data held within our archive registries.
            </p>

            {success ? (
              <div className="dpdp-success-box">
                <i className="ph-check-circle dpdp-success-icon"></i>
                <h4>Request Filed Successfully</h4>
                <p>Your compliance request has been registered. Our Data Protection Officer will review and respond within 30 days.</p>
                <button onClick={() => setSuccess(false)} className="btn-dpdp-reset">
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleDataRequestSubmit} className="dpdp-request-form">
                {errorMsg && <div className="dpdp-error-box">{errorMsg}</div>}

                <div className="dpdp-form-row">
                  <div className="dpdp-form-group">
                    <label htmlFor="dpdp-name">Full Name *</label>
                    <input
                      id="dpdp-name"
                      type="text"
                      placeholder="As registered in your client profile"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="dpdp-form-group">
                    <label htmlFor="dpdp-email">Email Address *</label>
                    <input
                      id="dpdp-email"
                      type="email"
                      placeholder="e.g. client@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="dpdp-form-group">
                  <label htmlFor="dpdp-type">Action Requested *</label>
                  <select
                    id="dpdp-type"
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value)}
                    required
                  >
                    <option value="Access">Right to Access (Request Personal Data Summary)</option>
                    <option value="Correction">Right to Correction (Update details or GIA logs)</option>
                    <option value="Erasure">Right to Erasure (Permanently delete my account & profile)</option>
                  </select>
                </div>

                <div className="dpdp-form-group">
                  <label htmlFor="dpdp-msg">Additional Narrative & Context</label>
                  <textarea
                    id="dpdp-msg"
                    rows="3"
                    placeholder="Provide details about the data fields or corrections requested..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  ></textarea>
                </div>

                <button type="submit" disabled={loading} className="btn-dpdp-submit">
                  {loading ? 'Submitting Request...' : 'File DPDP Request'}
                </button>
              </form>
            )}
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

        .dpdp-form-section {
          background-color: #faf9f6;
          border: 1px solid rgba(140, 98, 57, 0.15);
          padding: 2rem;
          margin-top: 3rem;
          border-radius: 2px;
        }

        .dpdp-form-section h2 {
          border-left: 2px solid #1a1a1a !important;
        }

        .dpdp-request-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          margin-top: 1.5rem;
        }

        .dpdp-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .dpdp-form-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .dpdp-form-group label {
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #444;
        }

        .dpdp-form-group input,
        .dpdp-form-group select,
        .dpdp-form-group textarea {
          border: 1px solid rgba(140, 98, 57, 0.25);
          background-color: #ffffff;
          padding: 0.7rem 0.9rem;
          font-size: 0.85rem;
          color: #1a1a1a;
          border-radius: 0;
          font-family: var(--font-sans);
        }

        .dpdp-form-group input:focus,
        .dpdp-form-group select:focus,
        .dpdp-form-group textarea:focus {
          outline: none;
          border-color: #8c6239;
        }

        .btn-dpdp-submit {
          background-color: #1a1a1a;
          color: #ffffff;
          border: none;
          padding: 0.9rem;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-family: var(--font-serif);
          margin-top: 0.5rem;
        }

        .btn-dpdp-submit:hover:not(:disabled) {
          background-color: #8c6239;
        }

        .btn-dpdp-submit:disabled {
          background-color: #cccccc;
          cursor: not-allowed;
        }

        .dpdp-success-box {
          text-align: center;
          padding: 2rem 1.5rem;
          background: #ffffff;
          border: 1px solid rgba(140, 98, 57, 0.15);
        }

        .dpdp-success-icon {
          font-size: 2.5rem;
          color: #2e7d32;
          margin-bottom: 0.8rem;
        }

        .dpdp-success-box h4 {
          font-family: var(--font-serif);
          font-size: 1.3rem;
          margin-bottom: 0.5rem;
        }

        .dpdp-success-box p {
          font-size: 0.85rem;
          color: #555;
          margin-bottom: 1.25rem;
        }

        .btn-dpdp-reset {
          border: 1px solid #1a1a1a;
          background: transparent;
          color: #1a1a1a;
          padding: 0.7rem 1.3rem;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-dpdp-reset:hover {
          background: #1a1a1a;
          color: #ffffff;
        }

        .dpdp-error-box {
          background-color: #ffebee;
          color: #c62828;
          padding: 0.8rem 1rem;
          font-size: 0.8rem;
          border-left: 3px solid #c62828;
        }

        @media (max-width: 768px) {
          .legal-title {
            font-size: 2.5rem;
          }
          .dpdp-form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default PrivacyPolicy;
