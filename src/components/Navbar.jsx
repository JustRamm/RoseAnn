import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ isLoggedIn }) => {
  const location = useLocation();
  
  if (location.pathname === '/auth') return null;

  // Custom navigation based on current path (e.g., Bespoke flow has 'Process')
  const isBespoke = location.pathname.startsWith('/bespoke');

  return (
    <header className="header">
      <Link to="/" className="logo">ROSEANN</Link>
      <nav className="nav">
        <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''}>Collections</Link>
        <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''}>Bespoke</Link>
        <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''}>Heritage</Link>
      </nav>
      <div className="icons">
        <Link to="/wishlist"><i className={`ph ph-heart ${location.pathname === '/wishlist' ? 'fill' : ''}`}></i></Link>
        <Link to="/cart"><i className={`ph ph-shopping-bag ${location.pathname === '/cart' ? 'fill' : ''}`}></i></Link>
        
        {isLoggedIn ? (
          <Link to="/profile"><i className={`ph ph-user ${location.pathname === '/profile' ? 'fill' : ''}`}></i></Link>
        ) : (
          <Link to="/auth" className="auth-trigger">
            <span className="auth-label">SIGN IN / SIGN UP</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
