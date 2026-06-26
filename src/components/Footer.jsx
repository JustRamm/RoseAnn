import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer animate-fade" role="contentinfo" aria-label="Roseann Atelier site footer">
      <Link to="/" className="footer-logo" aria-label="Roseann Atelier — Return to Homepage">ROSEANN</Link>
      <nav className="footer-links" aria-label="Footer Navigation">
        <a href="#sustainability" aria-label="Learn about our Sustainability and Ethics policies">SUSTAINABILITY</a>
        <a href="#technical-drawings" aria-label="View our Technical Drawings and blueprint parameters">TECHNICAL DRAWINGS</a>
        <a href="#concierge" aria-label="Contact our Concierge Service desk">CONCIERGE</a>
        <Link to="/terms-of-service" aria-label="Read our Terms of Service">TERMS</Link>
        <Link to="/privacy-policy" aria-label="Read our Privacy Policy">PRIVACY</Link>
        <Link to="/returns-policy" aria-label="Read our Returns & Refunds Policy">RETURNS</Link>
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
