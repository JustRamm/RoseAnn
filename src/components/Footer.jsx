import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer animate-fade">
      <div className="footer-logo">ROSEANN</div>
      <nav className="footer-links">
        <a href="#">SUSTAINABILITY</a>
        <a href="#">TECHNICAL DRAWINGS</a>
        <a href="#">CONCIERGE</a>
        <a href="#">LEGAL</a>
      </nav>
      <div className="footer-bottom">
        <p>© 2024 ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.</p>
      </div>
    </footer>
  );
};

export default Footer;
