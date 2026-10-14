import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import CookieConsent from './components/CookieConsent';
import InstallPrompt from './components/InstallPrompt';
import { NotificationProvider } from './components/NotificationProvider';
import { PageSkeleton, ProductDetailSkeleton, CartSkeleton, ProfileSkeleton, ProductCardSkeleton, JournalSkeleton, ArticleSkeleton } from './components/skeletons';
import { getLocalCartCount } from './utils/cartStorage';
import { playNotificationSound } from './utils/audio';
import './App.css';

// Lazy load pages for dynamic code splitting
const Home = lazy(() => import('./pages/Home'));
const Bespoke = lazy(() => import('./pages/Bespoke'));
const Collections = lazy(() => import('./pages/Collections'));
const Heritage = lazy(() => import('./pages/Heritage'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Cart = lazy(() => import('./pages/Cart'));
const Auth = lazy(() => import('./pages/Auth'));
const Profile = lazy(() => import('./pages/Profile'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const Search = lazy(() => import('./pages/Search'));
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const SizeGuide = lazy(() => import('./pages/SizeGuide'));
const Journal = lazy(() => import('./pages/Journal'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  // Skip splash for direct product & journal deep-links (e.g. from WhatsApp/Instagram Story message)
  const isDirectDeepLink = typeof window !== 'undefined' && (/^\/product(\/|$)/.test(window.location.pathname) || /^\/journal(\/|$)/.test(window.location.pathname));
  const [showSplash, setShowSplash] = useState(!isDirectDeepLink);

  return (
    <Router>
      <NotificationProvider>
        {showSplash ? (
          <SplashScreen onFinish={() => setShowSplash(false)} />
        ) : (
          <AppContent />
        )}
      </NotificationProvider>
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
    // Cart quantity from local cart storage (seamless for guests & members)
    setCartCount(getLocalCartCount());

    if (!userId) {
      setWishlistCount(0);
      setNotificationCount(0);
      return;
    }
    try {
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

      // Auto-link any pending custom orders & notifications created before this user signed up
      const userEmail = data?.email || session?.user?.email;
      if (userEmail) {
        claimPendingGuestData(userId, userEmail);
      }
    } catch (err) {
      console.error('Error loading or initializing user profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const claimPendingGuestData = async (userId, userEmail) => {
    if (!userId || !userEmail) return;
    try {
      const cleanEmail = userEmail.trim().toLowerCase();
      // Link custom orders
      await supabase
        .from('custom_orders')
        .update({ user_id: userId })
        .ilike('customer_email', cleanEmail)
        .is('user_id', null);

      // Link notifications
      await supabase
        .from('notifications')
        .update({ user_id: userId })
        .ilike('customer_email', cleanEmail)
        .is('user_id', null);
    } catch (err) {
      console.error('Error auto-linking guest records:', err);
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

  // Request native system notification permissions on login
  useEffect(() => {
    if (session?.user?.id && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, [session]);

  // Supabase Realtime Listener for Native System Notifications
  useEffect(() => {
    if (!session?.user?.id) return;

    const userId = session.user.id;

    const notificationsChannel = supabase
      .channel('pwa-system-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const newNotif = payload.new;
          // Trigger only if broadcast (null user_id) or designated specifically for this user
          if (newNotif.user_id === userId || newNotif.user_id === null) {
            fetchCounts(userId);
            window.dispatchEvent(new Event('notifications-updated'));
            playNotificationSound();

            // Show native mobile/desktop system notification
            if ('Notification' in window && Notification.permission === 'granted') {
              const title = newNotif.title || "Roseann Atelier Update";
              const targetUrl = newNotif.link || (newNotif.type === 'product_upload' ? '/collections' : '/profile?tab=orders');
              const options = {
                body: newNotif.message || "New craftsmanship update from our master jeweler.",
                icon: '/brand/roseann_pwa_icon.png',
                badge: '/brand/O.png',
                vibrate: [120, 60, 120],
                tag: newNotif.id || `notif-${Date.now()}`,
                renotify: true,
                data: {
                  url: targetUrl
                }
              };

              if (navigator.serviceWorker && navigator.serviceWorker.controller) {
                navigator.serviceWorker.ready.then((reg) => {
                  reg.showNotification(title, options);
                });
              } else {
                new Notification(title, options);
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(notificationsChannel);
    };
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



  const isAdmin = profile?.role === 'admin';
  const showAdminLayout = isAdmin && location.pathname === '/profile';

  if (loading) {
    return <PageSkeleton />;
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
            <Route path="/" element={<Suspense fallback={<PageSkeleton />}><Home /></Suspense>} />
            <Route path="/bespoke" element={<Suspense fallback={<PageSkeleton />}><Bespoke profile={profile} /></Suspense>} />
            <Route path="/collections" element={<Suspense fallback={<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2rem', padding: '4rem 2rem' }}>{[1,2,3,4,5,6].map(i => <ProductCardSkeleton key={i} />)}</div>}><Collections profile={profile} /></Suspense>} />
            <Route path="/heritage" element={<Suspense fallback={<PageSkeleton />}><Heritage /></Suspense>} />
            <Route path="/wishlist" element={<Suspense fallback={<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2rem', padding: '4rem 2rem' }}>{[1,2,3,4].map(i => <ProductCardSkeleton key={i} />)}</div>}><Wishlist profile={profile} /></Suspense>} />
            <Route path="/cart" element={<Suspense fallback={<CartSkeleton />}><Cart profile={profile} /></Suspense>} />
            <Route path="/search" element={<Suspense fallback={<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2rem', padding: '4rem 2rem' }}>{[1,2,3,4].map(i => <ProductCardSkeleton key={i} />)}</div>}><Search profile={profile} /></Suspense>} />
            <Route path="/product/:id" element={<Suspense fallback={<ProductDetailSkeleton />}><ProductDetail profile={profile} /></Suspense>} />
            <Route
              path="/auth"
              element={session ? (isAdmin ? <Navigate to="/profile" replace /> : <Navigate to="/" replace />) : <Suspense fallback={<PageSkeleton />}><Auth onLogin={() => {}} /></Suspense>}
            />
            <Route
              path="/profile"
              element={session ? <Suspense fallback={<ProfileSkeleton />}><Profile session={session} profile={profile} onProfileUpdate={fetchProfile} /></Suspense> : <Navigate to="/auth" replace />}
            />
            <Route path="/privacy-policy" element={<Suspense fallback={<PageSkeleton />}><PrivacyPolicy /></Suspense>} />
            <Route path="/terms-of-service" element={<Suspense fallback={<PageSkeleton />}><TermsOfService /></Suspense>} />
            <Route path="/shipping-policy" element={<Suspense fallback={<PageSkeleton />}><ShippingPolicy /></Suspense>} />
            <Route path="/contact" element={<Navigate to="/" replace />} />
            <Route path="/order-success" element={<Suspense fallback={<PageSkeleton />}><OrderSuccess /></Suspense>} />
            <Route path="/size-guide" element={<Suspense fallback={<PageSkeleton />}><SizeGuide /></Suspense>} />
            <Route path="/journal" element={<Suspense fallback={<JournalSkeleton />}><Journal /></Suspense>} />
            <Route path="/journal/:slug" element={<Suspense fallback={<ArticleSkeleton />}><ArticleDetail profile={profile} /></Suspense>} />
            <Route path="*" element={<Suspense fallback={<PageSkeleton />}><NotFound /></Suspense>} />
          </Routes>
        </ErrorBoundary>
      </div>
      <CookieConsent />
      <InstallPrompt />
    </div>
  );
}

export default App;
