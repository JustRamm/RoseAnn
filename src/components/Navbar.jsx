import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const Navbar = ({ isLoggedIn, profile, cartCount = 0, wishlistCount = 0, notificationCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  if (location.pathname === '/auth') return null;
 
  const isAdmin = profile?.role === 'admin';
  const showAdminSidebar = isAdmin && location.pathname === '/profile';
 
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };
 
  if (showAdminSidebar) {
    return (
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <Link to="/" className="logo">ROSEANN</Link>
          <span className="brand-badge">ATELIER CORE</span>
        </div>
 
        <nav className="sidebar-nav">
          <Link 
            to="/profile?tab=dashboard" 
            className={location.pathname === '/profile' && (!new URLSearchParams(location.search).get('tab') || new URLSearchParams(location.search).get('tab') === 'dashboard') ? 'active' : ''}
          >
            <i className="ph ph-layout"></i> Dashboard
          </Link>
          <Link 
            to="/profile?tab=products" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'products' ? 'active' : ''}
          >
            <i className="ph ph-tag"></i> Product
          </Link>
          <Link 
            to="/profile?tab=orders" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'orders' ? 'active' : ''}
          >
            <i className="ph ph-package"></i> Orders
          </Link>
          <Link 
            to="/profile?tab=custom_orders" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'custom_orders' ? 'active' : ''}
          >
            <i className="ph ph-calendar"></i> Custom Orders
          </Link>
          <Link 
            to="/profile?tab=issues" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'issues' ? 'active' : ''}
          >
            <i className="ph ph-warning-circle"></i> Issues
          </Link>
          <Link 
            to="/profile?tab=broadcast" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'broadcast' ? 'active' : ''}
          >
            <i className="ph ph-megaphone"></i> Broadcast
          </Link>
          <Link 
            to="/profile?tab=pricing" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'pricing' ? 'active' : ''}
          >
            <i className="ph ph-coins"></i> Pricing
          </Link>
        </nav>
 
        <div className="sidebar-footer">
          <Link to="/" className="btn-storefront"><i className="ph ph-globe"></i> View Storefront</Link>
          <button className="btn-logout" onClick={handleLogout}>
            <i className="ph ph-sign-out"></i> Log Out
          </button>
        </div>
      </aside>
    );
  }
 
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab');
  const isNotificationsActive = location.pathname === '/profile' && activeTab === 'notifications';
  const isProfileActive = location.pathname === '/profile' && activeTab !== 'notifications';

  return (
    <header className="header">
      <Link to="/" className="logo">ROSEANN</Link>
      <nav className="nav">
        <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''}>Collections</Link>
        <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''}>Customisation</Link>
        <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''}>Heritage</Link>
      </nav>
      <div className="icons">
        {isLoggedIn && !isAdmin && (
          <Link to="/profile?tab=notifications" className="navbar-icon-link notif-bell">
            <i className={`ph ph-bell ${isNotificationsActive ? 'fill' : ''}`}></i>
            {notificationCount > 0 && <span className="icon-badge">{notificationCount}</span>}
          </Link>
        )}
        {!isAdmin && (
          <Link to="/wishlist" className="navbar-icon-link">
            <i className={`ph ph-heart ${location.pathname === '/wishlist' ? 'fill' : ''}`}></i>
            {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
          </Link>
        )}
        {!isAdmin && (
          <Link to="/cart" className="navbar-icon-link">
            <i className={`ph ph-shopping-bag ${location.pathname === '/cart' ? 'fill' : ''}`}></i>
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </Link>
        )}
        
        {isLoggedIn ? (
          <Link to="/profile">
            <i className={`ph ph-user ${isProfileActive ? 'fill' : ''}`}></i>
          </Link>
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
