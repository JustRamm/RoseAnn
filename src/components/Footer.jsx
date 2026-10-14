import { Link, useLocation } from 'react-router-dom';

const Footer = ({ hideTop, hideBottom }) => {
  const location = useLocation();
  const path = location.pathname;

  // On Heritage, Collections, and Customisation (Bespoke):
  // Hide the top section (Image 1: logo and links)
  const shouldHideTop = hideTop !== undefined ? hideTop : ['/heritage', '/collections', '/bespoke'].includes(path);

  // On Home page and Journal pages (archive & detail):
  // Hide the bottom section (Image 2: copyright bar)
  const shouldHideBottom = hideBottom !== undefined ? hideBottom : (path === '/' || path.startsWith('/journal'));

  // If both sections are hidden, render nothing
  if (shouldHideTop && shouldHideBottom) {
    return null;
  }

  return (
    <footer 
      className={`footer ${shouldHideTop ? 'footer-minimal' : ''} animate-fade`} 
      role="contentinfo" 
      aria-label="Roseann Atelier site footer"
      style={shouldHideTop ? { marginTop: 0, paddingTop: 0, borderTop: 'none' } : undefined}
    >
      {!shouldHideTop && (
        <>
          <Link to="/" className="footer-logo" aria-label="Roseann Atelier — Return to Homepage">
            R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN
          </Link>
          <nav className="footer-links" aria-label="Footer Navigation">
            <Link to="/terms-of-service" aria-label="Read our Terms of Service">TERMS</Link>
            <span className="footer-divider" aria-hidden="true">·</span>
            <Link to="/privacy-policy" aria-label="Read our Privacy Policy">PRIVACY</Link>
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
        </>
      )}

      {!shouldHideBottom && (
        <div className="footer-bottom">
          <p itemScope itemType="https://schema.org/Organization">
            <span itemProp="name">ROSEANN</span>
            {' '}© {new Date().getFullYear()}
            {' '}· ARCHITECTURAL PRECISION IN FINE JEWELRY.
          </p>
        </div>
      )}
    </footer>
  );
};

export default Footer;
