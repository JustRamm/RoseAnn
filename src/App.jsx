import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import Home from './pages/Home';
import Bespoke from './pages/Bespoke';
import Collections from './pages/Collections';
import Heritage from './pages/Heritage';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import ProductDetail from './pages/ProductDetail';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ReturnsPolicy from './pages/ReturnsPolicy';
import TermsOfService from './pages/TermsOfService';
import Search from './pages/Search';
import ShippingPolicy from './pages/ShippingPolicy';
import Contact from './pages/Contact';
import CookieConsent from './components/CookieConsent';
import InstallPrompt from './components/InstallPrompt';
import './App.css';

function App() {
  // Skip splash when app is installed as a PWA (standalone or minimal-ui)
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (typeof window.navigator.standalone === 'boolean' && window.navigator.standalone); // iOS Safari

  const [showSplash, setShowSplash] = useState(!isStandalone);

  return (
    <Router>
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        <AppContent />
      )}
    </Router>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const location = useLocation();

  // Static routing parameter redirect handler
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const redirectPath = params.get('p');
    if (redirectPath) {
      const decodedPath = decodeURIComponent(redirectPath).replace(/~and~/g, '&');
      navigate(decodedPath, { replace: true });
    }
  }, [location, navigate]);

  const fetchCounts = async (userId) => {
    if (!userId) {
      setCartCount(0);
      setWishlistCount(0);
      setNotificationCount(0);
      return;
    }
    try {
      // 1. Get Cart quantity sum
      const { data: cartData, error: cartError } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', userId);

      if (!cartError && cartData) {
        const total = cartData.reduce((acc, item) => acc + (item.quantity || 0), 0);
        setCartCount(total);
      } else {
        setCartCount(0);
      }

      // 2. Get Wishlist items count
      const { count: wlCount, error: wlError } = await supabase
        .from('wishlist_items')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (!wlError) {
        setWishlistCount(wlCount || 0);
      } else {
        setWishlistCount(0);
      }

      // 3. Get Unread Notifications count
      const { data: notifs, error: notifError } = await supabase
        .from('notifications')
        .select(`
          id,
          user_id,
          notification_reads(user_id)
        `)
        .or(`user_id.eq.${userId},user_id.is.null`);

      if (!notifError && notifs) {
        const unread = notifs.filter(n => {
          const reads = n.notification_reads || [];
          return !reads.some(r => r.user_id === userId);
        });
        setNotificationCount(unread.length);
      } else {
        setNotificationCount(0);
      }
    } catch (err) {
      console.error('Error fetching counts:', err);
    }
  };

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
        fetchCounts(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
        fetchCounts(session.user.id);
      } else {
        setProfile(null);
        setCartCount(0);
        setWishlistCount(0);
        setNotificationCount(0);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      if (session?.user?.id) {
        fetchCounts(session.user.id);
      }
    };
    window.addEventListener('cart-updated', handleUpdate);
    window.addEventListener('wishlist-updated', handleUpdate);
    window.addEventListener('notifications-updated', handleUpdate);
    return () => {
      window.removeEventListener('cart-updated', handleUpdate);
      window.removeEventListener('wishlist-updated', handleUpdate);
      window.removeEventListener('notifications-updated', handleUpdate);
    };
  }, [session]);

  // Live Sync Interval (Every 30 seconds check for updates)
  useEffect(() => {
    if (!session?.user?.id) return;
    const interval = setInterval(() => {
      fetchCounts(session.user.id);
      window.dispatchEvent(new Event('notifications-updated'));
    }, 30000);
    return () => clearInterval(interval);
  }, [session]);

  // Focus & Visibility Change Listeners
  useEffect(() => {
    const handleFocusRefresh = () => {
      if (session?.user?.id) {
        fetchCounts(session.user.id);
        fetchProfile(session.user.id);
        window.dispatchEvent(new Event('cart-updated'));
        window.dispatchEvent(new Event('wishlist-updated'));
        window.dispatchEvent(new Event('notifications-updated'));
      }
    };
    window.addEventListener('focus', handleFocusRefresh);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleFocusRefresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', handleFocusRefresh);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [session]);

  const fetchProfile = async (userId) => {
    try {
      let { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) throw error;

      if (!data) {
        // Automatically register profile row if it doesn't exist
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (currentSession && currentSession.user.id === userId) {
          const defaultName = currentSession.user.user_metadata?.name || 'Valued Client';
          const defaultEmail = currentSession.user.email;
          const defaultRole = 'client';

          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: userId,
              email: defaultEmail,
              name: defaultName,
              role: defaultRole
            })
            .select()
            .single();

          if (insertError) throw insertError;
          data = newProfile;
        }
      }
      
      setProfile(data);
    } catch (err) {
      console.error('Error loading or initializing user profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = profile?.role === 'admin';
  const showAdminLayout = isAdmin && location.pathname === '/profile';

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className={`app-container ${showAdminLayout ? 'admin-layout' : ''} animate-fade`}>
      {!isOnline && (
        <div className="offline-banner animate-fade">
          <i className="ph ph-plugs"></i>
          <span>YOU ARE CURRENTLY EXPLORING THE ARCHIVE OFFLINE. NETWORK CONNECTION REQUIRED FOR WORKSHOP ORDERS.</span>
        </div>
      )}
      <Navbar isLoggedIn={!!session} profile={profile} cartCount={cartCount} wishlistCount={wishlistCount} notificationCount={notificationCount} />
      
      <div className="main-content-layout">
        <ErrorBoundary>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bespoke" element={<Bespoke profile={profile} />} />
          <Route path="/collections" element={<Collections profile={profile} />} />
          <Route path="/heritage" element={<Heritage />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/search" element={<Search profile={profile} />} />
          <Route path="/product/:id" element={<ProductDetail profile={profile} />} />
          <Route 
            path="/auth" 
            element={session ? (isAdmin ? <Navigate to="/profile" replace /> : <Navigate to="/" replace />) : <Auth onLogin={() => {}} />} 
          />
          <Route 
            path="/profile" 
            element={session ? <Profile session={session} profile={profile} onProfileUpdate={fetchProfile} /> : <Navigate to="/auth" replace />} 
          />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/returns-policy" element={<ReturnsPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </ErrorBoundary>
      </div>
      <CookieConsent />
      <InstallPrompt />
    </div>
  );
}

export default App;
