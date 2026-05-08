import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  
  // Custom navigation based on current path (e.g., Bespoke flow has 'Process')
  const isBespoke = location.pathname.startsWith('/bespoke');

  return (
    <header className="header">
      <Link to="/" className="logo">ROSEANN</Link>
      <nav className="nav">
        <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''}>Collections</Link>
        <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''}>Bespoke</Link>
        <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''}>Heritage</Link>
        <Link to="/showroom" className={location.pathname === '/showroom' ? 'active' : ''}>Showroom</Link>
      </nav>
      <div className="icons">
        <Link to="/wishlist"><i className={`ph ph-heart ${location.pathname === '/wishlist' ? 'fill' : ''}`}></i></Link>
        <i className="ph ph-shopping-bag"></i>
        <i className="ph ph-user"></i>
      </div>
    </header>
  );
};

export default Navbar;
