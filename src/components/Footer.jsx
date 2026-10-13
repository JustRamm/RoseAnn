import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer animate-fade" role="contentinfo" aria-label="Roseann Atelier site footer">
      <Link to="/" className="footer-logo" aria-label="Roseann Atelier — Return to Homepage">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</Link>
      <nav className="footer-links" aria-label="Footer Navigation">
        <Link to="/terms-of-service" aria-label="Read our Terms of Service">TERMS</Link>
        <span className="footer-divider" aria-hidden="true">·</span>
        <Link to="/privacy-policy" aria-label="Read our Privacy Policy">PRIVACY</Link>
        <span className="footer-divider" aria-hidden="true">·</span>
        <Link to="/contact" aria-label="Contact support and ateliers">CONTACT</Link>
        <span className="footer-divider" aria-hidden="true">·</span>
        <a 
          href="https://www.instagram.com/roseann_diamonds" 
          target="_blank" 
          rel="noopener noreferrer" 
          aria-label="Roseann on Instagram"
          className="footer-instagram-link"
        >
          INSTAGRAM
        </a>
      </nav>
      <div className="footer-bottom">
        <p itemScope itemType="https://schema.org/Organization">
          <span itemProp="name">ROSEANN</span>
          {' '}© {new Date().getFullYear()}
          {' '}· ARCHITECTURAL PRECISION IN FINE JEWELRY.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
