import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer animate-fade" role="contentinfo" aria-label="Roseann Atelier site footer">
      <Link to="/" className="footer-logo" aria-label="Roseann Atelier — Return to Homepage">ROSEANN</Link>
      <nav className="footer-links" aria-label="Footer Navigation">
        <a href="#sustainability" aria-label="Learn about our Sustainability and Ethics policies">SUSTAINABILITY</a>
        <a href="#technical-drawings" aria-label="View our Technical Drawings and blueprint parameters">TECHNICAL DRAWINGS</a>
        <a href="#concierge" aria-label="Contact our Concierge Service desk">CONCIERGE</a>
        <a href="#legal" aria-label="Read our Legal terms and privacy policies">LEGAL</a>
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
