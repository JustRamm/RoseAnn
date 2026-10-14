import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = ({ isLoggedIn, profile, cartCount = 0, wishlistCount = 0, notificationCount = 0 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [prevPath, setPrevPath] = useState(location.pathname);
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setIsMobileSidebarOpen(false);
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        return;
      }
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);
      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ra_recent_searches') || '[]');
      setTimeout(() => {
        setRecentSearches(saved);
      }, 0);
    } catch {
      // Empty catch
    }
  }, [isSearchOpen]);

  useEffect(() => {
    // Initial fetch of products for search indexing
    supabase.from('products')
      .select('*')
      .not('seller_id', 'is', null)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setAllProducts(data);
      });
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      supabase.from('products')
        .select('*')
        .not('seller_id', 'is', null)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) setAllProducts(data);
        });
    } else {
      if (searchQuery !== '') {
        setTimeout(() => {
          setSearchQuery('');
        }, 0);
      }
    }
  }, [isSearchOpen, searchQuery]);

  // Real Dynamic Popular Search Terms based on actual catalog inventory & user demand
  const popularSuggestions = useMemo(() => {
    const scores = new Map();

    const recordScore = (term, weight) => {
      if (!term || typeof term !== 'string') return;
      const clean = term.trim();
      const lower = clean.toLowerCase();

      // Explicitly reject banned terms (necklace, bespoke archive, archive) & tiny fragments
      if (
        lower.includes('necklace') || 
        lower.includes('bespoke archive') || 
        lower === 'archive' || 
        lower === 'bespoke' ||
        clean.length < 3
      ) {
        return;
      }

      // Title Case formatting while preserving jewelry notations (18K, 14K, 9K, PT)
      const formatted = clean
        .split(' ')
        .map(w => {
          const upper = w.toUpperCase();
          if (['18K', '14K', '9K', 'VVS', 'VVS1', 'SI', 'CAD', 'PT', '950'].includes(upper)) {
            return upper;
          }
          return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        })
        .join(' ');

      scores.set(formatted, (scores.get(formatted) || 0) + weight);
    };

    // 1. Compute dynamic weights from real products in inventory
    if (allProducts && allProducts.length > 0) {
      allProducts.forEach(p => {
        // Real Categories with active designs
        if (p.category) {
          const cat = p.category.toUpperCase();
          if (cat !== 'NECKLACES' && cat !== 'BESPOKE ARCHIVE') {
            const pretty = cat.charAt(0) + cat.slice(1).toLowerCase();
            recordScore(pretty, 6);
          }
        }

        // Materials present in active catalog
        if (p.material) {
          const matLower = p.material.toLowerCase();
          if (matLower.includes('18k')) recordScore('18K Gold', 5);
          else if (matLower.includes('14k')) recordScore('14K Gold', 4);
          else if (matLower.includes('gold')) recordScore('Gold', 3);

          if (matLower.includes('platinum')) recordScore('Platinum', 5);
          if (matLower.includes('white gold')) recordScore('White Gold', 4);
          if (matLower.includes('rose gold')) recordScore('Rose Gold', 4);
        }

        // Product tags attached by seller
        if (Array.isArray(p.tags)) {
          p.tags.forEach(t => recordScore(t, 4));
        }

        // Prominent keywords appearing in product design names
        if (p.name) {
          const designKeywords = ['Solitaire', 'Cathedral', 'Eternity', 'Arch', 'Pavé', 'Band', 'Halo', 'Diamond', 'Emerald', 'Sapphire'];
          designKeywords.forEach(kw => {
            if (p.name.toLowerCase().includes(kw.toLowerCase())) {
              recordScore(kw, 4);
            }
          });
        }
      });
    }

    // 2. Incorporate real user search telemetry
    try {
      const searchFreq = JSON.parse(localStorage.getItem('ra_search_frequency') || '{}');
      Object.entries(searchFreq).forEach(([term, count]) => {
        recordScore(term, (count || 1) * 3);
      });

      const recent = JSON.parse(localStorage.getItem('ra_recent_searches') || '[]');
      recent.forEach((term, idx) => {
        recordScore(term, Math.max(1, 5 - idx));
      });
    } catch {
      // Safe fallback
    }

    // 3. Fallback terms (strictly NO necklaces & NO bespoke archive)
    const baseTerms = ['Solitaire', 'Rings', 'Earrings', 'Pendants', 'Bracelets', '18K Gold', 'Diamond', 'Platinum'];
    baseTerms.forEach(b => {
      if (!scores.has(b)) {
        scores.set(b, 1);
      }
    });

    // 4. Sort by score descending and pick top 8
    return Array.from(scores.entries())
      .filter(([term]) => {
        const lower = term.toLowerCase();
        return !lower.includes('necklace') && !lower.includes('bespoke archive') && lower !== 'archive' && lower !== 'bespoke';
      })
      .sort((a, b) => b[1] - a[1])
      .map(([term]) => term)
      .slice(0, 8);
  }, [allProducts]);

  const instantResults = useMemo(() => {
    if (searchQuery.trim().length < 2) {
      return [];
    }
    const q = searchQuery.toLowerCase();
    return allProducts.filter(p => {
      const nameMatch = (p.name || '').toLowerCase().includes(q);
      const catMatch = (p.category || '').toLowerCase().includes(q);
      const matMatch = (p.material || '').toLowerCase().includes(q);
      const descMatch = (p.description || '').toLowerCase().includes(q);
      const specsMatch = (p.specs || '').toLowerCase().includes(q);
      const tagsMatch = (p.tags || []).some(t => t.toLowerCase().includes(q));
      
      const priceNum = parseFloat(q.replace(/[^0-9]/g, ''));
      const priceMatch = !isNaN(priceNum) && p.price <= priceNum;
      
      return nameMatch || catMatch || matMatch || descMatch || specsMatch || tagsMatch || priceMatch;
    }).slice(0, 5);
  }, [searchQuery, allProducts]);

  const executeSearch = (queryText) => {
    if (!queryText.trim()) return;
    const term = queryText.trim();
    try {
      const saved = JSON.parse(localStorage.getItem('ra_recent_searches') || '[]');
      const updated = [term, ...saved.filter(s => s !== term)].slice(0, 6);
      localStorage.setItem('ra_recent_searches', JSON.stringify(updated));
      setRecentSearches(updated);

      // Track search query frequency for dynamic popular term scoring
      const searchFreq = JSON.parse(localStorage.getItem('ra_search_frequency') || '{}');
      searchFreq[term] = (searchFreq[term] || 0) + 1;
      localStorage.setItem('ra_search_frequency', JSON.stringify(searchFreq));
    } catch {
      // Empty catch
    }
    setIsSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const removeRecentSearch = (term) => {
    try {
      const saved = JSON.parse(localStorage.getItem('ra_recent_searches') || '[]');
      const updated = saved.filter(s => s !== term);
      localStorage.setItem('ra_recent_searches', JSON.stringify(updated));
      setRecentSearches(updated);
    } catch {
      // Empty catch
    }
  };

  const clearAllRecentSearches = () => {
    try {
      localStorage.removeItem('ra_recent_searches');
      setRecentSearches([]);
    } catch {
      // Empty catch
    }
  };

  const highlightText = (text, query) => {
    if (!text) return '';
    if (!query) return text;
    const words = query.split(/\s+/).filter(Boolean);
    if (words.length === 0) return text;
    const escapedWords = words.map(w => w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const regex = new RegExp(`(${escapedWords.join('|')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} style={{ backgroundColor: 'rgba(140, 98, 57, 0.45)', color: '#fff', padding: '0 2px', borderRadius: '2px' }}>{part}</mark>
      ) : (
        part
      )
    );
  };
  
  if (location.pathname === '/auth') return null;
 
  const isAdmin = profile?.role === 'admin';
  const showAdminSidebar = isAdmin && location.pathname === '/profile';
 
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };
 
  if (showAdminSidebar) {
    return (
      <>
        {/* Mobile Admin Header/Top Bar */}
        <header className="admin-mobile-header">
          <button 
            className="admin-hamburger" 
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            aria-label="Toggle Navigation Drawer"
            aria-expanded={isMobileSidebarOpen}
          >
            <i className={`ph ${isMobileSidebarOpen ? 'ph-x' : 'ph-list'}`}></i>
          </button>
          <div className="admin-mobile-brand">
            <Link to="/" className="logo">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</Link>
            <span className="brand-badge">ATELIER CORE</span>
          </div>
          <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <button 
              onClick={() => setIsSearchOpen(true)} 
              className="navbar-icon-link" 
              aria-label="Search Blueprints"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#fff',
                fontSize: '1.45rem',
                padding: '0.2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color 0.3s'
              }}
            >
              <i className="ph ph-magnifying-glass"></i>
            </button>
          </div>
        </header>

        {/* Sidebar Drawer */}
        <aside className={`admin-sidebar ${isMobileSidebarOpen ? 'open' : ''}`} role="navigation" aria-label="Admin Navigation">
          <button 
            className="sidebar-close-btn" 
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close Navigation Drawer"
          >
            <i className="ph ph-x"></i>
          </button>
          
          <div className="sidebar-brand">
            <Link to="/" className="logo">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</Link>
            <span className="brand-badge">ATELIER CORE</span>
          </div>
  
          <nav className="sidebar-nav" aria-label="Admin Sidebar">
            <Link 
              to="/profile?tab=dashboard" 
              className={location.pathname === '/profile' && (!new URLSearchParams(location.search).get('tab') || new URLSearchParams(location.search).get('tab') === 'dashboard') ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-layout"></i> Dashboard
            </Link>
            <Link 
              to="/profile?tab=products" 
              className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'products' ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-tag"></i> Product
            </Link>
            <Link 
              to="/profile?tab=orders" 
              className={location.pathname === '/profile' && (new URLSearchParams(location.search).get('tab') === 'orders' || new URLSearchParams(location.search).get('tab') === 'order_management' || new URLSearchParams(location.search).get('tab') === 'custom_orders') ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-package"></i> Orders
            </Link>
            <Link 
              to="/profile?tab=issues" 
              className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'issues' ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-warning-circle"></i> Issues
            </Link>
            <Link 
              to="/profile?tab=broadcast" 
              className={location.pathname === '/profile' && new URLSearchParams(location.search).get('tab') === 'broadcast' ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-megaphone"></i> Broadcast
            </Link>
            <Link 
              to="/profile?tab=journal" 
              className={location.pathname === '/profile' && (new URLSearchParams(location.search).get('tab') === 'journal' || new URLSearchParams(location.search).get('tab') === 'articles') ? 'active' : ''}
              onClick={() => setIsMobileSidebarOpen(false)}
            >
              <i className="ph ph-newspaper"></i> Journal CMS
            </Link>
          </nav>
  
          <div className="sidebar-footer">
            <Link to="/" className="btn-storefront" onClick={() => setIsMobileSidebarOpen(false)}><i className="ph ph-globe"></i> View Storefront</Link>
            <button className="btn-logout" onClick={() => { setIsMobileSidebarOpen(false); handleLogout(); }}>
              <i className="ph ph-sign-out"></i> Log Out
            </button>
          </div>
        </aside>

        {/* Sidebar Drawer Overlay */}
        {isMobileSidebarOpen && (
          <div 
            className="admin-sidebar-overlay" 
            onClick={() => setIsMobileSidebarOpen(false)}
          ></div>
        )}

        {/* Global Search Overlay */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              className="search-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: 'rgba(26, 26, 26, 0.96)',
                backdropFilter: 'blur(12px)',
                zIndex: 99999,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                padding: '12vh 2rem 2rem 2rem',
                overflowY: 'auto'
              }}
            >
              <div style={{ width: '100%', maxWidth: '750px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem' }}>
                   <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', letterSpacing: '0.15em', color: '#8c6239' }}>SEARCH THE ATELIER ARCHIVES</span>
                  <button 
                    onClick={() => setIsSearchOpen(false)}
                    style={{ color: '#fff', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    aria-label="Close search"
                  >
                    <i className="ph ph-x"></i>
                  </button>
                </div>

                {/* Input Box */}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <i className="ph ph-magnifying-glass" style={{ position: 'absolute', left: '1.2rem', fontSize: '1.4rem', color: '#8c6239' }}></i>
                  <input
                    type="text"
                    placeholder="Search by name, category, material, price, tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        executeSearch(searchQuery);
                      } else if (e.key === 'Escape') {
                        setIsSearchOpen(false);
                      }
                    }}
                    autoFocus
                    style={{
                      width: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(140, 98, 57, 0.3)',
                      padding: '1.2rem 1.2rem 1.2rem 3.5rem',
                      fontSize: '1.1rem',
                      color: '#fff',
                      fontFamily: 'var(--font-sans)',
                      outline: 'none',
                      borderRadius: '8px'
                    }}
                  />
                </div>

                {/* Results */}
                {instantResults.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {instantResults.map(res => (
                      <div 
                        key={res.id} 
                        onClick={() => { executeSearch(res.name); }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          padding: '0.8rem 1rem',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <i className="ph ph-magnifying-glass" style={{ color: '#8c6239' }}></i>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: '500' }}>{highlightText(res.name, searchQuery)}</span>
                          <span style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.4)' }}>{res.category} • Price upon Inquiry</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }
 
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab');
  const isNotificationsActive = location.pathname === '/profile' && activeTab === 'notifications';
  const isProfileActive = location.pathname === '/profile' && activeTab !== 'notifications';

  return (
    <header className="header" role="banner">
      <Link to="/" className="logo" aria-label="Roseann Atelier — Fine Jewelry Home">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</Link>
      
      {/* Desktop Navigation Links */}
      <nav className="nav desktop-only" aria-label="Primary Navigation">
        <Link to="/collections" className={location.pathname === '/collections' ? 'active' : ''}>Collections</Link>
        <Link to="/bespoke" className={location.pathname === '/bespoke' ? 'active' : ''}>Customisation</Link>
        <Link to="/heritage" className={location.pathname === '/heritage' ? 'active' : ''}>Heritage</Link>
        <Link to="/journal" className={location.pathname.startsWith('/journal') ? 'active' : ''}>Journal</Link>
      </nav>

      {/* Desktop and Mobile Icons Group */}
      <div className="icons" role="group" aria-label="Account and Actions">
        {/* Search Magnifier Icon */}
        <button 
          onClick={() => setIsSearchOpen(true)} 
          className="navbar-icon-link" 
          aria-label="Search Blueprints"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--accent-color)',
            fontSize: '1.25rem',
            padding: '0.2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.3s'
          }}
        >
          <i className="ph ph-magnifying-glass"></i>
        </button>
        {/* Wishlist & Notifications (Always visible next to menu trigger on mobile) */}
        {isLoggedIn && !isAdmin && (
          <Link to="/profile?tab=notifications" className="navbar-icon-link notif-bell" aria-label="Notifications Archive Inbox">
            <i className={isNotificationsActive ? 'ph-fill ph-bell fill' : 'ph ph-bell'}></i>
            {notificationCount > 0 && <span className="icon-badge">{notificationCount}</span>}
          </Link>
        )}
        {!isAdmin && (
          <Link to="/wishlist" className="navbar-icon-link" aria-label="Curated Wishlist Archives">
            <i className={location.pathname === '/wishlist' ? 'ph-fill ph-heart fill' : 'ph ph-heart'}></i>
            {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
          </Link>
        )}
 
        {/* Desktop-only Cart & User Icons */}
        {!isAdmin && (
          <Link to="/cart" className="navbar-icon-link" aria-label="Digital Blueprint Review Basket">
            <i className={location.pathname === '/cart' ? 'ph-fill ph-shopping-bag fill' : 'ph ph-shopping-bag'}></i>
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </Link>
        )}
        {isLoggedIn ? (
          <Link to="/profile" className="desktop-only" aria-label="Client Profile Archives and Settings">
            <i className={isProfileActive ? 'ph-fill ph-user fill' : 'ph ph-user'}></i>
          </Link>
        ) : (
          <Link to="/auth" className="auth-trigger desktop-only" aria-label="Sign In or Sign Up to Atelier">
            <span className="auth-label">SIGN IN / SIGN UP</span>
          </Link>
        )}

        {/* Mobile Hamburger Toggle */}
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

              <Link to="/journal" className={location.pathname.startsWith('/journal') ? 'active' : ''} style={{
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
                JOURNAL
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

      {/* Global Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            className="search-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              backgroundColor: 'rgba(26, 26, 26, 0.96)',
              backdropFilter: 'blur(12px)',
              zIndex: 99999,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              padding: '12vh 2rem 2rem 2rem',
              overflowY: 'auto'
            }}
          >
            <div style={{ width: '100%', maxWidth: '750px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem' }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', letterSpacing: '0.15em', color: '#8c6239' }}>SEARCH THE ATELIER ARCHIVES</span>
                <button 
                  onClick={() => setIsSearchOpen(false)}
                  style={{ color: '#fff', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  aria-label="Close search"
                >
                  <i className="ph ph-x"></i>
                </button>
              </div>

              {/* Input Box */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <i className="ph ph-magnifying-glass" style={{ position: 'absolute', left: '1.2rem', fontSize: '1.4rem', color: '#8c6239' }}></i>
                <input
                  type="text"
                  placeholder="Search by name, category, material, price, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      executeSearch(searchQuery);
                    } else if (e.key === 'Escape') {
                      setIsSearchOpen(false);
                    }
                  }}
                  autoFocus
                  style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(140, 98, 57, 0.3)',
                    padding: '1.2rem 1.2rem 1.2rem 3.5rem',
                    fontSize: '1.1rem',
                    color: '#fff',
                    fontFamily: 'var(--font-sans)',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    letterSpacing: '0.05em'
                  }}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    style={{ position: 'absolute', right: '1.2rem', color: '#8c6239', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', textTransform: 'uppercase' }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Helpers Grid / Recent Searches */}
              {searchQuery.trim().length < 2 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', marginTop: '1rem' }}>
                  
                  {/* Recent Searches */}
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.2em', color: '#8c6239', textTransform: 'uppercase', marginBottom: '1.2rem' }}>
                      RECENT SEARCHES
                    </h4>
                    {recentSearches.length === 0 ? (
                      <p style={{ color: '#666', fontSize: '0.8rem', fontStyle: 'italic' }}>No recent searches found.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {recentSearches.map((term, index) => (
                          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button 
                              onClick={() => { setSearchQuery(term); }}
                              style={{ color: '#ddd', fontSize: '0.85rem', textAlign: 'left', flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                              <i className="ph ph-clock" style={{ color: '#666' }}></i> {term}
                            </button>
                            <button 
                              onClick={() => removeRecentSearch(term)}
                              style={{ color: '#555', fontSize: '0.8rem' }}
                              aria-label="Remove search"
                            >
                              <i className="ph ph-x"></i>
                            </button>
                          </div>
                        ))}
                        <button 
                          onClick={clearAllRecentSearches}
                          style={{ color: '#8c6239', fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.1em', marginTop: '0.5rem', textTransform: 'uppercase', alignSelf: 'flex-start' }}
                        >
                          Clear History
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Popular Terms */}
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.2em', color: '#8c6239', textTransform: 'uppercase', marginBottom: '1.2rem' }}>
                      POPULAR TERM SUGGESTIONS
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                      {popularSuggestions.map((term, index) => (
                        <button
                          key={index}
                          onClick={() => { setSearchQuery(term); }}
                          style={{
                            padding: '0.5rem 1rem',
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            fontSize: '0.75rem',
                            color: '#ddd',
                            letterSpacing: '0.05em',
                            transition: 'all 0.3s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = 'rgba(140, 98, 57, 0.15)';
                            e.target.style.borderColor = '#8c6239';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'rgba(255, 255, 255, 0.03)';
                            e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                          }}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                
                /* Preview Panel */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em' }}>
                      MATCHING ATELIER DESIGNS ({instantResults.length} DISPLAYED)
                    </span>
                    {instantResults.length > 0 && (
                      <button 
                        onClick={() => executeSearch(searchQuery)}
                        style={{ color: '#fff', fontSize: '0.75rem', borderBottom: '1px solid #8c6239', paddingBottom: '0.1rem', letterSpacing: '0.05em' }}
                      >
                        View All Results →
                      </button>
                    )}
                  </div>

                  {instantResults.length === 0 ? (
                    <div style={{ padding: '3rem 2rem', textAlign: 'center', background: 'rgba(255, 255, 255, 0.01)', border: '1px dashed rgba(255, 255, 255, 0.05)' }}>
                      <p style={{ color: '#999', fontSize: '0.9rem' }}>No blueprint matches found for "{searchQuery}".</p>
                      <p style={{ color: '#666', fontSize: '0.75rem', marginTop: '0.5rem' }}>Try searching by category, material or price point.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      {instantResults.map(p => (
                        <div 
                          key={p.id} 
                          onClick={() => {
                            setIsSearchOpen(false);
                            navigate(`/product/${p.id}`);
                          }}
                          style={{
                            display: 'flex',
                            gap: '1.2rem',
                            padding: '0.8rem',
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.04)',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.borderColor = 'rgba(140, 98, 57, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                          }}
                        >
                          <div style={{ width: '50px', height: '50px', overflow: 'hidden', backgroundColor: '#222' }}>
                            <img src={p.image || '/home/fallback.png'} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: '500', color: '#fff' }}>{highlightText(p.name, searchQuery)}</span>
                            <span style={{ fontSize: '0.7rem', color: '#aaa', marginTop: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              {highlightText(p.category, searchQuery)} {p.material ? `• ${highlightText(p.material, searchQuery)}` : ''}
                            </span>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end' }}>
                            <span style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '600', textTransform: 'uppercase' }}>Price upon Inquiry</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
