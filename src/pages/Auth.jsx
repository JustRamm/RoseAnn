import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { playSuccessSound, playCancelSound } from '../utils/audio';

const Auth = ({ onLogin }) => {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [showImage, setShowImage] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();
  const [consentChecked, setConsentChecked] = useState(false);

  // SEO: authentication portal — noindex
  useEffect(() => {
    document.title = 'Sign In | Roseann Atelier';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex, nofollow';
    return () => { meta.content = 'index, follow'; };
  }, []);


  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Check if we are redirected for password reset
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'reset') {
      setMode('reset');
    }
  }, []);

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your identity email.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?mode=reset`
      });

      if (error) throw error;

      setErrorMsg('Secure reset link sent. Please verify your inbox.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg('Access keys do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Access key must be at least 6 characters.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      setErrorMsg('Access key updated successfully. Transitioning to login...');
      setTimeout(() => {
        window.history.replaceState(null, '', window.location.pathname);
        setMode('login');
        setEmail('');
        setPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrorMsg('');
      }, 3000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update access key.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both identity email and access key.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        playSuccessSound();
        onLogin && onLogin();
        
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.session.user.id)
          .maybeSingle();

        if (prof?.role === 'admin') {
          navigate('/profile');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      playCancelSound();
      setErrorMsg(err.message || 'Verification sequence failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setErrorMsg('Please populate all dossier details.');
      return;
    }
    if (!consentChecked) {
      setErrorMsg('You must agree to the Terms of Service and Privacy Policy to proceed.');
      return;
    }
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        playSuccessSound();
        setErrorMsg('Atelier identity requested. Please check your email for confirmation cipher, or log in.');
        // Wait, if email verification is off, they can just login. Let's toggle to login.
        setTimeout(() => {
          setMode('login');
          setErrorMsg('');
        }, 3000);
      }
    } catch (err) {
      playCancelSound();
      setErrorMsg(err.message || 'Identity initialization failed.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsTransitioning(true);
    setShowImage(false);
    setErrorMsg('');
    setShowPassword(false);
    
    setTimeout(() => {
      setMode(prev => prev === 'login' ? 'signup' : 'login');
    }, 400); // Wait for image to vanish and form to start moving
  };

  useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => {
        setShowImage(true);
        setIsTransitioning(false);
      }, 800); // Total animation duration
      return () => clearTimeout(timer);
    }
  }, [isTransitioning]);

  const loginImage = "/mayfair_atelier.png";
  const signupImage = "/schema_009.png";

  return (
    <div className="auth-page">
      <div className={`auth-container ${mode === 'signup' ? 'reverse' : ''}`}>
        
        {/* IMAGE SIDE */}
        <div className={`image-side ${mode === 'signup' ? 'right' : 'left'}`}>
          <AnimatePresence mode="wait">
            {showImage && (
              <motion.div 
                key={mode}
                className="image-content"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.5, ease: [0.43, 0.13, 0.23, 0.96] }}
              >
                <div className="technical-label">
                  TECHNICAL DRAFT NO. {mode === 'login' ? '842' : '102'}
                </div>
                <div className="image-frame">
                  <img src={mode === 'login' ? loginImage : signupImage} alt="Atelier" />
                  <div className="frame-decoration"></div>
                </div>
                <div className="image-caption">
                  <h2 className="caption-title">
                    {mode === 'login' ? 'The Atelier' : 'The Manifestation'}
                  </h2>
                  <p className="caption-text">
                    {mode === 'login' 
                      ? 'Where architectural precision meets the timeless beauty of fine jewelry.' 
                      : 'Translating structural blueprints into enduring physical masterpieces.'}
                  </p>
                  <span className="brand-tag">ROSEANN DIAMONDS</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* FORM SIDE */}
        <motion.div 
          layout
          className={`form-side ${mode === 'signup' ? 'left' : 'right'}`}
          transition={{ duration: 0.8, ease: [0.43, 0.13, 0.23, 0.96] }}
        >
          <div className="form-content">
            <header className="form-header">
              <h1 className="brand-logo">ROSEANN</h1>
              <div className="overline">FINE JEWELRY</div>
              {(mode === 'login' || mode === 'signup') && (
                <div className="mode-toggle">
                  <button 
                    className={mode === 'login' ? 'active' : ''} 
                    onClick={mode === 'signup' ? toggleMode : undefined}
                  >
                    LOGIN
                  </button>
                  <button 
                    className={mode === 'signup' ? 'active' : ''} 
                    onClick={mode === 'login' ? toggleMode : undefined}
                  >
                    SIGN UP
                  </button>
                </div>
              )}
              {mode === 'forgot-password' && (
                <div style={{ fontSize: '0.95rem', fontWeight: '700', letterSpacing: '0.1em', color: '#1a1a1a', marginBottom: '3rem' }}>
                  RECOVER ACCESS KEY
                </div>
              )}
              {mode === 'reset' && (
                <div style={{ fontSize: '0.95rem', fontWeight: '700', letterSpacing: '0.1em', color: '#1a1a1a', marginBottom: '3rem' }}>
                  RESET ACCESS KEY
                </div>
              )}
            </header>

            <main className="auth-form">
              {errorMsg && (
                <div className="error-banner animate-fade">
                  <i className="ph ph-warning-circle"></i>
                  <span>{errorMsg}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div 
                  key={mode}
                  initial={{ opacity: 0, x: (mode === 'login' || mode === 'forgot-password') ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: (mode === 'login' || mode === 'forgot-password') ? -20 : 20 }}
                  transition={{ duration: 0.4 }}
                >
                  {mode === 'login' && (
                    <form onSubmit={handleLoginSubmit}>
                      <div className="input-group">
                        <label>ATELIER IDENTITY (EMAIL)</label>
                        <input 
                          type="email" 
                          placeholder="name@domain.com" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="input-group">
                        <div className="label-row">
                          <label>ACCESS KEY (PASSWORD)</label>
                          <button 
                            type="button" 
                            className="recover-btn"
                            onClick={() => { setMode('forgot-password'); setErrorMsg(''); }}
                          >
                            RECOVER KEY
                          </button>
                        </div>
                        <div className="password-input-wrapper">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="password-input"
                          />
                          <button 
                            type="button" 
                            className="password-toggle-btn"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <AnimatePresence mode="wait">
                              <motion.i 
                                key={showPassword ? "visible" : "hidden"}
                                initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 0.8, rotate: 15 }}
                                transition={{ duration: 0.15 }}
                                className={`ph ${showPassword ? "ph-eye-slash" : "ph-eye"}`}
                              />
                            </AnimatePresence>
                          </button>
                        </div>
                      </div>
                      <button type="submit" className="btn-primary-auth" disabled={loading}>
                        {loading ? 'VERIFYING SECURITY...' : 'ENTER THE ATELIER'}
                      </button>
                    </form>
                  )}

                  {mode === 'signup' && (
                    <form onSubmit={handleSignUpSubmit}>
                      <div className="input-group">
                        <label>FULL NAME</label>
                        <input 
                          type="text" 
                          placeholder="ALEXANDER ROSE" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="input-group">
                        <label>ATELIER IDENTITY (EMAIL)</label>
                        <input 
                          type="email" 
                          placeholder="name@domain.com" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="input-group">
                        <label>CREATE ACCESS KEY</label>
                        <div className="password-input-wrapper">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="password-input"
                          />
                          <button 
                            type="button" 
                            className="password-toggle-btn"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <AnimatePresence mode="wait">
                              <motion.i 
                                key={showPassword ? "visible" : "hidden"}
                                initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 0.8, rotate: 15 }}
                                transition={{ duration: 0.15 }}
                                className={`ph ${showPassword ? "ph-eye-slash" : "ph-eye"}`}
                              />
                            </AnimatePresence>
                          </button>
                        </div>
                      </div>
                      <div className="consent-checkbox-group" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginTop: '1.2rem', marginBottom: '1.2rem' }}>
                        <input 
                          type="checkbox" 
                          id="legalConsent" 
                          checked={consentChecked} 
                          onChange={(e) => setConsentChecked(e.target.checked)} 
                          required 
                          style={{ marginTop: '0.2rem', width: 'auto', height: 'auto', cursor: 'pointer' }}
                        />
                        <label htmlFor="legalConsent" style={{ fontSize: '0.62rem', color: '#666', letterSpacing: '0.04em', lineHeight: '1.4', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: '500', textTransform: 'none' }}>
                          I agree to the <Link to="/terms-of-service" target="_blank" style={{ textDecoration: 'underline', color: 'var(--accent-color)' }}>Terms of Service</Link> and <Link to="/privacy-policy" target="_blank" style={{ textDecoration: 'underline', color: 'var(--accent-color)' }}>Privacy Policy</Link> (inclusive of GST and Indian consumer disclosures).
                        </label>
                      </div>
                      <button type="submit" className="btn-primary-auth" disabled={loading}>
                        {loading ? 'INITIALIZING...' : 'CREATE IDENTITY'}
                      </button>
                    </form>
                  )}

                  {mode === 'forgot-password' && (
                    <form onSubmit={handleForgotPasswordSubmit}>
                      <div className="input-group">
                        <label>REGISTERED IDENTITY (EMAIL)</label>
                        <input 
                          type="email" 
                          placeholder="name@domain.com" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <button type="submit" className="btn-primary-auth" disabled={loading}>
                        {loading ? 'SENDING RESET SECURE LINK...' : 'SEND RESET LINK'}
                      </button>
                      <button 
                        type="button" 
                        className="btn-back-login" 
                        onClick={() => { setMode('login'); setErrorMsg(''); }}
                        style={{
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          color: '#8c6239',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          letterSpacing: '0.1em',
                          marginTop: '1.5rem',
                          cursor: 'pointer'
                        }}
                      >
                        BACK TO LOGIN
                      </button>
                    </form>
                  )}

                  {mode === 'reset' && (
                    <form onSubmit={handleResetSubmit}>
                      <div className="input-group">
                        <label>NEW ACCESS KEY (PASSWORD)</label>
                        <div className="password-input-wrapper">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            className="password-input"
                          />
                        </div>
                      </div>
                      <div className="input-group">
                        <label>CONFIRM NEW ACCESS KEY</label>
                        <div className="password-input-wrapper">
                          <input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="password-input"
                          />
                        </div>
                      </div>
                      <button type="submit" className="btn-primary-auth" disabled={loading}>
                        {loading ? 'UPDATING SECURE KEY...' : 'UPDATE ACCESS KEY'}
                      </button>
                    </form>
                  )}
                </motion.div>
              </AnimatePresence>

              <footer className="form-footer">
                <div className="footer-item">
                  <i className="ph ph-shield-check"></i>
                  SECURE ACCESS
                </div>
                <div className="footer-item">
                  <i className="ph ph-globe"></i>
                  OFFICIAL PORTAL
                </div>
              </footer>
            </main>

            <footer className="page-footer">
              <span className="series-label">ARCHITECTURAL SERIES</span>
              <span className="copyright">© 2026 ROSEANN DIAMONDS. ALL RIGHTS RESERVED. AUTH // VER 1.02</span>
            </footer>
          </div>
        </motion.div>
      </div>

      <style>{`
        .auth-page {
          width: 100%;
          min-height: 100vh;
          background-color: #fcfcfc;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .auth-container {
          width: 100%;
          max-width: 1600px;
          height: 900px;
          background: #fff;
          display: flex;
          position: relative;
          box-shadow: 0 40px 100px rgba(0,0,0,0.03);
        }

        .auth-container.reverse {
          flex-direction: row-reverse;
        }

        /* IMAGE SIDE */
        .image-side {
          flex: 1;
          background-color: #f7f7f7;
          display: flex;
          flex-direction: column;
          padding: 6rem;
          position: relative;
          z-index: 1;
        }

        .image-content {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .technical-label {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 2rem;
        }

        .image-frame {
          position: relative;
          flex: 1;
          background: #fff;
          padding: 3rem;
          border: 1px solid rgba(0,0,0,0.03);
          box-shadow: 0 20px 40px rgba(0,0,0,0.02);
        }

        .image-frame img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .frame-decoration {
          position: absolute;
          top: 1rem;
          left: 1rem;
          width: 60px;
          height: 60px;
          border-top: 1px solid rgba(140, 98, 57, 0.2);
          border-left: 1px solid rgba(140, 98, 57, 0.2);
        }

        .image-caption {
          margin-top: 3rem;
        }

        .caption-title {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 1rem;
        }

        .caption-text {
          font-size: 0.95rem;
          color: #666;
          line-height: 1.6;
          max-width: 320px;
          margin-bottom: 2rem;
        }

        .brand-tag {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #999;
          border-bottom: 1px solid #999;
          padding-bottom: 0.3rem;
        }

        /* FORM SIDE */
        .form-side {
          flex: 1;
          background: #fff;
          display: flex;
          flex-direction: column;
          padding: 6rem;
          position: relative;
          z-index: 2;
        }

        .form-content {
          height: 100%;
          display: flex;
          flex-direction: column;
          max-width: 450px;
          margin: 0 auto;
          width: 100%;
        }

        .brand-logo {
          font-family: var(--font-serif);
          font-size: 4rem;
          letter-spacing: 0.15em;
          margin-bottom: 0.5rem;
        }

        .overline {
          font-size: 0.65rem;
          letter-spacing: 0.3em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 2.5rem;
        }

        .mode-toggle {
          display: flex;
          gap: 2rem;
          margin-bottom: 4rem;
        }

        .mode-toggle button {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #999;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid transparent;
          transition: all 0.3s;
        }

        .mode-toggle button.active {
          color: #1a1a1a;
          border-color: #8c6239;
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: #fff3f3;
          border: 1px solid #ffcccc;
          color: #d9534f;
          padding: 1rem;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          margin-bottom: 2rem;
        }

        .input-group {
          margin-bottom: 2.5rem;
        }

        .input-group label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 1rem;
        }

        .label-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }

        .recover-btn {
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
          transition: color 0.2s;
        }

        .recover-btn:hover {
          color: #8c6239;
          cursor: pointer;
        }

        .input-group input {
          width: 100%;
          padding: 1rem 0;
          border: none;
          border-bottom: 1px solid rgba(0,0,0,0.08);
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.3s;
        }

        .input-group input:focus {
          border-color: #8c6239;
        }

        .btn-primary-auth {
          width: 100%;
          background: #1a1a1a;
          color: #fff;
          padding: 1.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          margin-top: 1rem;
          transition: all 0.3s;
        }

        .btn-primary-auth:hover {
          background: #333;
          transform: translateY(-2px);
        }

        .btn-primary-auth:disabled {
          background: #888;
          cursor: not-allowed;
          transform: none;
        }

        .divider {
          margin: 2rem 0;
          position: relative;
          text-align: center;
        }

        .divider::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          width: 100%;
          height: 1px;
          background: rgba(0,0,0,0.05);
        }

        .divider span {
          position: relative;
          background: #fff;
          padding: 0 1rem;
          font-size: 0.6rem;
          color: #999;
          font-weight: 700;
        }

        .btn-google {
          width: 100%;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 1.25rem;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          transition: all 0.3s;
        }

        .btn-google:hover {
          background: #fcfcfc;
          border-color: #8c6239;
        }

        .form-footer {
          display: flex;
          gap: 2rem;
          margin-top: 3rem;
        }

        .footer-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.55rem;
          letter-spacing: 0.05em;
          color: #999;
          font-weight: 700;
        }

        .page-footer {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .series-label {
          font-size: 0.55rem;
          letter-spacing: 0.2em;
          color: #ddd;
          font-weight: 700;
          text-align: right;
        }

        .copyright {
          font-size: 0.55rem;
          color: #999;
          letter-spacing: 0.05em;
          text-align: center;
          border-top: 1px solid rgba(0,0,0,0.03);
          padding-top: 1.5rem;
        }

        .password-input-wrapper {
          position: relative;
          width: 100%;
        }

        .password-toggle-btn {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #999;
          padding: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.3s;
          outline: none;
        }

        .password-toggle-btn:hover {
          color: #8c6239;
        }

        .input-group input.password-input {
          padding-right: 2.5rem;
        }

        @media (max-width: 1024px) {
          .image-side {
            display: none;
          }
          .auth-container {
            height: auto;
            max-width: 500px;
          }
        }
      `}</style>
    </div>
  );
};

export default Auth;
