import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ isLoggedIn, profile, cartCount = 0, wishlistCount = 0, notificationCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);
  
  if (location.pathname === '/auth') return null;
 
  const isAdmin = profile?.role === 'admin';
  const showAdminSidebar = isAdmin && location.pathname === '/profile';
 
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };
 
  if (showAdminSidebar) {
    return (
      <aside className="admin-sidebar" role="navigation" aria-label="Admin Navigation">
        <div className="sidebar-brand">
          <Link to="/" className="logo">ROSEANN</Link>
          <span className="brand-badge">ATELIER CORE</span>
        </div>
 
        <nav className="sidebar-nav" aria-label="Admin Sidebar">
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
            to="/profile?tab=reviews" 
            className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'reviews' ? 'active' : ''}
          >
            <i className="ph ph-star"></i> Reviews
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
    <header className="header" role="banner">
      <Link to="/" className="logo" aria-label="Roseann Atelier — Fine Jewelry Home">ROSEANN</Link>
      
      {/* Desktop Navigation Links */}
      <nav className="nav desktop-only" aria-label="Primary Navigation">
        <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''}>Collections</Link>
        <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''}>Customisation</Link>
        <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''}>Heritage</Link>
      </nav>

      {/* Desktop and Mobile Icons Group */}
      <div className="icons" role="group" aria-label="Account and Actions">
        {/* Wishlist & Notifications (Always visible next to menu trigger on mobile) */}
        {isLoggedIn && !isAdmin && (
          <Link to="/profile?tab=notifications" className="navbar-icon-link notif-bell" aria-label="Notifications Archive Inbox">
            <i className={`ph ph-bell ${isNotificationsActive ? 'fill' : ''}`}></i>
            {notificationCount > 0 && <span className="icon-badge">{notificationCount}</span>}
          </Link>
        )}
        {!isAdmin && (
          <Link to="/wishlist" className="navbar-icon-link" aria-label="Curated Wishlist Archives">
            <i className={`ph ph-heart ${location.pathname === '/wishlist' ? 'fill' : ''}`}></i>
            {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
          </Link>
        )}
 
        {/* Desktop-only Cart & User Icons */}
        {!isAdmin && (
          <Link to="/cart" className="navbar-icon-link desktop-only" aria-label="Digital Blueprint Review Basket">
            <i className={`ph ph-shopping-bag ${location.pathname === '/cart' ? 'fill' : ''}`}></i>
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </Link>
        )}
        {isLoggedIn ? (
          <Link to="/profile" className="desktop-only" aria-label="Client Profile Archives and Settings">
            <i className={`ph ph-user ${isProfileActive ? 'fill' : ''}`}></i>
          </Link>
        ) : (
          <Link to="/auth" className="auth-trigger desktop-only" aria-label="Sign In or Sign Up to Atelier">
            <span className="auth-label">SIGN IN / SIGN UP</span>
          </Link>
        )}

        {/* Mobile Hamburger Toggle */}
        {!isAdmin && (
          <button 
            className="hamburger-toggle" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--accent-color)',
              fontSize: '1.5rem',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.2rem'
            }}
          >
            <i className={`ph ${isMenuOpen ? 'ph-x' : 'ph-list'}`}></i>
          </button>
        )}
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              width: '100%',
              background: '#ffffff',
              borderBottom: '1px solid rgba(140, 98, 57, 0.1)',
              zIndex: 99,
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
            }}
          >
            <nav className="mobile-nav-links" aria-label="Mobile Navigation" style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '2rem',
              gap: '1.5rem'
            }}>
              <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''} style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.15em',
                color: '#1a1a1a',
                textTransform: 'uppercase',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid rgba(0,0,0,0.03)'
              }}>
                COLLECTIONS
              </Link>
              <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''} style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.15em',
                color: '#1a1a1a',
                textTransform: 'uppercase',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid rgba(0,0,0,0.03)'
              }}>
                CUSTOMISATION
              </Link>
              <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''} style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.15em',
                color: '#1a1a1a',
                textTransform: 'uppercase',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid rgba(0,0,0,0.03)'
              }}>
                HERITAGE
              </Link>
              <Link to="/cart" className={location.pathname === '/cart' ? 'active' : ''} style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.15em',
                color: '#1a1a1a',
                textTransform: 'uppercase',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid rgba(0,0,0,0.03)'
              }}>
                <span>CART</span>
                {cartCount > 0 && (
                  <span className="cart-item-count-badge" style={{
                    background: '#8c6239',
                    color: '#fff',
                    fontSize: '0.6rem',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '50%',
                    fontWeight: '700'
                  }}>{cartCount}</span>
                )}
              </Link>
              {isLoggedIn ? (
                <Link to="/profile" className={isProfileActive ? 'active' : ''} style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  letterSpacing: '0.15em',
                  color: '#1a1a1a',
                  textTransform: 'uppercase',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.5rem 0',
                  borderBottom: '1px solid rgba(0,0,0,0.03)'
                }}>
                  PROFILE DOSSIER
                </Link>
              ) : (
                <Link to="/auth" className="mobile-auth-link" style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  letterSpacing: '0.15em',
                  color: '#1a1a1a',
                  textTransform: 'uppercase',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.5rem 0',
                  borderBottom: '1px solid rgba(0,0,0,0.03)'
                }}>
                  SIGN IN / SIGN UP
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
