import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';
import { playSuccessSound, playCancelSound } from '../utils/audio';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = "Contact Us | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Get in touch with Roseann Atelier. Submit an inquiry to our digital concierge and curatorial offices for customized architectural jewelry.");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase
        .from('contact_messages')
        .insert([
          { name, email, subject, message, status: 'unread' }
        ])
        .select()
        .single();

      if (error) throw error;

      // Trigger contact confirmation email
      try {
        await supabase.functions.invoke('send-order-email', {
          body: { type: 'contact', messageId: data.id }
        });
      } catch (emailErr) {
        console.error('Failed to trigger contact receipt email:', emailErr.message);
      }

      playSuccessSound();
      setSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error('Error submitting contact query:', err.message);
      playCancelSound();
      setErrorMsg('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page animate-fade">
      <div className="contact-container">
        <div className="contact-header">
          <div className="overline">COMMUNICATION DIRECTIVE // CLIENT SERVICES</div>
          <h1 className="contact-title">Contact Us</h1>
          <p className="contact-subtitle">Connect with our curatorial and technical offices</p>
        </div>

        <div className="contact-grid">
          {/* Digital Concierge Information */}
          <div className="contact-info">
            <h2 className="section-title">Digital Concierge</h2>
            
            <div className="atelier-card" style={{ borderLeft: '2px solid #25D366' }}>
              <h3>Direct WhatsApp Concierge</h3>
              <p className="address">
                Connect directly with our founder for bespoke orders, private jewelry consultations, valuation inquiries, and personalized design guidance.
              </p>
              <p className="contact-detail" style={{ marginBottom: '1rem' }}>
                <strong>Founder Hotline / WhatsApp:</strong> +91 99473 37800
              </p>
              <a 
                href="https://wa.me/919947337800?text=Hello%20Roseann%20Atelier%2C%20I%20would%20like%20to%20inquire%20about%20your%20fine%20jewelry%20creations." 
                target="_blank" 
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  background: '#25D366',
                  color: '#ffffff',
                  padding: '0.75rem 1.4rem',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  letterSpacing: '0.1em',
                  textDecoration: 'none',
                  borderRadius: '2px',
                  textTransform: 'uppercase',
                  transition: 'opacity 0.2s'
                }}
              >
                <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.2rem' }}></i>
                CHAT ON WHATSAPP
              </a>
            </div>

            <div className="atelier-card">
              <h3>Client Support Office</h3>
              <p className="address">
                Our workshop operates exclusively as an online digital atelier, delivering custom, architecturally precise fine jewelry worldwide.
              </p>
              <p className="contact-detail">
                <strong>General Support:</strong> roseanndiamond41@gmail.com<br />
                <strong>Concierge Inquiries:</strong> roseanndiamond41@gmail.com
              </p>
            </div>

            <div className="atelier-card hours">
              <h3>Operating Hours</h3>
              <p className="details">
                Monday to Saturday: 11:00 AM – 7:30 PM (IST)<br />
                Our curatorial and structural design coordinates are monitored actively during these hours.
              </p>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="contact-form-wrapper">
            <h2 className="section-title">Support & Inquiry Registry</h2>
            <p className="form-description">
              Submit your inquiry regarding structural modifications, custom layouts, or delivery tracking. A coordinator will respond within 24 hours.
            </p>

            {success ? (
              <div className="success-box">
                <i className="ph-check-circle success-icon"></i>
                <h3>Inquiry Registered</h3>
                <p>Your message has been filed in our support systems. Our team will contact you shortly.</p>
                <button onClick={() => setSuccess(false)} className="btn-secondary">
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                {errorMsg && <div className="error-box">{errorMsg}</div>}

                <div className="form-group">
                  <label htmlFor="contact-name">Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="e.g. Bespoke Status, GST Billing, Design Specifications"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message">Message Details</label>
                  <textarea
                    id="contact-message"
                    rows="5"
                    placeholder="Detail your request..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  ></textarea>
                </div>

                <button type="submit" disabled={loading} className="btn-primary font-serif">
                  {loading ? 'Submitting Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <Footer />

      <style>{`
        .contact-page {
          background-color: #ffffff;
          padding-top: 2rem;
          color: #1a1a1a;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .contact-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1.5rem 6rem;
          width: 100%;
        }

        .contact-header {
          border-bottom: 1px solid rgba(140, 98, 57, 0.1);
          padding-bottom: 2rem;
          margin-bottom: 3rem;
          text-align: center;
        }

        .contact-title {
          font-family: var(--font-serif);
          font-size: 3.5rem;
          font-weight: 400;
          margin-top: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .contact-subtitle {
          font-size: 0.75rem;
          color: #8c6239;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-weight: 600;
        }

        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
        }

        .section-title {
          font-family: var(--font-serif);
          font-size: 1.75rem;
          font-weight: 400;
          color: #1a1a1a;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.1);
          padding-bottom: 0.5rem;
        }

        .atelier-card {
          margin-bottom: 2.5rem;
          padding-left: 1rem;
          border-left: 2px solid var(--accent-color, #8c6239);
        }

        .atelier-card h3 {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 400;
          margin-bottom: 0.5rem;
          color: #1a1a1a;
        }

        .atelier-card .address {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #555;
          margin-bottom: 0.5rem;
        }

        .atelier-card .contact-detail {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.5;
        }

        .atelier-card.hours {
          border-left-color: #333;
        }

        .atelier-card.hours .details {
          font-size: 0.85rem;
          color: #555;
          line-height: 1.6;
        }

        .contact-form-wrapper {
          background-color: #faf9f6;
          border: 1px solid rgba(140, 98, 57, 0.15);
          padding: 2.5rem;
          border-radius: 2px;
        }

        .form-description {
          font-size: 0.9rem;
          color: #666;
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #333;
        }

        .form-group input,
        .form-group textarea {
          border: 1px solid rgba(140, 98, 57, 0.25);
          background-color: #ffffff;
          padding: 0.8rem 1rem;
          font-size: 0.9rem;
          color: #1a1a1a;
          border-radius: 0;
          transition: border-color 0.2s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #8c6239;
        }

        .btn-primary {
          background-color: #1a1a1a;
          color: #ffffff;
          border: none;
          padding: 1rem;
          font-size: 1rem;
          cursor: pointer;
          transition: background-color 0.2s ease;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-top: 1rem;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #8c6239;
        }

        .btn-primary:disabled {
          background-color: #cccccc;
          cursor: not-allowed;
        }

        .success-box {
          text-align: center;
          padding: 3rem 1.5rem;
          background: #ffffff;
          border: 1px solid rgba(140, 98, 57, 0.15);
        }

        .success-icon {
          font-size: 3rem;
          color: #2e7d32;
          margin-bottom: 1rem;
        }

        .success-box h3 {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .success-box p {
          font-size: 0.9rem;
          color: #666;
          margin-bottom: 1.5rem;
        }

        .btn-secondary {
          border: 1px solid #1a1a1a;
          background: transparent;
          color: #1a1a1a;
          padding: 0.8rem 1.5rem;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-secondary:hover {
          background: #1a1a1a;
          color: #ffffff;
        }

        .error-box {
          background-color: #ffebee;
          color: #c62828;
          padding: 1rem;
          font-size: 0.85rem;
          border-left: 3px solid #c62828;
        }

        @media (max-width: 992px) {
          .contact-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
        }

        @media (max-width: 768px) {
          .contact-title {
            font-size: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Contact;
