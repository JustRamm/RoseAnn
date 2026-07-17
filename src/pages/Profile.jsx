import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { playCancelSound, playNotificationSound } from '../utils/audio';
import { ProfileSkeleton } from '../components/Skeleton';

// Resolve the destination route for a notification
const resolveNotifRoute = (n) => {
  // Prefer explicit link field stored on the notification
  if (n.link) return n.link;

  // Fallback: derive from type
  switch (n.type) {
    case 'product_upload':
      return '/collections';
    case 'broadcast':
      return null; // no specific route for generic broadcasts
    case 'standard':
    default: {
      const msg = (n.message || '').toLowerCase();
      const title = (n.title || '').toLowerCase();
      if (title.includes('order') || msg.includes('order')) return '/profile?tab=orders';
      if (title.includes('custom order') || msg.includes('custom order') || msg.includes('booking')) return '/profile?tab=orders';
      if (title.includes('support') || title.includes('issue') || msg.includes('issue')) return '/profile?tab=orders';
      if (msg.includes('restocked') || msg.includes('catalog')) return '/collections';
      return null;
    }
  }
};

const isVideoUrl = (url) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0];
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(cleanUrl);
};

const Profile = ({ session, profile, onProfileUpdate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab') || 'dashboard';

  const isAdmin = profile?.role === 'admin';

  // SEO: private profile page — noindex
  useEffect(() => {
    const tabLabel = isAdmin ? 'Admin Dashboard' : 'My Profile';
    document.title = `${tabLabel} | Roseann Atelier`;
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex, nofollow';
    return () => { meta.content = 'index, follow'; };
  }, [isAdmin]);


  // State for Personal Info Edit (Clients)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [personalName, setPersonalName] = useState(profile?.name || '');
  const [personalPhone, setPersonalPhone] = useState(profile?.phone || '');
  const [personalBirthday, setPersonalBirthday] = useState(profile?.birthday || '');
  const [saveLoading, setSaveLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const avatarInputRef = useRef(null);

  // Admin Product List State
  const [adminProducts, setAdminProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editPdtName, setEditPdtName] = useState('');
  const [editPdtPrice, setEditPdtPrice] = useState('');
  const [editPdtSpecs, setEditPdtSpecs] = useState('');
  const [editPdtMaterial, setEditPdtMaterial] = useState('');
  const [editPdtTags, setEditPdtTags] = useState('');
  const [editPdtIsNewArrival, setEditPdtIsNewArrival] = useState(false);
  const [editPdtIsBestSeller, setEditPdtIsBestSeller] = useState(false);
  const [editPdtCategory, setEditPdtCategory] = useState('RINGS');
  const [editPdtDesc, setEditPdtDesc] = useState('');
  const [editPdtQuantity, setEditPdtQuantity] = useState('');
  const [editPdtFiles, setEditPdtFiles] = useState([]); // array of File objects (max 6 total with existing)
  const [existingMedia, setExistingMedia] = useState([]); // array of URLs already uploaded
  const [editPdtWeight, setEditPdtWeight] = useState('');
  const [editPdtDimensions, setEditPdtDimensions] = useState('');
  const [editPdtStoneDetails, setEditPdtStoneDetails] = useState('');
  const [editPdtCareInstructions, setEditPdtCareInstructions] = useState('');

  // Shipping Addresses State (Clients)
  const [shippingAddresses, setShippingAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrCountry, setAddrCountry] = useState('United Kingdom');
  const [addrLoading, setAddrLoading] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  // General state for dynamic listings
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [issues, setIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [allWishlistData, setAllWishlistData] = useState([]); // Admin analytics: wishlisted items
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState('total');
  const [productReviews, setProductReviews] = useState([]);
  const [allReviews, setAllReviews] = useState([]); // Admin: all reviews across all products
  const [reviewReplies, setReviewReplies] = useState({}); // Admin: review replies map { [reviewId]: text }
  const [issueReplies, setIssueReplies] = useState({});

  // Expanded card trackers
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Issues reporting modal (For Clients)
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [reportingOrderItem, setReportingOrderItem] = useState(null);
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDesc, setIssueDesc] = useState('');
  const [issueLoading, setIssueLoading] = useState(false);

  // Admin uploader state
  const [newPdtName, setNewPdtName] = useState('');
  const [newPdtPrice, setNewPdtPrice] = useState('');
  const [newPdtDesc, setNewPdtDesc] = useState('');
  const [newPdtSpecs, setNewPdtSpecs] = useState('');
  const [newPdtMaterial, setNewPdtMaterial] = useState('');
  const [newPdtTags, setNewPdtTags] = useState('');
  const [newPdtIsNewArrival, setNewPdtIsNewArrival] = useState(false);
  const [newPdtIsBestSeller, setNewPdtIsBestSeller] = useState(false);
  const [newPdtCategory, setNewPdtCategory] = useState('RINGS');
  const [newPdtQuantity, setNewPdtQuantity] = useState('');
  const [newPdtFiles, setNewPdtFiles] = useState([]); // array of File objects (max 6 total)
  const [newPdtWeight, setNewPdtWeight] = useState('');
  const [newPdtDimensions, setNewPdtDimensions] = useState('');
  const [newPdtStoneDetails, setNewPdtStoneDetails] = useState('');
  const [newPdtCareInstructions, setNewPdtCareInstructions] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

  // Admin stock edit inline state
  const [editingStockId, setEditingStockId] = useState(null);
  const [editStockVal, setEditStockVal] = useState('');

  // Admin Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastLoading, setBroadcastLoading] = useState(false);

  // Admin Pricing state
  const [pricing, setPricing] = useState([]);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [editPriceVal, setEditPriceVal] = useState('');
  const [priceSaveLoading, setPriceSaveLoading] = useState(false);
  const [newPriceId, setNewPriceId] = useState('');
  const [newPriceName, setNewPriceName] = useState('');
  const [newPriceCategory, setNewPriceCategory] = useState('metal');
  const [newPriceVal, setNewPriceVal] = useState('');
  const [newPriceUnit, setNewPriceUnit] = useState('gram');
  const [priceAddLoading, setPriceAddLoading] = useState(false);

  // Client account security states
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session, activeTab]);

  useEffect(() => {
    if (activeTab === 'notifications') {
      playNotificationSound();
    }
  }, [activeTab]);

  useEffect(() => {
    const handleRefresh = () => {
      if (session) {
        loadData(true);
      }
    };
    window.addEventListener('cart-updated', handleRefresh);
    window.addEventListener('wishlist-updated', handleRefresh);
    window.addEventListener('notifications-updated', handleRefresh);
    return () => {
      window.removeEventListener('cart-updated', handleRefresh);
      window.removeEventListener('wishlist-updated', handleRefresh);
      window.removeEventListener('notifications-updated', handleRefresh);
    };
  }, [session]);

  useEffect(() => {
    if (profile) {
      setPersonalName(profile.name || '');
      setPersonalPhone(profile.phone || '');
      setPersonalBirthday(profile.birthday || '');
    }
  }, [profile]);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      if (isAdmin) {
        if (activeTab === 'dashboard' || activeTab === 'orders') {
          // Admin: Load all orders + join customer info & customizations
          const { data: ords } = await supabase
            .from('orders')
            .select(`
              *,
              profile:profiles(email, name),
              order_items(
                *,
                product:products(*),
                customizations(*)
              )
            `)
            .order('created_at', { ascending: false });
          setOrders(ords || []);

          // Fetch all product reviews to map with order items in the admin panel
          const { data: revs } = await supabase
            .from('product_reviews')
            .select('*');
          setProductReviews(revs || []);
        }

        if (activeTab === 'dashboard' || activeTab === 'custom_orders') {
          // Admin: Load all custom orders with customization details joined
          const { data: bks } = await supabase
            .from('custom_orders')
            .select('*, profile:profiles(email, name), customization:customizations(*)')
            .order('booking_date', { ascending: true });
          setBookings(bks || []);
        }

        if (activeTab === 'dashboard' || activeTab === 'issues') {
          // Admin: Load all issues
          const { data: iss } = await supabase
            .from('issues')
            .select('*, profile:profiles(email, name)')
            .order('created_at', { ascending: false });
          setIssues(iss || []);
        }

        if (activeTab === 'dashboard' || activeTab === 'products') {
          // Admin: Load all catalog products (excluding custom bespoke orders)
          const { data: pdts } = await supabase
            .from('products')
            .select('*')
            .neq('stock_status', 'bespoke_only')
            .order('created_at', { ascending: false });
          setAdminProducts(pdts || []);
        }

        if (activeTab === 'reviews') {
          // Admin: Load all reviews with product and user info
          const { data: revs } = await supabase
            .from('product_reviews')
            .select(`
              id,
              rating,
              comment,
              photo_url,
              status,
              admin_reply,
              created_at,
              product_id,
              user_id,
              products(name, image),
              profiles(name, avatar_url)
            `)
            .order('created_at', { ascending: false });
          setAllReviews(revs || []);

          // Populate replies map
          const replies = {};
          revs?.forEach(r => {
            replies[r.id] = r.admin_reply || '';
          });
          setReviewReplies(replies);
        }

        if (activeTab === 'dashboard') {
          // Admin: Load all wishlist entries for analytics
          const { data: wishData } = await supabase
            .from('wishlist_items')
            .select('product_id, product:products(id, name)');
          setAllWishlistData(wishData || []);
        }

        if (activeTab === 'dashboard' || activeTab === 'pricing') {
          const { data: prc } = await supabase
            .from('bespoke_pricing')
            .select('*')
            .order('category', { ascending: true })
            .order('name', { ascending: true });
          setPricing(prc || []);
        }
      } else {
        // Client: Load customer orders
        const { data: ords } = await supabase
          .from('orders')
          .select(`
            *,
            profile:profiles(email, name),
            order_items(
              *,
              product:products(*)
            )
          `)
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });
        setOrders(ords || []);

        // Client: Load shipping addresses
        const { data: addrs } = await supabase
          .from('shipping_addresses')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });
        setShippingAddresses(addrs || []);

        // Client: Load custom orders
        const { data: clientBks } = await supabase
          .from('custom_orders')
          .select('*, customization:customizations(*)')
          .eq('user_id', session.user.id)
          .order('booking_date', { ascending: true });
        setBookings(clientBks || []);

        // Client: Load notifications
        const { data: notifs } = await supabase
          .from('notifications')
          .select(`
            *,
            notification_reads(user_id)
          `)
          .or(`user_id.eq.${session.user.id},user_id.is.null`)
          .order('created_at', { ascending: false });

        setNotifications(notifs || []);

        // Client: Load customer reported issues
        const { data: clientIssues } = await supabase
          .from('issues')
          .select('*, product:products(*)')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });
        setIssues(clientIssues || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard datasets:', err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleDirectAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSaveLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }
      
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const avatarUrl = data.publicUrl;

      const { error } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl
        })
        .eq('id', session.user.id);

      if (error) throw error;
      await onProfileUpdate(session.user.id);
      alert('Avatar portrait updated successfully.');
    } catch (err) {
      console.error('Error uploading avatar:', err.message);
      alert('Failed to upload avatar: ' + err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  // Client profile updates
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      let avatarUrl = profile?.avatar_url || '';

      if (avatarFile) {
        // Upload to bucket 'avatars'
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${session.user.id}-${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, avatarFile);

        if (uploadError) {
          throw uploadError;
        }
        const { data } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);
        avatarUrl = data.publicUrl;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          name: personalName,
          phone: personalPhone,
          birthday: personalBirthday,
          avatar_url: avatarUrl
        })
        .eq('id', session.user.id);

      if (error) throw error;
      await onProfileUpdate(session.user.id);
      setIsEditingProfile(false);
      setAvatarFile(null);
      alert('Profile dossier updated.');
    } catch (err) {
      console.error(err.message);
      alert('Failed to save profile: ' + err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handlePreferenceChange = async (prefField, newValue) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ [prefField]: newValue })
        .eq('id', session.user.id);

      if (error) throw error;
      await onProfileUpdate(session.user.id);
    } catch (err) {
      console.error('Error saving preference setting:', err.message);
    }
  };

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    try {
      setEmailLoading(true);
      const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
      if (error) throw error;
      alert('Email update request sent. Please check your new email address to confirm (if email verification is active in Supabase).');
      setNewEmail('');
    } catch (err) {
      console.error('Email update failed:', err.message);
      alert('Failed to update email: ' + err.message);
    } finally {
      setEmailLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPassword.trim() || newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    try {
      setPasswordLoading(true);
      const { error } = await supabase.auth.updateUser({ password: newPassword.trim() });
      if (error) throw error;
      alert('Secret security password updated successfully.');
      setNewPassword('');
    } catch (err) {
      console.error('Password update failed:', err.message);
      alert('Failed to update password: ' + err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = confirm('Are you absolutely sure you want to permanently delete your Atelier account and archive records? This action is irreversible!');
    if (!confirmation) return;
    
    try {
      setDeleteLoading(true);
      const { error } = await supabase.rpc('delete_own_user');
      if (error) throw error;
      
      // Sign out
      await supabase.auth.signOut();
      alert('Your Atelier identity and records have been deleted.');
      navigate('/');
    } catch (err) {
      console.error('Account deletion failed:', err.message);
      alert('Failed to delete account: ' + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const startEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrLine1(addr.address_line1);
    setAddrLine2(addr.address_line2 || '');
    setAddrCity(addr.city);
    setAddrPostal(addr.postal_code);
    setAddrCountry(addr.country);
    setShowAddressForm(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addrLabel || !addrLine1 || !addrCity || !addrPostal) return;
    setAddrLoading(true);
    try {
      if (editingAddressId) {
        // Edit existing address
        const { error } = await supabase
          .from('shipping_addresses')
          .update({
            label: addrLabel,
            address_line1: addrLine1,
            address_line2: addrLine2,
            city: addrCity,
            postal_code: addrPostal,
            country: addrCountry
          })
          .eq('id', editingAddressId);

        if (error) throw error;
        alert('Shipping destination updated.');
      } else {
        // Insert new address
        const { error } = await supabase
          .from('shipping_addresses')
          .insert({
            user_id: session.user.id,
            label: addrLabel,
            address_line1: addrLine1,
            address_line2: addrLine2,
            city: addrCity,
            postal_code: addrPostal,
            country: addrCountry,
            is_primary: shippingAddresses.length === 0
          });

        if (error) throw error;
        alert('Secured shipping destination added.');
      }

      // Reload addresses
      const { data: addrs } = await supabase
        .from('shipping_addresses')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      setShippingAddresses(addrs || []);

      // Reset Form
      setAddrLabel('');
      setAddrLine1('');
      setAddrLine2('');
      setAddrCity('');
      setAddrPostal('');
      setEditingAddressId(null);
      setShowAddressForm(false);
    } catch (err) {
      console.error('Error saving address:', err.message);
      alert('Failed to save address: ' + err.message);
    } finally {
      setAddrLoading(false);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    if (!confirm('Are you sure you want to delete this shipping destination?')) return;
    try {
      const { error } = await supabase
        .from('shipping_addresses')
        .delete()
        .eq('id', addrId);

      if (error) throw error;
      setShippingAddresses(prev => prev.filter(a => a.id !== addrId));
    } catch (err) {
      console.error('Error deleting address:', err.message);
    }
  };

  const handleUpdateOrderAddress = async (orderId, currentAddress) => {
    const newAddr = prompt("Update shipping destination for this order:", currentAddress);
    if (!newAddr || newAddr.trim() === "") return;
    
    try {
      const { error } = await supabase
        .from('orders')
        .update({ shipping_address: newAddr.trim() })
        .eq('id', orderId);
      
      if (error) throw error;
      alert('Order shipping address updated.');
      loadData(true);
    } catch (err) {
      console.error('Error updating order address:', err.message);
      alert('Failed to update order address: ' + err.message);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const targetOrder = orders.find(o => o.id === orderId);
    if (targetOrder && targetOrder.status !== 'placed' && targetOrder.status !== 'confirmed') {
      alert('Order cannot be cancelled as it has already been shipped or processed.');
      return;
    }
    if (!confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', orderId);
      
      if (error) throw error;
      playCancelSound();
      alert('Order has been cancelled.');
      loadData(true);
    } catch (err) {
      console.error('Error cancelling order:', err.message);
      alert('Failed to cancel order: ' + err.message);
    }
  };

  const handleDownloadReceipt = (order) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const subtotalAmount = order.total_amount - order.shipping_cost;
    const baseExclGst = subtotalAmount / 1.18;
    const gstTotal = subtotalAmount - baseExclGst;

    const itemsRows = order.order_items?.map(item => {
      const price = parseFloat(item.price_at_purchase);
      const exclGst = price / 1.18;
      const itemGst = price - exclGst;
      const totalExcl = exclGst * item.quantity;
      const totalIncl = price * item.quantity;

      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left;">
            <div style="font-weight: bold; color: #1a1a1a;">${item.product?.name || 'Architectural Piece'}</div>
            <div style="font-size: 0.7rem; color: #666;">${item.product?.specs || 'Bespoke Collection Blueprint'}</div>
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${exclGst.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">18%</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${itemGst.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold;">₹${totalIncl.toFixed(2)}</td>
        </tr>
      `;
    }).join('') || '';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt_ORD_${order.id.substring(0,8).toUpperCase()}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Inter:wght@300;400;600;700&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 40px;
            color: #1a1a1a;
            background: #fff;
          }
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            border: 1px solid #eaeaea;
            padding: 40px;
            box-shadow: 0 0 10px rgba(0,0,0,0.02);
          }
          .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .logo-text {
            font-family: 'Cinzel', serif;
            font-size: 1.8rem;
            color: #8c6239;
            letter-spacing: 0.15em;
            margin: 0 0 5px 0;
            font-weight: 700;
          }
          .subtitle {
            font-size: 0.75rem;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: #666;
            margin: 0;
          }
          .meta-title {
            font-size: 1.2rem;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #1a1a1a;
            text-align: right;
            margin: 0 0 10px 0;
          }
          .meta-value {
            font-size: 0.85rem;
            text-align: right;
            color: #555;
            line-height: 1.6;
          }
          .divider {
            border-top: 2px solid #8c6239;
            margin: 20px 0;
          }
          .details-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .details-table td {
            vertical-align: top;
            width: 50%;
            font-size: 0.85rem;
            line-height: 1.6;
          }
          .details-title {
            font-size: 0.7rem;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #8c6239;
            margin-bottom: 8px;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .items-table th {
            background-color: #faf9f6;
            padding: 12px 10px;
            font-size: 0.7rem;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #8c6239;
            border-bottom: 2px solid #eaeaea;
          }
          .summary-table {
            width: 40%;
            margin-left: auto;
            border-collapse: collapse;
            font-size: 0.85rem;
            line-height: 1.8;
          }
          .summary-table td {
            padding: 5px 0;
          }
          .footer {
            margin-top: 60px;
            text-align: center;
            font-size: 0.75rem;
            color: #888;
            border-top: 1px solid #eee;
            padding-top: 20px;
            line-height: 1.6;
          }
          @media print {
            body { padding: 0; }
            .invoice-container { border: none; box-shadow: none; padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <table class="header-table">
            <tr>
              <td>
                <h1 class="logo-text">ROSEANN ATELIER</h1>
                <p class="subtitle">Architectural Jewelry & Haute Design</p>
              </td>
              <td>
                <h2 class="meta-title">TAX INVOICE</h2>
                <div class="meta-value">
                  <strong>Invoice No:</strong> INV-ORD-${order.id.substring(0,8).toUpperCase()}<br/>
                  <strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}<br/>
                  <strong>GSTIN:</strong> 27AAPCR1234M1Z5
                </div>
              </td>
            </tr>
          </table>

          <div class="divider"></div>

          <table class="details-table">
            <tr>
              <td>
                <div class="details-title">ISSUED BY</div>
                <strong>Roseann Atelier Private Ltd.</strong><br/>
                Gothic Arch Chambers, Heritage Square<br/>
                Fort, Mumbai — 400001<br/>
                Maharashtra, India<br/>
                Email: atelier@roseann.com
              </td>
              <td>
                <div class="details-title">SHIPPED TO</div>
                <strong>${order.profile?.name || 'Valued Atelier Client'}</strong><br/>
                ${(order.shipping_address || '').replace(/,/g, '<br/>')}<br/>
                Client Reference: ${order.user_id.substring(0,8).toUpperCase()}
              </td>
            </tr>
          </table>

          <table class="items-table">
            <thead>
              <tr>
                <th style="text-align: left;">Item Description</th>
                <th style="width: 8%; text-align: center;">Qty</th>
                <th style="width: 18%; text-align: right;">Unit Price (Excl. GST)</th>
                <th style="width: 10%; text-align: center;">GST Rate</th>
                <th style="width: 15%; text-align: right;">GST Amount</th>
                <th style="width: 18%; text-align: right;">Total (Incl. GST)</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <table class="summary-table">
            <tr>
              <td>Subtotal (Excl. GST):</td>
              <td style="text-align: right;">₹${(order.total_amount - order.shipping_cost - order.gst_amount).toFixed(2)}</td>
            </tr>
            <tr>
              <td>GST Breakdown (CGST 9% + SGST 9%):</td>
              <td style="text-align: right;">₹${parseFloat(order.gst_amount).toFixed(2)}</td>
            </tr>
            <tr>
              <td>Shipping Charges:</td>
              <td style="text-align: right;">₹${parseFloat(order.shipping_cost).toFixed(2)}</td>
            </tr>
            <tr style="font-weight: bold; border-top: 1px solid #ddd; font-size: 1rem; color: #8c6239;">
              <td style="padding-top: 10px;">Grand Total:</td>
              <td style="padding-top: 10px; text-align: right;">₹${parseFloat(order.total_amount).toFixed(2)}</td>
            </tr>
          </table>

          <div class="footer">
            <p>Thank you for commissioning your architectural creation with Roseann Atelier.</p>
            <p style="font-size: 0.65rem; color: #aaa;">This is a system-generated compliant tax document. No signature required. Subject to terms & conditions of Roseann Atelier.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();

    iframe.contentWindow.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 3000);
    };
  };

  const handleCancelCustomOrder = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this bespoke custom order? This action cannot be undone.')) return;
    try {
      const { error } = await supabase
        .from('custom_orders')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);
      
      if (error) throw error;
      playCancelSound();
      alert('Bespoke custom order has been cancelled.');
      loadData(true);
    } catch (err) {
      console.error('Error cancelling custom order:', err.message);
      alert('Failed to cancel custom order: ' + err.message);
    }
  };


  // Client filing an issue
  const openReportModal = (item) => {
    setReportingOrderItem(item);
    setIssueTitle(`Inquiry regarding ${item.product?.name}`);
    setIssueDesc('');
    setShowIssueModal(true);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!issueDesc) return;
    setIssueLoading(true);
    try {
      const { error } = await supabase
        .from('issues')
        .insert({
          user_id: session.user.id,
          order_id: reportingOrderItem.order_id,
          product_id: reportingOrderItem.product_id,
          title: issueTitle,
          description: issueDesc,
          status: 'open'
        });

      if (error) throw error;
      alert('Issue reported successfully. Administrative technicians will respond shortly.');
      setShowIssueModal(false);
    } catch (err) {
      console.error(err.message);
      alert('Failed to submit report.');
    } finally {
      setIssueLoading(false);
    }
  };

  // Toggle client notification read state
  const handleToggleRead = async (notif, currentIsRead) => {
    if (currentIsRead) return; // Once read, it cannot be marked as unread.
    try {
      const { error } = await supabase
        .from('notification_reads')
        .insert({
          user_id: session.user.id,
          notification_id: notif.id
        });
      if (error) throw error;

      playNotificationSound();

      setNotifications(prev => prev.map(n => {
        if (n.id === notif.id) {
          const reads = [...(n.notification_reads || []), { user_id: session.user.id }];
          return { ...n, notification_reads: reads };
        }
        return n;
      }));

      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error('Error marking notification as read:', err.message);
    }
  };

  // Permanently delete/dismiss notification
  const handleDeleteNotification = async (notif) => {
    try {
      if (notif.user_id === null) {
        await supabase
          .from('notification_reads')
          .upsert({ user_id: session.user.id, notification_id: notif.id }, { onConflict: 'user_id,notification_id' });
      } else {
        await supabase
          .from('notifications')
          .delete()
          .eq('id', notif.id);
      }
      playNotificationSound();
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error('Error deleting notification:', err.message);
    }
  };

  // Admin Actions: Change order status
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const prevOrder = orders.find(o => o.id === orderId);
      const wasCancelled = prevOrder?.status === 'cancelled';

      await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

      // Restore stock if cancelling a previously non-cancelled order
      if (newStatus === 'cancelled' && !wasCancelled && prevOrder?.order_items?.length > 0) {
        for (const item of prevOrder.order_items) {
          if (!item.product_id) continue;

          // Fetch current stock
          const { data: pdt } = await supabase
            .from('products')
            .select('stock_quantity, name')
            .eq('id', item.product_id)
            .single();

          if (pdt) {
            const newQty = (pdt.stock_quantity || 0) + (item.quantity || 1);
            await supabase
              .from('products')
              .update({ stock_quantity: newQty })
              .eq('id', item.product_id);

            // Update admin products list locally
            setAdminProducts(prev => prev.map(p =>
              p.id === item.product_id ? { ...p, stock_quantity: newQty } : p
            ));
          }
        }
      }

      // Notify client of status change
      if (prevOrder?.user_id) {
        const statusMessages = {
          confirmed: 'Your order has been confirmed by our atelier.',
          shipped: 'Your order has been dispatched from our atelier.',
          delivered: 'Your order has been delivered. We hope you love your piece.',
          cancelled: 'Your order has been cancelled. If you have questions, please reach out.'
        };
        if (statusMessages[newStatus]) {
          await supabase.from('notifications').insert({
            user_id: prevOrder.user_id,
            title: `Order ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
            message: statusMessages[newStatus],
            type: 'standard',
            link: '/profile?tab=orders'
          });
        }
      }
    } catch (err) {
      console.error(err.message);
    }
  };


  // Admin Actions: Confirm / cancel bookings
  const handleBookingStatusChange = async (bookingId, newStatus, clientUserId) => {
    try {
      await supabase
        .from('custom_orders')
        .update({ status: newStatus })
        .eq('id', bookingId);
      
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));

      // Notify user
      await supabase
        .from('notifications')
        .insert({
          user_id: clientUserId,
          title: `Custom Order ${newStatus.toUpperCase()}`,
          message: `Your custom order status has been updated to ${newStatus} by our Master Jeweler.`,
          type: 'standard',
          link: '/profile?tab=orders'
        });

      if (newStatus === 'cancelled' || newStatus === 'declined') {
        playCancelSound();
      }
    } catch (err) {
      console.error(err.message);
    }
  };

  const handlePostponeBooking = async (booking) => {
    const newDate = prompt("Enter new scheduled Date (YYYY-MM-DD):", booking.booking_date);
    if (!newDate) return;
    const newTime = prompt("Enter new scheduled Time (e.g. 02:00 PM):", booking.booking_time);
    if (!newTime) return;
    const contactInfo = prompt("Enter contact info / instructions for the client:", "Atelier Desk: +91 9061892761");
    if (!contactInfo) return;

    try {
      // 1. Update custom_orders table in Supabase
      const { error: bookingError } = await supabase
        .from('custom_orders')
        .update({ 
          status: 'postponed',
          postponed_date: newDate,
          postponed_time: newTime,
          contact_info: contactInfo
        })
        .eq('id', booking.id);

      if (bookingError) throw bookingError;

      // Update local state reactively
      setBookings(prev => prev.map(b => b.id === booking.id ? { 
        ...b, 
        status: 'postponed',
        postponed_date: newDate,
        postponed_time: newTime,
        contact_info: contactInfo
      } : b));

      // 2. Dispatch customized notification to this user
      const message = `Your custom order schedule has been updated. New Schedule: ${newDate} at ${newTime}. Contact: ${contactInfo}.`;
      const { error: notifError } = await supabase
        .from('notifications')
        .insert({
          user_id: booking.user_id,
          title: 'Custom Order Rescheduled',
          message: message,
          type: 'standard',
          link: '/profile?tab=orders'
        });

      if (notifError) throw notifError;
      alert('Custom order updated successfully and user notified.');
    } catch (err) {
      console.error('Error postponing booking:', err.message);
      alert('Failed to update custom order: ' + err.message);
    }
  };

  // Admin Actions: Resolve issues
  const handleIssueStatusChange = async (issueId, newStatus) => {
    try {
      await supabase
        .from('issues')
        .update({ status: newStatus })
        .eq('id', issueId);
      
      setIssues(prev => prev.map(i => i.id === issueId ? { ...i, status: newStatus } : i));
    } catch (err) {
      console.error(err.message);
    }
  };

  const handleUpdateIssueCommentState = (issueId, text) => {
    setIssueReplies(prev => ({ ...prev, [issueId]: text }));
  };

  const handleSendIssueResponse = async (issue, replyText) => {
    if (!replyText || replyText.trim() === '') {
      alert('Please enter a response message.');
      return;
    }
    try {
      // 1. Update issue comment in database
      const { error } = await supabase
        .from('issues')
        .update({ admin_comment: replyText.trim() })
        .eq('id', issue.id);

      if (error) throw error;

      // 2. Dispatch notification to client
      const { error: notifError } = await supabase
        .from('notifications')
        .insert({
          user_id: issue.user_id,
          title: 'Support Ticket Response',
          message: `Regarding issue "REF-${issue.id.substring(0,8).toUpperCase()}": ${replyText.trim()}`,
          type: 'standard',
          link: '/profile?tab=orders'
        });

      if (notifError) throw notifError;

      playNotificationSound();

      // 3. Update local state
      setIssues(prev => prev.map(i => i.id === issue.id ? { ...i, admin_comment: replyText.trim() } : i));
      
      // Clear reply state
      setIssueReplies(prev => {
        const next = { ...prev };
        delete next[issue.id];
        return next;
      });

      alert('Administrative response sent successfully to the client.');
    } catch (err) {
      console.error('Error sending issue response:', err.message);
      alert('Failed to send response: ' + err.message);
    }
  };

  // Admin Actions: Upload dynamic product
  const handleProductUpload = async (e) => {
    e.preventDefault();
    if (!newPdtName || !newPdtPrice || !newPdtDesc) return;
    if (!newPdtQuantity || parseInt(newPdtQuantity) < 0) {
      alert('Please enter a valid stock quantity.');
      return;
    }

    if (newPdtFiles.length > 6) {
      alert("A maximum of 6 media files (photos or videos) can be attached.");
      return;
    }

    setUploadLoading(true);

    let imageUrl = null; // no fallback image saved to backend
    let mediaUrls = [];

    try {
      if (newPdtFiles && newPdtFiles.length > 0) {
        for (const file of newPdtFiles) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(filePath, file);

          if (uploadError) {
            throw uploadError;
          }
          
          // Get public URL
          const { data } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);
          mediaUrls.push(data.publicUrl);
        }
        imageUrl = mediaUrls[0];
      }

      // Create product in database
      const { data, error } = await supabase
        .from('products')
        .insert({
          name: newPdtName,
          price: parseFloat(newPdtPrice),
          description: newPdtDesc,
          specs: newPdtSpecs,
          category: newPdtCategory,
          image: imageUrl,
          media: mediaUrls,
          stock_status: 'available',
          stock_quantity: parseInt(newPdtQuantity),
          seller_id: session.user.id,
          material: newPdtMaterial,
          tags: newPdtTags.split(',').map(t => t.trim()).filter(Boolean),
          is_new_arrival: newPdtIsNewArrival,
          is_best_seller: newPdtIsBestSeller,
          weight: newPdtWeight,
          dimensions: newPdtDimensions,
          stone_details: newPdtStoneDetails,
          care_instructions: newPdtCareInstructions
        })
        .select()
        .single();

      if (error) throw error;

      // Broadcast automated notification to notify users
      await supabase
        .from('notifications')
        .insert({
          title: 'New Design Manifested',
          message: `The master artisans have unveiled a new design: "${newPdtName}" inside the ${newPdtCategory} catalog!`,
          type: 'product_upload',
          link: `/product/${data.id}`
        });

      alert(`Successfully published "${newPdtName}" and created user alerts!`);
      // Reset form
      setNewPdtName('');
      setNewPdtPrice('');
      setNewPdtDesc('');
      setNewPdtSpecs('');
      setNewPdtQuantity('');
      setNewPdtMaterial('');
      setNewPdtTags('');
      setNewPdtIsNewArrival(false);
      setNewPdtIsBestSeller(false);
      setNewPdtWeight('');
      setNewPdtDimensions('');
      setNewPdtStoneDetails('');
      setNewPdtCareInstructions('');
      setNewPdtFiles([]);
      loadData(true);
      navigate('/profile?tab=products');
    } catch (err) {
      console.error('Upload failed:', err.message);
      alert('Product creation failed: ' + err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  // Admin Actions: Send Broadcast message
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) return;
    setBroadcastLoading(true);
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({
          title: broadcastTitle,
          message: broadcastMessage,
          type: 'broadcast'
        });

      if (error) throw error;

      alert('Sitewide broadcast notification dispatched.');
      setBroadcastTitle('');
      setBroadcastMessage('');
    } catch (err) {
      console.error(err.message);
      alert('Broadcast dispatch failed.');
    } finally {
      setBroadcastLoading(false);
    }
  };

  const handleUpdatePrice = async (priceId) => {
    setPriceSaveLoading(true);
    try {
      const { error } = await supabase
        .from('bespoke_pricing')
        .update({ price_per_unit: parseFloat(editPriceVal) })
        .eq('id', priceId);
      
      if (error) throw error;
      
      setPricing(prev => prev.map(p => p.id === priceId ? { ...p, price_per_unit: parseFloat(editPriceVal) } : p));
      setEditingPriceId(null);
      alert('Pricing updated successfully.');
    } catch (err) {
      console.error('Error updating price:', err.message);
      alert('Failed to update price: ' + err.message);
    } finally {
      setPriceSaveLoading(false);
    }
  };

  const handleAddPrice = async (e) => {
    e.preventDefault();
    if (!newPriceId || !newPriceName || !newPriceVal) {
      alert('Please fill in all fields.');
      return;
    }
    setPriceAddLoading(true);
    try {
      const { error } = await supabase
        .from('bespoke_pricing')
        .insert({
          id: newPriceId,
          name: newPriceName,
          category: newPriceCategory,
          price_per_unit: parseFloat(newPriceVal),
          unit: newPriceUnit
        });
      
      if (error) throw error;
      
      const { data } = await supabase
        .from('bespoke_pricing')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });
      
      setPricing(data || []);
      setNewPriceId('');
      setNewPriceName('');
      setNewPriceVal('');
      alert('New pricing configuration registered.');
    } catch (err) {
      console.error('Error adding price:', err.message);
      alert('Failed to add price: ' + err.message);
    } finally {
      setPriceAddLoading(false);
    }
  };

  // Admin Actions: Toggle showcase status (limit to 3)
  const handleToggleShowcase = async (product, checked) => {
    if (checked) {
      const currentShowcaseCount = adminProducts.filter(p => p.showcase).length;
      if (currentShowcaseCount >= 3) {
        alert("Maximum limit of 3 showcased products reached. Please toggle off another product first to showcase this one.");
        return;
      }
    }

    try {
      const { error } = await supabase
        .from('products')
        .update({ showcase: checked })
        .eq('id', product.id);

      if (error) throw error;
      
      // Update local state directly for responsive feedback
      setAdminProducts(prev => prev.map(p => p.id === product.id ? { ...p, showcase: checked } : p));
    } catch (err) {
      console.error('Error toggling showcase:', err.message);
      alert('Failed to toggle showcase: ' + err.message);
    }
  };

  // Admin Actions: Start editing a product
  const startEditProduct = (product) => {
    setEditingProduct(product);
    setEditPdtName(product.name || '');
    setEditPdtPrice(product.price ? product.price.toString() : '');
    setEditPdtSpecs(product.specs || '');
    setEditPdtCategory(product.category || 'RINGS');
    setEditPdtDesc(product.description || '');
    setEditPdtQuantity(product.stock_quantity !== undefined ? product.stock_quantity.toString() : '0');
    setEditPdtFiles([]);
    setExistingMedia(product.media || (product.image ? [product.image] : []));
    setEditPdtMaterial(product.material || '');
    setEditPdtTags(product.tags ? product.tags.join(', ') : '');
    setEditPdtIsNewArrival(product.is_new_arrival || false);
    setEditPdtIsBestSeller(product.is_best_seller || false);
    setEditPdtWeight(product.weight || '');
    setEditPdtDimensions(product.dimensions || '');
    setEditPdtStoneDetails(product.stone_details || '');
    setEditPdtCareInstructions(product.care_instructions || '');
  };

  // Admin Actions: Update product details
  const handleProductUpdate = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (existingMedia.length + editPdtFiles.length > 6) {
      alert("A maximum of 6 media files (photos or videos) can be attached in total.");
      return;
    }

    setUploadLoading(true);

    let newlyUploadedUrls = [];

    try {
      if (editPdtFiles && editPdtFiles.length > 0) {
        for (const file of editPdtFiles) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);
          newlyUploadedUrls.push(data.publicUrl);
        }
      }

      const finalMedia = [...existingMedia, ...newlyUploadedUrls];
      const imageUrl = finalMedia[0] || null;

      const { error } = await supabase
        .from('products')
        .update({
          name: editPdtName,
          price: parseFloat(editPdtPrice),
          description: editPdtDesc,
          specs: editPdtSpecs,
          category: editPdtCategory,
          image: imageUrl,
          media: finalMedia,
          stock_quantity: parseInt(editPdtQuantity) || 0,
          material: editPdtMaterial,
          tags: editPdtTags.split(',').map(t => t.trim()).filter(Boolean),
          is_new_arrival: editPdtIsNewArrival,
          is_best_seller: editPdtIsBestSeller,
          weight: editPdtWeight,
          dimensions: editPdtDimensions,
          stone_details: editPdtStoneDetails,
          care_instructions: editPdtCareInstructions
        })
        .eq('id', editingProduct.id);

      if (error) throw error;

      alert(`Successfully updated "${editPdtName}"!`);
      setEditingProduct(null);
      setEditPdtFiles([]);
      setExistingMedia([]);
      loadData(true);
    } catch (err) {
      console.error('Update failed:', err.message);
      alert('Product update failed: ' + err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  // Admin Actions: Delete product
  const handleDeleteProduct = async (productId) => {
    if (!confirm('Are you sure you want to permanently delete this product?')) return;
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;
      alert('Product deleted successfully.');
      loadData(true);
    } catch (err) {
      console.error('Delete failed:', err.message);
      alert('Product deletion failed: ' + err.message);
    }
  };

  // Admin Actions: Inline stock quantity update
  const handleStockUpdate = async (productId) => {
    const qty = parseInt(editStockVal);
    if (isNaN(qty) || qty < 0) {
      alert('Please enter a valid quantity (0 or more).');
      return;
    }
    try {
      const { error } = await supabase
        .from('products')
        .update({ stock_quantity: qty })
        .eq('id', productId);

      if (error) throw error;

      // Update local state
      setAdminProducts(prev => prev.map(p =>
        p.id === productId ? { ...p, stock_quantity: qty } : p
      ));

      // If restocked from 0, fire a notification
      const product = adminProducts.find(p => p.id === productId);
      if (product && product.stock_quantity === 0 && qty > 0) {
        await supabase.from('notifications').insert({
          title: 'Stock Replenished',
          message: `"${product.name}" has been restocked with ${qty} units and is now live in the catalog.`,
          type: 'standard',
          link: `/product/${productId}`
        });
      }

      setEditingStockId(null);
      setEditStockVal('');
    } catch (err) {
      console.error('Stock update failed:', err.message);
      alert('Failed to update stock: ' + err.message);
    }
  };

  // CALCULATE ADMIN ANALYTICS METRICS (For dashboard tab, with timeframe filters)
  const getFilteredData = () => {
    const now = new Date();
    let cutoff = null;
    
    if (analyticsTimeframe === 'monthly') {
      cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (analyticsTimeframe === '6months') {
      cutoff = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    } else if (analyticsTimeframe === 'yearly') {
      cutoff = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    }
    
    const filteredOrders = cutoff 
      ? orders.filter(o => new Date(o.created_at) >= cutoff)
      : orders;
      
    const filteredBookings = cutoff
      ? bookings.filter(b => new Date(b.booking_date) >= cutoff)
      : bookings;
      
    const filteredIssues = cutoff
      ? issues.filter(i => new Date(i.created_at) >= cutoff)
      : issues;
      
    return { filteredOrders, filteredBookings, filteredIssues };
  };

  const { filteredOrders, filteredBookings, filteredIssues } = getFilteredData();

  const totalSales = filteredOrders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? parseFloat(o.total_amount || 0) : 0), 0);
  const pendingBookings = filteredBookings.filter(b => b.status === 'pending').length;
  const openIssues = filteredIssues.filter(i => i.status !== 'resolved').length;
  const activeProductsCount = adminProducts.length;
  const totalOrdersCount = filteredOrders.length;

  // Dynamic sales tracking based on timeframe selection (computed from orders)
  const salesChartData = (() => {
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    if (analyticsTimeframe === 'monthly') {
      // Group by 4 weekly periods for the last 30 days
      const weeks = [
        { label: 'Wk 1', start: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 2', start: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 3', start: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 4', start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), end: now, amount: 0 }
      ];
      
      orders.forEach(o => {
        if (o.status === 'cancelled') return;
        const oDate = new Date(o.created_at);
        weeks.forEach(w => {
          if (oDate >= w.start && oDate <= w.end) {
            w.amount += parseFloat(o.total_amount || 0);
          }
        });
      });
      return weeks.map(w => ({ month: w.label, amount: w.amount }));
    } else {
      // Group by month for 6 months, yearly, or all time
      const salesByMonth = {};
      let cutoff = null;
      if (analyticsTimeframe === '6months') {
        cutoff = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
      } else if (analyticsTimeframe === 'yearly') {
        cutoff = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      }
      
      orders.forEach(o => {
        if (o.status === 'cancelled') return;
        const d = new Date(o.created_at);
        if (!cutoff || d >= cutoff) {
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          if (!salesByMonth[key]) {
            salesByMonth[key] = { month: monthNames[d.getMonth()], amount: 0, sortKey: d.getTime() };
          }
          salesByMonth[key].amount += parseFloat(o.total_amount || 0);
        }
      });
      const sorted = Object.values(salesByMonth).sort((a, b) => a.sortKey - b.sortKey);
      
      if (analyticsTimeframe === '6months') {
        return sorted.length > 0 ? sorted.slice(-6) : [{ month: 'Now', amount: 0 }];
      } else if (analyticsTimeframe === 'yearly') {
        return sorted.length > 0 ? sorted.slice(-12) : [{ month: 'Now', amount: 0 }];
      } else {
        return sorted.length > 0 ? sorted : [{ month: 'Now', amount: 0 }];
      }
    }
  })();

  // Real popular categories (computed from products)
  const categoryColors = { 'RINGS': '#8c6239', 'EARRINGS': '#aa825d', 'PENDANTS': '#d3b293', 'BRACELETS': '#edd6c0' };
  const popularCategories = (() => {
    const catCount = {};
    adminProducts.forEach(p => {
      const cat = (p.category || 'OTHER').toUpperCase();
      catCount[cat] = (catCount[cat] || 0) + 1;
    });
    const total = adminProducts.length || 1;
    return Object.entries(catCount)
      .map(([name, count]) => ({
        name,
        percentage: Math.round((count / total) * 100),
        color: categoryColors[name] || '#cbb89e'
      }))
      .sort((a, b) => b.percentage - a.percentage);
  })();

  // Real wishlisted ranking items (computed from wishlist_items)
  const wishlistedItems = (() => {
    const countMap = {};
    allWishlistData.forEach(w => {
      const pName = w.product?.name || 'Unknown';
      countMap[pName] = (countMap[pName] || 0) + 1;
    });
    return Object.entries(countMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  })();

  // RENDER ADMIN TABS
  const renderAdminDashboard = () => (
    <div className="admin-dashboard-view animate-fade">
      {/* Analytics Filter Header */}
      <div className="dashboard-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', fontWeight: '400', margin: 0 }}>Atelier Analytics</h2>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem', color: '#666' }}>Real-time workshop activity and sales metrics</p>
        </div>
        <div className="timeframe-buttons" style={{ display: 'flex', gap: '0.3rem', background: '#f5f5f3', padding: '0.3rem', borderRadius: '4px' }}>
          {[
            { id: 'monthly', label: 'MONTHLY' },
            { id: '6months', label: '6 MONTHS' },
            { id: 'yearly', label: 'YEARLY' },
            { id: 'total', label: 'TOTAL (ALL TIME)' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setAnalyticsTimeframe(t.id)}
              style={{
                border: 'none',
                background: analyticsTimeframe === t.id ? '#1a1a1a' : 'transparent',
                color: analyticsTimeframe === t.id ? '#fff' : '#666',
                padding: '0.5rem 1rem',
                fontSize: '0.6rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                borderRadius: '3px',
                transition: 'all 0.3s'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">TOTAL WORKSHOP SALES</span>
          <div className="metric-value">₹{totalSales.toLocaleString('en-IN')}</div>
          <span className="metric-sub">
            {analyticsTimeframe === 'monthly' && 'Last 30 days revenue'}
            {analyticsTimeframe === '6months' && 'Last 6 months revenue'}
            {analyticsTimeframe === 'yearly' && 'Last 1 year revenue'}
            {analyticsTimeframe === 'total' && 'All-time cumulative sales'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">PENDING CUSTOM ORDERS</span>
          <div className="metric-value">{pendingBookings}</div>
          <span className="metric-sub">
            {analyticsTimeframe === 'monthly' && 'Requested in last 30 days'}
            {analyticsTimeframe === '6months' && 'Requested in last 6 months'}
            {analyticsTimeframe === 'yearly' && 'Requested in last year'}
            {analyticsTimeframe === 'total' && 'Awaiting validation'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">OPEN CLIENT ISSUES</span>
          <div className="metric-value">{openIssues}</div>
          <span className="metric-sub">
            {analyticsTimeframe === 'monthly' && 'Filed in last 30 days'}
            {analyticsTimeframe === '6months' && 'Filed in last 6 months'}
            {analyticsTimeframe === 'yearly' && 'Filed in last year'}
            {analyticsTimeframe === 'total' && 'Awaiting repair review'}
          </span>
        </div>
        <div className="metric-card">
          <span className="metric-label">ACTIVE PRODUCTS</span>
          <div className="metric-value">{activeProductsCount}</div>
          <span className="metric-sub">Catalog listings in store</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">TOTAL ORDERS</span>
          <div className="metric-value">{totalOrdersCount}</div>
          <span className="metric-sub">
            {analyticsTimeframe === 'monthly' && 'Orders in last 30 days'}
            {analyticsTimeframe === '6months' && 'Orders in last 6 months'}
            {analyticsTimeframe === 'yearly' && 'Orders in last year'}
            {analyticsTimeframe === 'total' && 'All time order count'}
          </span>
        </div>
      </div>

      <div className="analytics-charts-grid">
        {/* CHART 1: SALES DEVELOPMENT */}
        <div className="chart-box">
          <h3>
            {analyticsTimeframe === 'monthly' && 'Weekly Sales (Last 30 Days)'}
            {analyticsTimeframe === '6months' && 'Monthly Sales (Last 6 Months)'}
            {analyticsTimeframe === 'yearly' && 'Monthly Sales (Last Year)'}
            {analyticsTimeframe === 'total' && 'Monthly Sales (All Time)'}
          </h3>
          <div className="chart-wrapper">
            {(() => {
              const maxAmount = Math.max(...salesChartData.map(d => d.amount), 1);
              const chartW = 440;
              const chartH = 150;
              const padL = 50;
              const padT = 20;
              const points = salesChartData.map((d, i) => {
                const x = padL + (i / Math.max(salesChartData.length - 1, 1)) * chartW;
                const y = padT + chartH - (d.amount / maxAmount) * chartH;
                return { x, y, ...d };
              });
              const lineStr = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
              const areaStr = lineStr + ` L ${points[points.length - 1].x} ${padT + chartH} L ${points[0].x} ${padT + chartH} Z`;
              const yLabels = [maxAmount, maxAmount * 0.66, maxAmount * 0.33, 0];
              const yPositions = [padT, padT + chartH * 0.34, padT + chartH * 0.67, padT + chartH];
              const formatK = (v) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v.toFixed(0)}`;
              return (
                <svg viewBox="0 0 500 200" width="100%" height="100%">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8c6239" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#8c6239" stopOpacity="0.0"/>
                    </linearGradient>
                  </defs>
                  {yPositions.map((yp, i) => (
                    <line key={i} x1={padL} y1={yp} x2={padL + chartW} y2={yp} stroke={`rgba(0,0,0,${i === yPositions.length - 1 ? 0.08 : 0.04})`} strokeWidth="1"/>
                  ))}
                  <path d={areaStr} fill="url(#chartGrad)" />
                  <path d={lineStr} fill="none" stroke="#8c6239" strokeWidth="2" />
                  {points.map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r="4" fill="#8c6239" />
                  ))}
                  {points.map((p, i) => (
                    <text key={`xl-${i}`} x={p.x} y={padT + chartH + 18} fontSize="10" fill="#999" textAnchor="middle">{p.month}</text>
                  ))}
                  {yLabels.map((val, i) => (
                    <text key={`yl-${i}`} x={padL - 5} y={yPositions[i] + 3} fontSize="8" fill="#999" textAnchor="end">{formatK(val)}</text>
                  ))}
                </svg>
              );
            })()}
          </div>
        </div>

        <div className="chart-box category-donut-box">
          <h3>Popular Categories</h3>
          <div className="chart-donut-wrapper" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <svg viewBox="0 0 200 200" width="130" height="130">
              <circle cx="100" cy="100" r="70" fill="none" stroke="#eee" strokeWidth="20" />
              {(() => {
                const circumference = 2 * Math.PI * 70; // ~439.82
                let offset = 0;
                return popularCategories.map((cat, idx) => {
                  const dash = (cat.percentage / 100) * circumference;
                  const el = (
                    <circle 
                      key={idx}
                      cx="100" 
                      cy="100" 
                      r="70" 
                      fill="none" 
                      stroke={cat.color} 
                      strokeWidth="20" 
                      strokeDasharray={`${dash} ${circumference}`} 
                      strokeDashoffset={-offset}
                      transform="rotate(-90 100 100)"
                    />
                  );
                  offset += dash;
                  return el;
                });
              })()}
            </svg>
            <div className="donut-legend" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', flex: '1' }}>
              {popularCategories.map((cat, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: '600' }}>
                  <span style={{ width: '10px', height: '10px', backgroundColor: cat.color, borderRadius: '50%', display: 'inline-block' }}></span>
                  <span style={{ color: '#444' }}>{cat.name} ({cat.percentage}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CHART 3: WISHLISTED RANKING */}
        <div className="chart-box wishlist-ranks-box" style={{ gridColumn: '1 / -1' }}>
          <h3>Most Curated (Wishlisted) Items</h3>
          {wishlistedItems.length === 0 ? (
            <p style={{ color: '#999', fontSize: '0.85rem', marginTop: '1rem' }}>No wishlist data available yet.</p>
          ) : (
            <div className="horizontal-ranks-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', marginTop: '1rem' }}>
              {(() => {
                const maxCount = Math.max(...wishlistedItems.map(i => i.count), 1);
                return wishlistedItems.map((item, idx) => (
                  <div key={idx} className="rank-item-row" style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700' }}>
                      <span>{item.name}</span>
                      <span style={{ color: '#8c6239' }}>{item.count} curations</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: '#f2f2f2', width: '100%' }}>
                      <div style={{ height: '100%', backgroundColor: '#8c6239', width: `${(item.count / maxCount) * 100}%`, transition: 'width 1s ease' }}></div>
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderAdminUpload = () => (
    <form className="admin-form-view animate-fade" onSubmit={handleProductUpload}>
      <h3>Publish New Design Blueprint</h3>
      <div className="form-grid">
        <div className="input-group">
          <label>DESIGN NAME</label>
          <input type="text" placeholder="e.g. Column Solitaire" value={newPdtName} onChange={(e) => setNewPdtName(e.target.value)} required />
        </div>
        <div className="input-group">
          <label>BASE PRICE (₹)</label>
          <input type="number" placeholder="8400" value={newPdtPrice} onChange={(e) => setNewPdtPrice(e.target.value)} required />
        </div>
        <div className="input-group">
          <label>SPECS LABEL</label>
          <input type="text" placeholder="e.g. 18K ROSE GOLD • 1.5CT EMERALD CUT" value={newPdtSpecs} onChange={(e) => setNewPdtSpecs(e.target.value)} />
        </div>
        <div className="input-group">
          <label>DESIGN MATERIAL</label>
          <select value={newPdtMaterial} onChange={(e) => setNewPdtMaterial(e.target.value)}>
            <option value="">Select Material</option>
            <option value="Gold">Gold</option>
            <option value="Silver">Silver</option>
            <option value="Platinum">Platinum</option>
            <option value="Rose Gold">Rose Gold</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="input-group">
          <label>SEARCH TAGS (COMMA SEPARATED)</label>
          <input type="text" placeholder="e.g. diamond, engagement, classic, vintage" value={newPdtTags} onChange={(e) => setNewPdtTags(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '2rem', gridColumn: '1 / -1', margin: '0.5rem 0' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
            <input type="checkbox" checked={newPdtIsNewArrival} onChange={(e) => setNewPdtIsNewArrival(e.target.checked)} />
            MARK AS NEW ARRIVAL
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
            <input type="checkbox" checked={newPdtIsBestSeller} onChange={(e) => setNewPdtIsBestSeller(e.target.checked)} />
            MARK AS BEST SELLER
          </label>
        </div>
        <div className="input-group">
          <label>STOCK QUANTITY</label>
          <input
            type="number"
            min="0"
            placeholder="e.g. 5"
            value={newPdtQuantity}
            onChange={(e) => setNewPdtQuantity(e.target.value)}
            required
          />
          <span style={{ fontSize: '0.65rem', color: '#999', marginTop: '0.3rem', display: 'block' }}>Number of units available. Setting to 0 hides the product from the catalog.</span>
        </div>
        <div className="input-group">
          <label>CATELOG CATEGORY</label>
          <select value={newPdtCategory} onChange={(e) => setNewPdtCategory(e.target.value)}>
            <option value="RINGS">RINGS</option>
            <option value="EARRINGS">EARRINGS</option>
            <option value="PENDANTS">PENDANTS</option>
            <option value="BRACELETS">BRACELETS</option>
          </select>
        </div>

        <div className="input-group">
          <label>WEIGHT (e.g. 5.2g)</label>
          <input 
            type="text" 
            value={newPdtWeight} 
            onChange={(e) => setNewPdtWeight(e.target.value)} 
            placeholder="e.g. 5.2g"
          />
        </div>

        <div className="input-group">
          <label>DIMENSIONS (e.g. Width: 4mm)</label>
          <input 
            type="text" 
            value={newPdtDimensions} 
            onChange={(e) => setNewPdtDimensions(e.target.value)} 
            placeholder="e.g. 18mm diameter, 2mm band"
          />
        </div>

        <div className="input-group">
          <label>STONE DETAILS</label>
          <input 
            type="text" 
            value={newPdtStoneDetails} 
            onChange={(e) => setNewPdtStoneDetails(e.target.value)} 
            placeholder="e.g. 1.2ct emerald-cut VVS1 diamond"
          />
        </div>

        <div className="input-group full-width">
          <label>CARE INSTRUCTIONS</label>
          <textarea 
            value={newPdtCareInstructions} 
            onChange={(e) => setNewPdtCareInstructions(e.target.value)} 
            placeholder="e.g. Clean with warm soapy water and a soft brush."
            style={{ minHeight: '60px' }}
          />
        </div>

        <div className="input-group full-width">
          <label>DESIGN NARRATIVE DESCRIPTION</label>
          <textarea placeholder="Describe the structural and gothic parameters of this design..." value={newPdtDesc} onChange={(e) => setNewPdtDesc(e.target.value)} required />
        </div>
        <div className="input-group full-width file-upload">
          <label>ATTACH SCHEMATIC PHOTOS & VIDEOS (MAX 6)</label>
          <input 
            type="file" 
            accept="image/*,video/*" 
            multiple 
            onChange={(e) => {
              const files = Array.from(e.target.files);
              if (newPdtFiles.length + files.length > 6) {
                alert("A maximum of 6 files in total is allowed.");
                return;
              }
              setNewPdtFiles(prev => [...prev, ...files]);
            }} 
          />
          <p className="help-text">Select up to 6 image or video files. The first file will be the primary product cover image.</p>
          
          {newPdtFiles.length > 0 && (
            <div className="selected-files-preview-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
              {newPdtFiles.map((file, index) => {
                const isVideo = file.type.startsWith('video/');
                const previewUrl = isVideo ? null : URL.createObjectURL(file);
                return (
                  <div key={index} className="file-preview-card" style={{ border: '1px solid rgba(0,0,0,0.08)', padding: '0.8rem', background: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
                    <button 
                      type="button" 
                      onClick={() => setNewPdtFiles(prev => prev.filter((_, i) => i !== index))}
                      style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700' }}
                      title="Remove file"
                    >
                      ×
                    </button>
                    <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', overflow: 'hidden' }}>
                      {isVideo ? (
                        <div style={{ color: '#8c6239', textAlign: 'center' }}>
                          <i className="ph ph-video-camera" style={{ fontSize: '1.8rem' }}></i>
                          <div style={{ fontSize: '0.55rem', fontWeight: '700', marginTop: '0.2rem' }}>VIDEO</div>
                        </div>
                      ) : (
                        <img src={previewUrl} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      )}
                    </div>
                    <span style={{ fontSize: '0.6rem', color: '#666', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>{file.name}</span>
                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.2rem' }}>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewPdtFiles(prev => {
                              const next = [...prev];
                              const temp = next[index];
                              next[index] = next[index - 1];
                              next[index - 1] = temp;
                              return next;
                            });
                          }}
                          style={{ border: '1px solid #8c6239', background: '#fff', color: '#8c6239', fontSize: '0.6rem', padding: '0.1rem 0.3rem', cursor: 'pointer' }}
                          title="Move left"
                        >
                          ←
                        </button>
                      )}
                      {index < newPdtFiles.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewPdtFiles(prev => {
                              const next = [...prev];
                              const temp = next[index];
                              next[index] = next[index + 1];
                              next[index + 1] = temp;
                              return next;
                            });
                          }}
                          style={{ border: '1px solid #8c6239', background: '#fff', color: '#8c6239', fontSize: '0.6rem', padding: '0.1rem 0.3rem', cursor: 'pointer' }}
                          title="Move right"
                        >
                          →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <button type="submit" className="btn-primary-auth" disabled={uploadLoading}>
        {uploadLoading ? 'UPLOADING BLUEPRINT...' : 'PUBLISH AND BROADCAST'}
      </button>
    </form>
  );

  const renderAdminOrders = () => (
    <div className="admin-list-view animate-fade">
      <h3>Active Client Orders</h3>
      {orders.length === 0 ? (
        <p className="no-data">No active client orders registered.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const hasCustom = order.order_items?.some(i => i.customizations && i.customizations.length > 0);
            return (
              <div key={order.id} className={`order-card-wrapper ${expandedOrderId === order.id ? 'expanded' : ''}`}>
                <div className="order-summary-card" onClick={() => setExpandedOrderId(prev => prev === order.id ? null : order.id)}>
                  <div className="order-meta">
                    <span className="order-id">ORD-{order.id.substring(0, 8).toUpperCase()}</span>
                    <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="client-meta">
                    <label>CLIENT email</label>
                    <span>{order.profile?.email}</span>
                  </div>
                  <div className="total-meta">
                    <label>INVESTMENT</label>
                    <span className="amount">₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="status-meta">
                    <label>STATUS</label>
                    <select 
                      value={order.status} 
                      onClick={(e) => e.stopPropagation()} 
                      onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                    >
                      <option value="placed">Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                  <div className="tags-meta" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {hasCustom && <span className="custom-badge">CUSTOM ORDER</span>}
                    {order.gift_wrap && (
                      <span className="custom-badge" style={{ backgroundColor: '#8c6239', color: '#fff', border: 'none' }}>🎁 GIFT WRAP</span>
                    )}
                    <i className={`ph ph-caret-down expand-icon ${expandedOrderId === order.id ? 'open' : ''}`}></i>
                  </div>
                </div>

                {expandedOrderId === order.id && (
                  <div className="order-expanded-details animate-fade">
                    <div className="items-header">ORDER PRODUCTS</div>
                    <div className="items-list">
                      {order.order_items?.map((item) => {
                        const userReview = productReviews.find(
                          (r) => r.product_id === item.product_id && r.user_id === order.user_id
                        );
                        return (
                          <div key={item.id} className="order-detail-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                              <img src={item.product?.image || '/diamond_ring_sketch.png'} alt={`${item.product?.name || 'Order Item'} - Gothic Architectural Jewelry Design purchased blueprint`} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                              <div className="item-details" style={{ flex: 1 }}>
                                <h4>{item.product?.name}</h4>
                                <p>{item.product?.specs || 'Bespoke parameters'}</p>
                                <span>Quantity: {item.quantity} × ₹{parseFloat(item.price_at_purchase).toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                            
                            {/* CUSTOMER'S REVIEW DISPLAY */}
                            {userReview && (
                              <div className="item-customer-review" style={{
                                background: '#faf9f6',
                                border: '1px dashed rgba(140, 98, 57, 0.3)',
                                padding: '1.2rem',
                                fontSize: '0.8rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.4rem',
                                width: '100%',
                                boxSizing: 'border-box'
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: '700', color: '#8c6239', letterSpacing: '0.05em', fontSize: '0.65rem' }}>
                                    CUSTOMER ASSESSMENT REGISTERED
                                  </span>
                                  <div style={{ display: 'flex', gap: '0.1rem', color: '#8c6239' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <i 
                                        key={star} 
                                        className={`ph-star ${star <= userReview.rating ? 'ph-fill' : 'ph'}`} 
                                        style={{ fontSize: '0.75rem' }}
                                      ></i>
                                    ))}
                                  </div>
                                </div>
                                <p style={{ margin: 0, fontStyle: 'italic', color: '#444', lineHeight: '1.5' }}>"{userReview.comment || 'No comment provided.'}"</p>
                              </div>
                            )}

                            {/* COLLAPSED CUSTOM DETAILS FOR CUSTOM ORDERS */}
                            {item.customizations && item.customizations.length > 0 && (
                              <div className="item-customization-specs" style={{ width: '100%', boxSizing: 'border-box' }}>
                                <span className="label"><i className="ph ph-wrench"></i> CUSTOM BLUEPRINT SPECIFICATIONS</span>
                                <div className="specs-grid">
                                  <div><label>Foundation:</label> <span>{item.customizations[0].foundation}</span></div>
                                  <div><label>Geometry:</label> <span>{item.customizations[0].geometry}</span></div>
                                  <div><label>Metal:</label> <span>{item.customizations[0].primary_metal}</span></div>
                                  <div><label>Template:</label> <span>{item.customizations[0].template}</span></div>
                                  <div className="full-row"><label>Client narrative:</label> <p>"{item.customizations[0].narrative}"</p></div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="shipping-details">
                      <label>SHIPPING DESTINATION</label>
                      <p>{order.shipping_address}</p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#888', marginTop: '0.5rem', background: '#faf9f6', padding: '0.5rem 1rem', border: '1px solid rgba(0,0,0,0.02)', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                          {order.shipping_cost > 0 && <span>Shipping Cost: ₹{parseFloat(order.shipping_cost).toLocaleString('en-IN')}</span>}
                          {order.gst_amount > 0 && <span>GST component: ₹{parseFloat(order.gst_amount).toLocaleString('en-IN')}</span>}
                        </div>
                        <span style={{ fontWeight: '600' }}>Atelier GSTIN: 27AAPCR1234M1Z5</span>
                      </div>

                      {/* Admin Tracking Input */}
                      <div className="admin-tracking-container" style={{ marginTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1rem' }} onClick={(e) => e.stopPropagation()}>
                        <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Shipping Tracking Number
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input 
                            type="text" 
                            placeholder="Enter Tracking Number (e.g. TRK123456789)" 
                            defaultValue={order.tracking_number || ''}
                            id={`tracking-input-${order.id}`}
                            style={{
                              flex: 1,
                              padding: '0.4rem 0.6rem',
                              fontSize: '0.75rem',
                              border: '1px solid rgba(140, 98, 57, 0.3)',
                              borderRadius: '2px',
                              fontFamily: 'monospace'
                            }}
                          />
                          <button
                            onClick={async (e) => {
                              e.preventDefault();
                              const val = document.getElementById(`tracking-input-${order.id}`).value;
                              try {
                                const { error } = await supabase
                                  .from('orders')
                                  .update({ tracking_number: val })
                                  .eq('id', order.id);
                                if (error) throw error;
                                alert('Tracking number updated successfully.');
                                setOrders(prev => prev.map(o => o.id === order.id ? { ...o, tracking_number: val } : o));
                              } catch (err) {
                                alert('Error updating tracking number: ' + err.message);
                              }
                            }}
                            style={{
                              backgroundColor: '#8c6239',
                              color: '#fff',
                              border: 'none',
                              padding: '0.4rem 1rem',
                              fontSize: '0.65rem',
                              fontWeight: '700',
                              letterSpacing: '0.05em',
                              cursor: 'pointer',
                              textTransform: 'uppercase'
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      {order.gift_wrap && (
                        <div style={{ background: '#faf9f6', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', marginTop: '1rem', fontSize: '0.75rem' }}>
                          <strong style={{ color: '#8c6239', display: 'block', marginBottom: '0.25rem' }}>🎁 GIFT MESSAGE ATTACHED:</strong>
                          <p style={{ margin: 0, fontStyle: 'italic', color: '#444' }}>"{order.gift_message || 'No message provided.'}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderAdminCustomOrders = () => (
    <div className="admin-list-view animate-fade">
      <h3>Active Custom Orders & Inquiries</h3>
      {bookings.length === 0 ? (
        <p className="no-data">No custom orders or bespoke inquiries found.</p>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client Info</th>
                <th>Specifications</th>
                <th>Inquiry Date</th>
                <th>Estimated Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>{booking.profile?.name || 'Valued Client'}</strong>
                    <span className="sub" style={{ display: 'block', marginBottom: '0.5rem' }}>{booking.profile?.email}</span>
                  </td>
                  <td>
                    {booking.customization ? (
                      <div className="booking-customization-preview" style={{ padding: '1rem', background: '#fafafa', border: '1px solid rgba(0,0,0,0.05)', maxWidth: '380px' }}>
                        <span style={{ fontSize: '0.55rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.05em', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                          SPECIFICATIONS: {booking.customization.jewelry_type || 'RING'} (SIZE {booking.customization.chosen_size || 'N/A'})
                        </span>
                        <div style={{ fontSize: '0.75rem', lineHeight: '1.5', color: '#444' }}>
                          <strong>Metal Color:</strong> {booking.customization.primary_metal?.toUpperCase() || 'N/A'}<br />
                          <strong>Core Foundation:</strong> {booking.customization.foundation || 'N/A'}<br />
                          <strong>Weight:</strong> {booking.customization.metal_weight}g<br />
                          <strong>Geometry Cut:</strong> {booking.customization.geometry || 'N/A'}<br />
                          <strong>Template:</strong> {booking.customization.template || 'N/A'}<br />
                          <strong>Design Narrative:</strong> "{booking.customization.narrative || 'None'}"
                        </div>
                        {booking.customization.reference_image && (
                          <div style={{ marginTop: '0.6rem' }}>
                            <span style={{ fontSize: '0.55rem', fontWeight: '700', color: '#8c6239', display: 'block', marginBottom: '0.3rem', letterSpacing: '0.05em' }}>REFERENCE SCHEMA:</span>
                            <a href={booking.customization.reference_image} target="_blank" rel="noreferrer" style={{ width: '80px', height: '80px', border: '1px solid rgba(0,0,0,0.08)', display: 'block', background: '#fff' }}>
                              <img src={booking.customization.reference_image} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                            </a>
                          </div>
                        )}
                        {booking.customization.reference_images && Array.isArray(booking.customization.reference_images) && booking.customization.reference_images.length > 1 && (
                          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                            {booking.customization.reference_images.map((img, idx) => (
                              <a key={idx} href={img} target="_blank" rel="noreferrer" style={{ width: '35px', height: '35px', border: '1px solid rgba(0,0,0,0.05)', display: 'block' }}>
                                <img src={img} alt="Ref" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: '#999', fontSize: '0.75rem' }}>No customization data</span>
                    )}
                  </td>
                  <td>
                    {new Date(booking.booking_date).toLocaleDateString()}
                    {booking.status === 'postponed' && booking.postponed_date && (
                      <div style={{ fontSize: '0.7rem', color: '#8c6239', fontWeight: '700', marginTop: '0.3rem' }}>
                        RESCHEDULED: {new Date(booking.postponed_date).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: '600', color: '#8c6239' }}>
                    ₹{(booking.customization?.calculated_price || 15000).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td>
                    <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                    {booking.status === 'postponed' && booking.contact_info && (
                      <div style={{ fontSize: '0.65rem', color: '#666', marginTop: '0.3rem', whiteSpace: 'normal', maxWidth: '150px' }}>
                        Instructions: {booking.contact_info}
                      </div>
                    )}
                  </td>
                  <td>
                    {(booking.status === 'pending' || booking.status === 'postponed') && (
                      <div className="action-buttons" style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                        <button className="confirm" onClick={() => handleBookingStatusChange(booking.id, 'confirmed', booking.user_id)}>APPROVE</button>
                        <button className="confirm" style={{ backgroundColor: '#8c6239' }} onClick={() => handlePostponeBooking(booking)}>RESCHEDULE</button>
                        <button className="cancel" onClick={() => handleBookingStatusChange(booking.id, 'cancelled', booking.user_id)}>DECLINE</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderAdminIssues = () => (
    <div className="admin-list-view animate-fade">
      <h3>Active Customer Issues</h3>
      {issues.length === 0 ? (
        <p className="no-data">No reported issues currently open.</p>
      ) : (
        <div className="issues-list">
          {issues.map((issue) => {
            const activeReplyText = issueReplies[issue.id] !== undefined ? issueReplies[issue.id] : (issue.admin_comment || '');
            return (
              <div key={issue.id} className={`issue-card ${issue.status}`} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid rgba(0,0,0,0.08)', padding: '1.5rem', background: '#fff', marginBottom: '1.5rem' }}>
                <header className="issue-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '0.8rem' }}>
                  <div>
                    <span className="issue-status-badge">{issue.status}</span>
                    <h4 style={{ margin: '0.4rem 0 0 0', fontSize: '1rem', fontWeight: '600' }}>{issue.title}</h4>
                  </div>
                  <div className="issue-actions">
                    <select 
                      value={issue.status} 
                      onChange={(e) => handleIssueStatusChange(issue.id, e.target.value)}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', fontFamily: 'var(--font-sans)', border: '1px solid rgba(0,0,0,0.15)', background: '#fff' }}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                </header>
                <p className="issue-description" style={{ fontSize: '0.85rem', color: '#444', lineHeight: '1.6', margin: '0.5rem 0' }}>"{issue.description}"</p>
                
                {/* ADMINISTRATIVE RESPONSE INPUT & LOG */}
                <div className="admin-reply-box" style={{ background: '#faf9f6', padding: '1rem', border: '1px dashed rgba(140, 98, 57, 0.2)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239' }}>
                    OFFICIAL ATELIER RESPONSE
                  </label>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <textarea
                      placeholder="Write response message..."
                      value={activeReplyText}
                      onChange={(e) => handleUpdateIssueCommentState(issue.id, e.target.value)}
                      style={{
                        flex: 1,
                        border: '1px solid rgba(0,0,0,0.1)',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.8rem',
                        minHeight: '50px',
                        fontFamily: 'var(--font-sans)',
                        resize: 'vertical',
                        background: '#fff',
                        outline: 'none'
                      }}
                    />
                    <button
                      onClick={() => handleSendIssueResponse(issue, activeReplyText)}
                      style={{
                        background: 'var(--text-dark)',
                        color: 'white',
                        border: 'none',
                        padding: '0.6rem 1rem',
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        transition: 'background 0.3s'
                      }}
                      onMouseEnter={(e) => e.target.style.background = 'var(--accent-color)'}
                      onMouseLeave={(e) => e.target.style.background = 'var(--text-dark)'}
                    >
                      SEND
                    </button>
                  </div>
                </div>

                <footer className="issue-card-footer" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#999', marginTop: '0.5rem', borderTop: '1px solid rgba(0,0,0,0.03)', paddingTop: '0.8rem' }}>
                  <span>Client: {issue.profile?.email}</span>
                  <span>Report Reference: {issue.id.substring(0,8).toUpperCase()}</span>
                </footer>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderAdminBroadcast = () => (
    <form className="admin-form-view animate-fade" onSubmit={handleSendBroadcast}>
      <h3>Dispatch Sitewide Broadcast Announcement</h3>
      <p className="intro">Sends an instant push notification alert to all registered profiles currently logged in.</p>
      <div className="form-grid">
        <div className="input-group full-width">
          <label>ANNOUNCEMENT TITLE</label>
          <input type="text" placeholder="e.g. Atelier Summer Lockout Period" value={broadcastTitle} onChange={(e) => setBroadcastTitle(e.target.value)} required />
        </div>
        <div className="input-group full-width">
          <label>BROADCAST MESSAGE TEXT</label>
          <textarea placeholder="Write announcement details..." value={broadcastMessage} onChange={(e) => setBroadcastMessage(e.target.value)} required />
        </div>
      </div>
      <button type="submit" className="btn-primary-auth" disabled={broadcastLoading}>
        {broadcastLoading ? 'DISPATCHING...' : 'DISPATCH BROADCAST'}
      </button>
    </form>
  );

  const renderAdminPricing = () => (
    <div className="admin-list-view animate-fade">
      <div className="section-header" style={{ border: 'none', padding: '0', marginBottom: '2rem' }}>
        <h3>Atelier Live Index Pricing</h3>
        <p className="no-data" style={{ fontStyle: 'normal', color: '#666', marginTop: '0.5rem' }}>
          Configure live rates for metal foundations, stone geometry options, and jewelry framing setups.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '3rem', alignItems: 'start' }}>
        {/* Pricing List Table */}
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item Configuration</th>
                <th>Category</th>
                <th>Rate (₹)</th>
                <th>Unit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pricing.map((p) => {
                const isEditing = editingPriceId === p.id;
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                      <span className="sub" style={{ fontSize: '0.6rem', letterSpacing: '0.05em' }}>ID: {p.id}</span>
                    </td>
                    <td style={{ textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: '700', color: '#8c6239' }}>
                      {p.category}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editPriceVal}
                          onChange={(e) => setEditPriceVal(e.target.value)}
                          style={{
                            width: '100px',
                            padding: '0.4rem',
                            border: '1px solid #8c6239',
                            outline: 'none',
                            fontSize: '0.9rem',
                            fontFamily: 'inherit'
                          }}
                          autoFocus
                        />
                      ) : (
                        <span style={{ fontWeight: '600' }}>₹{parseFloat(p.price_per_unit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                      )}
                    </td>
                    <td style={{ textTransform: 'lowercase', fontSize: '0.75rem', color: '#666' }}>
                      per {p.unit}
                    </td>
                    <td>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleUpdatePrice(p.id)}
                            disabled={priceSaveLoading}
                            style={{
                              background: '#efe',
                              color: '#3a3',
                              border: 'none',
                              padding: '0.4rem 0.8rem',
                              fontSize: '0.65rem',
                              fontWeight: '700',
                              cursor: 'pointer'
                            }}
                          >
                            SAVE
                          </button>
                          <button
                            onClick={() => setEditingPriceId(null)}
                            style={{
                              background: '#fee',
                              color: '#a33',
                              border: 'none',
                              padding: '0.4rem 0.8rem',
                              fontSize: '0.65rem',
                              fontWeight: '700',
                              cursor: 'pointer'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPriceId(p.id);
                            setEditPriceVal(p.price_per_unit);
                          }}
                          style={{
                            background: 'none',
                            border: '1px solid rgba(0,0,0,0.1)',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.65rem',
                            fontWeight: '700',
                            color: '#8c6239',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          EDIT
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Pricing Option Form */}
        <form className="admin-form-view" onSubmit={handleAddPrice} style={{ padding: '2.5rem', width: '100%' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: '1.5rem' }}>Register New Option</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="input-group">
              <label>UNIQUE IDENTIFIER (ID)</label>
              <input
                type="text"
                placeholder="e.g. metal_14k_gold"
                value={newPriceId}
                onChange={(e) => setNewPriceId(e.target.value)}
                required
                style={{ fontSize: '0.8rem', padding: '0.8rem' }}
              />
            </div>
            <div className="input-group">
              <label>OPTION NAME</label>
              <input
                type="text"
                placeholder="e.g. 14K Gold"
                value={newPriceName}
                onChange={(e) => setNewPriceName(e.target.value)}
                required
                style={{ fontSize: '0.8rem', padding: '0.8rem' }}
              />
            </div>
            <div className="input-group">
              <label>CATEGORY</label>
              <select
                value={newPriceCategory}
                onChange={(e) => setNewPriceCategory(e.target.value)}
                style={{ fontSize: '0.8rem', padding: '0.8rem' }}
              >
                <option value="metal">Metal</option>
                <option value="stone">Stone / Geometry</option>
                <option value="type">Jewelry Frame Type</option>
                <option value="other">Other Cost / Markup</option>
              </select>
            </div>
            <div className="input-group">
              <label>PRICE RATE (₹)</label>
              <input
                type="number"
                placeholder="e.g. 4200"
                value={newPriceVal}
                onChange={(e) => setNewPriceVal(e.target.value)}
                required
                style={{ fontSize: '0.8rem', padding: '0.8rem' }}
              />
            </div>
            <div className="input-group">
              <label>UNIT</label>
              <select
                value={newPriceUnit}
                onChange={(e) => setNewPriceUnit(e.target.value)}
                style={{ fontSize: '0.8rem', padding: '0.8rem' }}
              >
                <option value="gram">Per Gram</option>
                <option value="piece">Per Piece</option>
              </select>
            </div>
            <button type="submit" className="btn-primary-auth" style={{ marginTop: '1rem', padding: '1rem' }} disabled={priceAddLoading}>
              {priceAddLoading ? 'REGISTERING...' : 'REGISTER OPTION'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Admin Actions: Delete a review
  const handleDeleteReview = async (reviewId, productName, reviewerName) => {
    if (!confirm(`Delete review by ${reviewerName} for "${productName}"? This cannot be undone.`)) return;
    try {
      const { error } = await supabase
        .from('product_reviews')
        .delete()
        .eq('id', reviewId);
      if (error) throw error;
      setAllReviews(prev => prev.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error('Delete review failed:', err.message);
      alert('Failed to delete review: ' + err.message);
    }
  };

  const handleApproveReview = async (reviewId) => {
    try {
      const { error } = await supabase
        .from('product_reviews')
        .update({ status: 'approved' })
        .eq('id', reviewId);
      if (error) throw error;
      setAllReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status: 'approved' } : r));
      alert('Review approved successfully.');
    } catch (err) {
      console.error('Approve review failed:', err.message);
      alert('Failed to approve review: ' + err.message);
    }
  };

  const handleRejectReview = async (reviewId) => {
    try {
      const { error } = await supabase
        .from('product_reviews')
        .update({ status: 'rejected' })
        .eq('id', reviewId);
      if (error) throw error;
      setAllReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status: 'rejected' } : r));
      alert('Review rejected successfully.');
    } catch (err) {
      console.error('Reject review failed:', err.message);
      alert('Failed to reject review: ' + err.message);
    }
  };

  const handleSaveReply = async (reviewId) => {
    const replyText = reviewReplies[reviewId] || '';
    try {
      const { error } = await supabase
        .from('product_reviews')
        .update({ admin_reply: replyText.trim() })
        .eq('id', reviewId);
      if (error) throw error;
      setAllReviews(prev => prev.map(r => r.id === reviewId ? { ...r, admin_reply: replyText.trim() } : r));
      alert('Reply saved successfully.');
    } catch (err) {
      console.error('Save reply failed:', err.message);
      alert('Failed to save reply: ' + err.message);
    }
  };

  const renderAdminReviews = () => (
    <div className="admin-list-view animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h3>Customer Reviews Moderation</h3>
        <p className="no-data" style={{ fontStyle: 'normal', color: '#666', marginTop: '0.5rem' }}>
          {allReviews.length} total review{allReviews.length !== 1 ? 's' : ''} across all products. Only verified purchasers can submit reviews.
        </p>
      </div>

      {allReviews.length === 0 ? (
        <p className="no-data">No reviews submitted yet.</p>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product & Customer</th>
                <th>Rating & Date</th>
                <th>Comment & Photo</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th>Atelier Reply</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allReviews.map((rev) => (
                <tr key={rev.id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div style={{ width: '40px', height: '40px', overflow: 'hidden', background: '#faf9f6', border: '1px solid rgba(0,0,0,0.05)', flexShrink: 0 }}>
                          <img src={rev.products?.image || '/diamond_ring_sketch.png'} alt={rev.products?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{rev.products?.name || 'Unknown Product'}</span>
                          <span style={{ fontSize: '0.6rem', color: '#999' }}>ID: {rev.product_id?.substring(0,8)}...</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {rev.profiles?.avatar_url ? (
                          <img src={rev.profiles.avatar_url} alt="" style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#faf9f6', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(0,0,0,0.08)', color: '#8c6239', fontWeight: '700', fontSize: '0.55rem' }}>
                            {(rev.profiles?.name || 'V').substring(0, 1).toUpperCase()}
                          </div>
                        )}
                        <span style={{ fontSize: '0.75rem', color: '#555' }}>{rev.profiles?.name || 'Verified Customer'}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', gap: '0.1rem', color: '#8c6239' }}>
                        {[1,2,3,4,5].map(star => (
                          <i key={star} className={`ph-star ${star <= rev.rating ? 'ph-fill' : 'ph'}`} style={{ fontSize: '0.75rem' }}></i>
                        ))}
                      </div>
                      <span style={{ fontSize: '0.7rem', color: '#8c6239', fontWeight: '700' }}>{rev.rating} / 5</span>
                      <span style={{ fontSize: '0.65rem', color: '#888' }}>{new Date(rev.created_at).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '280px' }}>
                      <p style={{ fontSize: '0.78rem', color: '#444', margin: 0, lineHeight: '1.5', fontStyle: 'italic' }}>
                        "{rev.comment || 'No comment provided.'}"
                      </p>
                      {rev.photo_url && (
                        <div style={{ width: '60px', height: '60px', border: '1px solid rgba(0,0,0,0.08)', overflow: 'hidden', cursor: 'pointer' }} onClick={() => window.open(rev.photo_url, '_blank')}>
                          <img src={rev.photo_url} alt="Review attachment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span 
                      style={{
                        display: 'inline-block',
                        fontSize: '0.55rem',
                        fontWeight: '700',
                        letterSpacing: '0.08em',
                        padding: '0.25rem 0.6rem',
                        textTransform: 'uppercase',
                        borderRadius: '2px',
                        backgroundColor: rev.status === 'approved' ? 'rgba(76,175,80,0.1)' : rev.status === 'rejected' ? 'rgba(244,67,54,0.1)' : 'rgba(255,193,7,0.1)',
                        color: rev.status === 'approved' ? '#4caf50' : rev.status === 'rejected' ? '#f44336' : '#ffc107',
                        border: `1px solid ${rev.status === 'approved' ? '#4caf50' : rev.status === 'rejected' ? '#f44336' : '#ffc107'}`
                      }}
                    >
                      {rev.status || 'PENDING'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '200px' }}>
                      <textarea
                        value={reviewReplies[rev.id] ?? ''}
                        onChange={(e) => setReviewReplies(prev => ({ ...prev, [rev.id]: e.target.value }))}
                        placeholder="Type official atelier response..."
                        rows={2}
                        style={{
                          width: '100%',
                          padding: '0.4rem',
                          fontSize: '0.75rem',
                          fontFamily: 'var(--font-sans)',
                          border: '1px solid rgba(0,0,0,0.12)',
                          outline: 'none',
                          resize: 'vertical'
                        }}
                      />
                      <button
                        onClick={() => handleSaveReply(rev.id)}
                        style={{
                          alignSelf: 'flex-start',
                          fontSize: '0.55rem',
                          fontWeight: '700',
                          letterSpacing: '0.08em',
                          background: 'none',
                          border: '1px solid var(--accent-color)',
                          color: 'var(--accent-color)',
                          padding: '0.25rem 0.6rem',
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                        onMouseEnter={(e) => { e.target.style.backgroundColor = 'rgba(140, 98, 57, 0.05)'; }}
                        onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; }}
                      >
                        SAVE REPLY
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {rev.status !== 'approved' && (
                        <button
                          style={{ background: 'rgba(76,175,80,0.08)', color: '#4caf50', border: '1px solid #4caf50', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.05em', padding: '0.35rem 0.7rem', cursor: 'pointer' }}
                          onClick={() => handleApproveReview(rev.id)}
                        >
                          APPROVE
                        </button>
                      )}
                      {rev.status !== 'rejected' && (
                        <button
                          style={{ background: 'rgba(244,67,54,0.08)', color: '#f44336', border: '1px solid #f44336', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.05em', padding: '0.35rem 0.7rem', cursor: 'pointer' }}
                          onClick={() => handleRejectReview(rev.id)}
                        >
                          REJECT
                        </button>
                      )}
                      <button
                        className="cancel"
                        style={{ background: 'rgba(0,0,0,0.02)', color: '#666', border: '1px solid rgba(0,0,0,0.1)', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.05em', padding: '0.35rem 0.7rem', cursor: 'pointer' }}
                        onClick={() => handleDeleteReview(rev.id, rev.products?.name, rev.profiles?.name)}
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderAdminProducts = () => (

    <div className="admin-list-view animate-fade">
      <div className="section-header" style={{ border: 'none', padding: '0', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
        <div>
          <h3>Design Blueprints & Showcase</h3>
          <p className="no-data" style={{ fontStyle: 'normal', color: '#666', marginTop: '0.5rem' }}>
            Manage the active product catalog. Mark exactly 3 designs as featured showcase items for "The Master's Archive" vault.
          </p>
        </div>
        <button 
          onClick={() => navigate('/profile?tab=upload')}
          style={{
            background: '#1a1a1a',
            color: '#fff',
            border: 'none',
            padding: '0.8rem 1.5rem',
            fontSize: '0.7rem',
            fontWeight: '700',
            letterSpacing: '0.15em',
            cursor: 'pointer',
            textTransform: 'uppercase',
            transition: 'background-color 0.3s',
            whiteSpace: 'nowrap'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#333'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#1a1a1a'}
        >
          ADD NEW
        </button>
      </div>

      {adminProducts.length === 0 ? (
        <p className="no-data">No product blueprints registered. Upload one to start.</p>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Specs & Description</th>
                <th>Price</th>
                <th style={{ textAlign: 'center' }}>Stock</th>
                <th style={{ textAlign: 'center' }}>Showcase (Max 3)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminProducts.map((pdt) => (
                <tr key={pdt.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div style={{ width: '60px', height: '60px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#faf9f6', flexShrink: 0 }}>
                        <img src={pdt.image || '/diamond_ring_sketch.png'} alt={pdt.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                      </div>
                      <strong>{pdt.name}</strong>
                    </div>
                  </td>
                  <td><span className="notif-type-tag">{pdt.category}</span></td>
                  <td>
                    <div style={{ fontSize: '0.8rem', color: '#666', fontWeight: '500' }}>{pdt.specs || 'N/A'}</div>
                    <p style={{ fontSize: '0.75rem', color: '#888', margin: '0.3rem 0 0 0', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pdt.description}
                    </p>
                  </td>
                  <td><strong>₹{parseFloat(pdt.price).toLocaleString('en-IN')}</strong></td>
                  {/* Inline Stock Editor */}
                  <td style={{ textAlign: 'center', minWidth: '120px' }}>
                    {editingStockId === pdt.id ? (
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', justifyContent: 'center' }}>
                        <input
                          type="number"
                          min="0"
                          value={editStockVal}
                          onChange={(e) => setEditStockVal(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleStockUpdate(pdt.id); if (e.key === 'Escape') { setEditingStockId(null); setEditStockVal(''); } }}
                          style={{ width: '60px', padding: '0.3rem 0.5rem', border: '1px solid #8c6239', fontSize: '0.8rem', textAlign: 'center' }}
                          autoFocus
                        />
                        <button onClick={() => handleStockUpdate(pdt.id)} style={{ background: '#8c6239', color: '#fff', border: 'none', padding: '0.3rem 0.6rem', fontSize: '0.65rem', cursor: 'pointer', fontWeight: '700' }}>✓</button>
                        <button onClick={() => { setEditingStockId(null); setEditStockVal(''); }} style={{ background: '#f0f0f0', color: '#666', border: 'none', padding: '0.3rem 0.6rem', fontSize: '0.65rem', cursor: 'pointer', fontWeight: '700' }}>✕</button>
                      </div>
                    ) : (
                      <div
                        onClick={() => { setEditingStockId(pdt.id); setEditStockVal(pdt.stock_quantity?.toString() || '0'); }}
                        title="Click to edit stock"
                        style={{
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.3rem 0.8rem',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          background: pdt.stock_quantity === 0 ? 'rgba(217,83,79,0.12)' : pdt.stock_quantity <= 3 ? 'rgba(240,173,78,0.15)' : 'rgba(140,98,57,0.1)',
                          color: pdt.stock_quantity === 0 ? '#d9534f' : pdt.stock_quantity <= 3 ? '#b8860b' : '#8c6239',
                          border: `1px solid ${pdt.stock_quantity === 0 ? 'rgba(217,83,79,0.3)' : pdt.stock_quantity <= 3 ? 'rgba(240,173,78,0.4)' : 'rgba(140,98,57,0.2)'}`
                        }}
                      >
                        <i className={`ph ${pdt.stock_quantity === 0 ? 'ph-warning' : 'ph-package'}`} style={{ fontSize: '0.75rem' }}></i>
                        {pdt.stock_quantity === 0 ? 'OUT OF STOCK' : `${pdt.stock_quantity} units`}
                        <i className="ph ph-pencil-simple" style={{ fontSize: '0.65rem', opacity: 0.6 }}></i>
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <label className="switch-toggle-wrapper" style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px' }}>
                        <input 
                          type="checkbox" 
                          checked={pdt.showcase} 
                          onChange={(e) => handleToggleShowcase(pdt, e.target.checked)}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span className={`switch-slider ${pdt.showcase ? 'active' : ''}`} style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: pdt.showcase ? '#8c6239' : '#ccc',
                          transition: '.4s',
                          borderRadius: '24px'
                        }}>
                          <span className="switch-knob" style={{
                            position: 'absolute',
                            content: '""',
                            height: '16px',
                            width: '16px',
                            left: pdt.showcase ? '28px' : '4px',
                            bottom: '4px',
                            backgroundColor: 'white',
                            transition: '.4s',
                            borderRadius: '50%'
                          }}></span>
                        </span>
                      </label>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons" style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="confirm" style={{ background: '#f5f5f5', color: '#1a1a1a' }} onClick={() => startEditProduct(pdt)}>EDIT</button>
                      <button className="cancel" style={{ background: 'rgba(217, 83, 79, 0.08)', color: '#d9534f' }} onClick={() => handleDeleteProduct(pdt.id)}>DELETE</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // CLIENT LAYOUT VIEWS
  const renderClientLayout = () => {
    if (activeTab === 'notifications') {
      return (
        <div className="client-notifications-tab animate-fade">
          {notifications.length === 0 ? (
            <div className="no-notifs">
              <i className="ph ph-compass-draw"></i>
              <p>No transmissions currently registered under this identity.</p>
            </div>
          ) : (
            <div className="notifs-list">
              {notifications.map(n => {
                const isRead = n.notification_reads?.some(r => r.user_id === session.user.id);
                return (
                  <div key={n.id} className={`notif-card ${n.type} ${isRead ? 'read' : 'unread'}`}>
                    <div className="notif-read-checkbox-wrapper">
                      {isRead ? (
                        <i className="ph ph-check-circle" style={{ fontSize: '1.25rem', color: '#8c6239' }} title="Read"></i>
                      ) : (
                        <input 
                          type="checkbox" 
                          id={`notif-check-${n.id}`}
                          checked={false} 
                          onChange={() => handleToggleRead(n, false)} 
                          title="Mark as Read"
                        />
                      )}
                    </div>
                    <div
                      className="notif-content"
                      onClick={async () => {
                        if (!isRead) await handleToggleRead(n, false);
                        const route = resolveNotifRoute(n);
                        if (route) navigate(route);
                      }}
                      style={{ cursor: resolveNotifRoute(n) ? 'pointer' : 'default' }}
                      title={resolveNotifRoute(n) ? 'Click to view' : undefined}
                    >
                      <div className="notif-meta-row">
                        <span className="notif-type-tag">{n.type.toUpperCase()}</span>
                        <span className="notif-date">{new Date(n.created_at).toLocaleDateString()} at {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {resolveNotifRoute(n) && (
                          <span className="notif-nav-hint"><i className="ph ph-arrow-right" /></span>
                        )}
                      </div>
                      <h4>{n.title}</h4>
                      <p>{n.message}</p>
                    </div>
                    <button className="btn-dismiss-trash" onClick={() => handleDeleteNotification(n)} title="Delete Notification">
                      <i className="ph ph-trash"></i>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    const completionScore = (() => {
      let score = 0;
      if (profile?.name) score += 25;
      if (profile?.phone) score += 25;
      if (profile?.birthday) score += 25;
      if (profile?.avatar_url) score += 25;
      return score;
    })();

    return (
      <div className="profile-container animate-fade">
        <div className="profile-main-content">
          {/* HIDDEN FILE INPUT FOR INSTANT UPLOAD */}
          <input 
            type="file" 
            ref={avatarInputRef} 
            style={{ display: 'none' }} 
            accept="image/*" 
            onChange={handleDirectAvatarUpload} 
          />

          {/* DOSSIER HEADER SUMMARY CARD */}
          <div className="dossier-summary-card">
            {/* AVATAR WITH INTERACTIVE HOVER */}
            <div className="dossier-avatar-container" onClick={() => avatarInputRef.current?.click()}>
              <div className="dossier-avatar-wrapper">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name || 'Client Portrait'} className="dossier-avatar-img" />
                ) : (
                  <div className="dossier-avatar-placeholder">
                    <i className="ph ph-user-focus"></i>
                    <span>ADD PORTRAIT</span>
                  </div>
                )}
                <div className="avatar-hover-overlay">
                  <i className="ph ph-camera"></i>
                  <span>UPLOAD</span>
                </div>
              </div>
              <button className="edit-avatar-icon-btn" title="Upload Portrait" onClick={(e) => { e.stopPropagation(); avatarInputRef.current?.click(); }}>
                <i className="ph ph-pencil-simple-line"></i>
              </button>
            </div>

            {/* BRIEF & COMPLETION METRICS */}
            <div className="dossier-brief-container">
              <div className="dossier-brief-header">
                <div className="dossier-meta-info">
                  <span className="dossier-tag">CLIENT IDENTITY DOSSIER</span>
                  <h2 className="dossier-name-heading">
                    {profile?.name || 'Valued Client'}
                    <button className="edit-dossier-inline-btn" onClick={() => setIsEditingProfile(prev => !prev)} title="Edit Profile Details">
                      <i className={isEditingProfile ? "ph ph-x-circle" : "ph ph-note-pencil"}></i>
                    </button>
                  </h2>
                  <span className="dossier-email">{profile?.email}</span>
                </div>

                {/* COMPLETION GAUGE */}
                <div className="completion-gauge-wrapper">
                  <div className="completion-percentage">{completionScore}%</div>
                  <span className="completion-label">DOSSIER COMPLETION</span>
                </div>
              </div>

              {/* PROGRESS BAR & CHECKLIST */}
              <div className="completion-progress-section">
                <div className="progress-track">
                  <div className="progress-bar" style={{ width: `${completionScore}%` }}></div>
                </div>
                <div className="completion-checklist">
                  <div className={`check-item ${profile?.name ? 'done' : ''}`}>
                     <i className={profile?.name ? "ph ph-check-circle" : "ph ph-circle"}></i>
                     <span>LEGAL NAME</span>
                  </div>
                  <div className={`check-item ${profile?.phone ? 'done' : ''}`}>
                     <i className={profile?.phone ? "ph ph-check-circle" : "ph ph-circle"}></i>
                     <span>PHONE LINE</span>
                  </div>
                  <div className={`check-item ${profile?.birthday ? 'done' : ''}`}>
                     <i className={profile?.birthday ? "ph ph-check-circle" : "ph ph-circle"}></i>
                     <span>NATAL ANNIVERSARY</span>
                  </div>
                  <div className={`check-item ${profile?.avatar_url ? 'done' : ''}`}>
                     <i className={profile?.avatar_url ? "ph ph-check-circle" : "ph ph-circle"}></i>
                     <span>PORTRAIT AVATAR</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PERSONAL INFORMATION DETAILS OR FORM */}
          <section className="dossier-section">
            <div className="section-header">
              <h2 className="section-title">Personal Details</h2>
              <button className="edit-btn" onClick={() => setIsEditingProfile(prev => !prev)}>
                {isEditingProfile ? 'CANCEL' : 'EDIT FIELDS'}
              </button>
            </div>
            
            {isEditingProfile ? (
              <form className="edit-profile-form" onSubmit={handleProfileSave}>
                <div className="info-grid">
                  <div className="info-box input">
                    <label>LEGAL NAME</label>
                    <input type="text" value={personalName} onChange={(e) => setPersonalName(e.target.value)} required />
                  </div>
                  <div className="info-box input">
                    <label>ATELIER ID (EMAIL)</label>
                    <input type="email" value={profile?.email || ''} disabled style={{ opacity: 0.5 }} />
                  </div>
                  <div className="info-box input">
                    <label>CONTACT PHONE</label>
                    <input type="text" value={personalPhone} onChange={(e) => setPersonalPhone(e.target.value)} />
                  </div>
                  <div className="info-box input">
                    <label>NATAL ANNIVERSARY</label>
                    <input type="text" value={personalBirthday} onChange={(e) => setPersonalBirthday(e.target.value)} placeholder="September 14, 1992" />
                  </div>
                </div>
                <button type="submit" className="btn-save" disabled={saveLoading}>
                  {saveLoading ? 'SAVING SCHEMATICS...' : 'SAVE DOSSIER'}
                </button>
              </form>
            ) : (
              <div className="info-grid">
                <div className="info-box clickable-info" onClick={() => setIsEditingProfile(true)}>
                  <label>LEGAL NAME</label>
                  <div className="value">
                    <span>{profile?.name || 'Valued Client'}</span>
                    <i className="ph ph-note-pencil edit-icon-hint"></i>
                  </div>
                </div>
                <div className="info-box">
                  <label>EMAIL ADDRESS</label>
                  <div className="value">{profile?.email}</div>
                </div>
                <div className="info-box clickable-info" onClick={() => setIsEditingProfile(true)}>
                  <label>CONTACT PHONE</label>
                  <div className="value">
                    <span>{profile?.phone || 'None Registered'}</span>
                    <i className="ph ph-note-pencil edit-icon-hint"></i>
                  </div>
                </div>
                <div className="info-box clickable-info" onClick={() => setIsEditingProfile(true)}>
                  <label>NATAL ANNIVERSARY</label>
                  <div className="value">
                    <span>{profile?.birthday || 'None Registered'}</span>
                    <i className="ph ph-note-pencil edit-icon-hint"></i>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* DOSSIER SECURITY & ACCOUNT CONTROL */}
          <section className="dossier-section animate-fade">
            <div className="section-header">
              <h2 className="section-title">Account Security & Settings</h2>
            </div>
            
            <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
              {/* CHANGE EMAIL */}
              <form onSubmit={handleChangeEmail} style={{ border: '1px solid rgba(0,0,0,0.06)', padding: '2rem', background: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.12em', fontWeight: '700', color: '#8c6239', margin: 0, textTransform: 'uppercase' }}>
                  UPDATE EMAIL ADDRESS
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', color: '#888', letterSpacing: '0.05em' }}>NEW EMAIL ADDRESS</label>
                  <input 
                    type="email" 
                    value={newEmail} 
                    onChange={(e) => setNewEmail(e.target.value)} 
                    placeholder="new.email@example.com" 
                    required 
                    style={{ width: '100%', padding: '0.8rem', fontSize: '0.8rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', outline: 'none' }}
                  />
                </div>
                <button type="submit" className="btn-save" style={{ alignSelf: 'flex-start', fontSize: '0.65rem', padding: '0.8rem 1.6rem', background: 'var(--text-dark)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '700', letterSpacing: '0.1em' }} disabled={emailLoading}>
                  {emailLoading ? 'UPDATING...' : 'UPDATE EMAIL'}
                </button>
              </form>

              {/* CHANGE PASSWORD */}
              <form onSubmit={handleChangePassword} style={{ border: '1px solid rgba(0,0,0,0.06)', padding: '2rem', background: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h4 style={{ fontSize: '0.75rem', letterSpacing: '0.12em', fontWeight: '700', color: '#8c6239', margin: 0, textTransform: 'uppercase' }}>
                  UPDATE PASSWORD
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: '700', color: '#888', letterSpacing: '0.05em' }}>NEW PASSWORD</label>
                  <input 
                    type="password" 
                    value={newPassword} 
                    onChange={(e) => setNewPassword(e.target.value)} 
                    placeholder="Min 6 characters" 
                    required 
                    style={{ width: '100%', padding: '0.8rem', fontSize: '0.8rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', outline: 'none' }}
                  />
                </div>
                <button type="submit" className="btn-save" style={{ alignSelf: 'flex-start', fontSize: '0.65rem', padding: '0.8rem 1.6rem', background: 'var(--text-dark)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: '700', letterSpacing: '0.1em' }} disabled={passwordLoading}>
                  {passwordLoading ? 'UPDATING...' : 'UPDATE PASSWORD'}
                </button>
              </form>
            </div>

            {/* DELETE ACCOUNT */}
            <div style={{ border: '1px solid rgba(217,83,79,0.15)', padding: '2rem', background: 'rgba(217,83,79,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '4rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <h4 style={{ fontSize: '0.8rem', letterSpacing: '0.05em', fontWeight: '700', color: '#d9534f', margin: 0, textTransform: 'uppercase' }}>
                  PERMANENT DELETION OF IDENTITY
                </h4>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#777', lineHeight: '1.5' }}>
                  Archiving your legal registration will delete all purchase records, customisation bookings, and reviews permanently.
                </p>
              </div>
              <button 
                type="button"
                onClick={handleDeleteAccount}
                style={{
                  background: '#d9534f',
                  color: '#fff',
                  border: 'none',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  letterSpacing: '0.1em',
                  padding: '0.8rem 1.5rem',
                  cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#c9302c'}
                onMouseLeave={(e) => e.target.style.background = '#d9534f'}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'TERMINATING ACCOUNT...' : 'TERMINATE ACCOUNT'}
              </button>
            </div>
          </section>

          {/* SECURED DESTINATIONS */}
          <section className="dossier-section animate-fade">
            <div className="section-header">
              <h2 className="section-title">Secured Destinations</h2>
              <button className="add-btn" onClick={() => {
                if (showAddressForm) {
                  setEditingAddressId(null);
                  setAddrLabel('');
                  setAddrLine1('');
                  setAddrLine2('');
                  setAddrCity('');
                  setAddrPostal('');
                  setAddrCountry('United Kingdom');
                }
                setShowAddressForm(prev => !prev);
              }}>
                <i className={showAddressForm ? "ph ph-minus" : "ph ph-plus"}></i>
              </button>
            </div>

            {showAddressForm && (
              <form onSubmit={handleSaveAddress} style={{ background: '#fafafa', padding: '2rem', border: '1px solid rgba(0,0,0,0.05)', marginBottom: '2.5rem' }}>
                <h4 style={{ fontSize: '0.8rem', letterSpacing: '0.1em', fontWeight: '700', color: '#8c6239', marginBottom: '1.5rem' }}>
                  {editingAddressId ? 'EDIT DESTINATION SCHEMATICS' : 'REGISTER NEW DESTINATION'}
                </h4>
                <div className="info-grid" style={{ marginBottom: '1.5rem' }}>
                  <div className="info-box input">
                    <label>ADDRESS LABEL (E.G., HOME / OFFICE)</label>
                    <input type="text" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="LONDON RESIDENCE" required />
                  </div>
                  <div className="info-box input">
                    <label>POSTAL / ZIP CODE</label>
                    <input type="text" value={addrPostal} onChange={(e) => setAddrPostal(e.target.value)} placeholder="SW1X 8PG" required />
                  </div>
                  <div className="info-box input" style={{ gridColumn: '1 / -1' }}>
                    <label>ADDRESS LINE 1</label>
                    <input type="text" value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} placeholder="42 Belgrave Square" required />
                  </div>
                  <div className="info-box input" style={{ gridColumn: '1 / -1' }}>
                    <label>ADDRESS LINE 2 (OPTIONAL)</label>
                    <input type="text" value={addrLine2} onChange={(e) => setAddrLine2(e.target.value)} placeholder="Knightsbridge" />
                  </div>
                  <div className="info-box input">
                    <label>CITY</label>
                    <input type="text" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="London" required />
                  </div>
                  <div className="info-box input">
                    <label>COUNTRY</label>
                    <input type="text" value={addrCountry} onChange={(e) => setAddrCountry(e.target.value)} required />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn-save" style={{ flex: '1' }} disabled={addrLoading}>
                    {editingAddressId ? (addrLoading ? 'UPDATING...' : 'UPDATE ADDRESS') : (addrLoading ? 'REGISTERING...' : 'REGISTER ADDRESS')}
                  </button>
                  {editingAddressId && (
                    <button type="button" className="btn-save" style={{ background: '#666', flex: '0.3' }} onClick={() => {
                      setEditingAddressId(null);
                      setAddrLabel('');
                      setAddrLine1('');
                      setAddrLine2('');
                      setAddrCity('');
                      setAddrPostal('');
                      setAddrCountry('United Kingdom');
                      setShowAddressForm(false);
                    }}>
                      CANCEL
                    </button>
                  )}
                </div>
              </form>
            )}

            {shippingAddresses.length === 0 ? (
              <p className="no-orders-msg" style={{ marginBottom: '2.5rem' }}>No shipping destinations registered.</p>
            ) : (
              <div className="destinations-grid animate-fade" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '4rem' }}>
                {shippingAddresses.map(addr => (
                  <div key={addr.id} className={`destination-card ${addr.is_primary ? 'primary' : ''}`} style={{ border: addr.is_primary ? '1px solid rgba(140, 98, 57, 0.2)' : '1px solid rgba(0,0,0,0.05)', padding: '2rem', background: '#fff', position: 'relative' }}>
                    {addr.is_primary && <div className="card-tag" style={{ position: 'absolute', top: '1rem', right: '1rem', fontSize: '0.55rem', letterSpacing: '0.05em', fontWeight: '700', color: '#8c6239', background: 'rgba(140, 98, 57, 0.05)', padding: '0.3rem 0.6rem' }}>PRIMARY</div>}
                    <div className="dest-header" style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.7rem', letterSpacing: '0.1em', fontWeight: '700', color: '#999', marginBottom: '1.5rem' }}>
                      <i className="ph ph-house"></i>
                      <span>{addr.label.toUpperCase()}</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', lineHeight: '1.8', color: '#444', fontWeight: '500' }}>
                      {addr.address_line1}<br />
                      {addr.address_line2 && <>{addr.address_line2}<br /></>}
                      {addr.city}, {addr.postal_code}<br />
                      {addr.country}
                    </p>
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem' }}>
                      <button onClick={() => startEditAddress(addr)} style={{ background: 'none', border: 'none', color: '#8c6239', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0' }}>
                        <i className="ph ph-note-pencil"></i> EDIT
                      </button>
                      <button onClick={() => handleDeleteAddress(addr.id)} style={{ background: 'none', border: 'none', color: '#d9534f', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0' }}>
                        <i className="ph ph-trash"></i> DELETE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ORDER HISTORY SCREEN WITH REPORT ISSUE */}
          <section className="dossier-section">
            <div className="section-header">
              <h2 className="section-title">Order History & Archives</h2>
            </div>
            {orders.length === 0 ? (
              <p className="no-orders-msg">No structural archives under this account.</p>
            ) : (
              <div className="orders-history-list">
                {orders.map(order => (
                  <div key={order.id} className="client-order-card">
                    <div className="order-header-row">
                      <div>
                        <span className="order-hash">ORD-{order.id.substring(0,8).toUpperCase()}</span>
                        <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                        {order.gift_wrap && (
                          <span style={{ marginLeft: '1rem', background: 'rgba(140, 98, 57, 0.1)', color: '#8c6239', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', border: '1px solid rgba(140, 98, 57, 0.3)', borderRadius: '2px' }}>
                            🎁 GIFT WRAP
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="amount-payed">₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</span>
                        <span className={`status-pill ${order.status}`}>{order.status}</span>
                      </div>
                    </div>

                    {/* ORDER TRACKING STEPPER */}
                    {order.status === 'cancelled' ? (
                      <div style={{ margin: '1rem 0', padding: '1.2rem', background: 'rgba(217, 83, 79, 0.03)', border: '1px solid rgba(217, 83, 79, 0.15)', borderRadius: '2px', color: '#d9534f', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <i className="ph ph-x-circle" style={{ fontSize: '1.25rem' }}></i>
                        <span style={{ fontWeight: '500', letterSpacing: '0.02em' }}>This order has been cancelled. If this was done in error or you require refund details, please contact Support.</span>
                      </div>
                    ) : (
                      <div className="order-tracking-stepper" style={{ margin: '1.5rem 0', padding: '1rem 0', borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: '0.5rem' }}>
                          {/* Connecting Line */}
                          <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '12.5%',
                            right: '12.5%',
                            height: '2px',
                            backgroundColor: '#e0e0e0',
                            zIndex: 1,
                            transform: 'translateY(-50%)'
                          }} />
                          
                          {/* Active Progress Line */}
                          {(() => {
                            const statuses = ['placed', 'confirmed', 'shipped', 'delivered'];
                            const currentIndex = statuses.indexOf(order.status);
                            let widthPercent = 0;
                            if (currentIndex > 0) {
                              widthPercent = (currentIndex / (statuses.length - 1)) * 75;
                            }
                            return (
                              <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '12.5%',
                                width: `${widthPercent}%`,
                                height: '2px',
                                backgroundColor: '#8c6239',
                                zIndex: 1,
                                transform: 'translateY(-50%)',
                                transition: 'width 0.4s ease'
                              }} />
                            );
                          })()}

                          {/* Steps */}
                          {['placed', 'confirmed', 'shipped', 'delivered'].map((step, idx) => {
                            const statuses = ['placed', 'confirmed', 'shipped', 'delivered'];
                            const currentIndex = statuses.indexOf(order.status);
                            const isCompleted = idx <= currentIndex;
                            const isActive = idx === currentIndex;
                            
                            return (
                              <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, width: '25%' }}>
                                <div style={{
                                  width: isActive ? '26px' : '18px',
                                  height: isActive ? '26px' : '18px',
                                  borderRadius: '50%',
                                  backgroundColor: isCompleted ? '#8c6239' : '#fff',
                                  border: `2px solid ${isCompleted ? '#8c6239' : '#e0e0e0'}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.3s ease',
                                  boxShadow: isActive ? '0 0 0 4px rgba(140, 98, 57, 0.25)' : 'none',
                                  color: '#fff',
                                  fontSize: '10px'
                                }}>
                                  {isCompleted && idx < currentIndex ? (
                                    <i className="ph ph-check" style={{ fontSize: '10px' }}></i>
                                  ) : (
                                    isActive && <div style={{ width: '6px', height: '6px', backgroundColor: '#fff', borderRadius: '50%' }}></div>
                                  )}
                                </div>
                                <span style={{
                                  marginTop: '0.5rem',
                                  fontSize: '0.6rem',
                                  fontWeight: isActive ? '700' : '500',
                                  letterSpacing: '0.08em',
                                  textTransform: 'uppercase',
                                  color: isActive ? '#8c6239' : (isCompleted ? '#444' : '#aaa'),
                                  textAlign: 'center'
                                }}>
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ACTIVE SHIPPING TRACKING */}
                    {order.tracking_number && order.status !== 'cancelled' && (
                      <div style={{ 
                        margin: '1rem 0 1.5rem 0', 
                        padding: '1rem 1.2rem', 
                        background: '#faf9f6', 
                        border: '1px solid rgba(140, 98, 57, 0.15)', 
                        borderRadius: '2px', 
                        fontSize: '0.75rem', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem'
                      }}>
                        <div>
                          <span style={{ color: '#8c6239', fontWeight: '700', letterSpacing: '0.08em', display: 'block', fontSize: '0.55rem', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                            SHIPMENT TRACKING REGISTERED
                          </span>
                          <span style={{ fontFamily: 'monospace', color: '#1a1a1a', fontSize: '0.8rem', fontWeight: '700' }}>
                            {order.tracking_number}
                          </span>
                        </div>
                        <a 
                          href={`https://www.delhivery.com/track/package/${order.tracking_number}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{
                            backgroundColor: '#8c6239',
                            color: '#fff',
                            textDecoration: 'none',
                            padding: '0.4rem 1rem',
                            fontSize: '0.6rem',
                            fontWeight: '700',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            borderRadius: '2px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            border: '1px solid #8c6239'
                          }}
                        >
                          <i className="ph ph-truck"></i> Track package
                        </a>
                      </div>
                    )}
                    
                    <div className="order-products-listing">
                      {order.order_items?.map(item => (
                        <div key={item.id} className="order-product-row">
                          <img src={item.product?.image || '/diamond_ring_sketch.png'} alt={`${item.product?.name || 'Order Item'} - Gothic Architectural Jewelry Design purchased blueprint`} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                          <div className="pdt-specs-col">
                            <h4>{item.product?.name}</h4>
                            <p>{item.product?.specs || 'Bespoke Blueprint'}</p>
                            <span>Quantity: {item.quantity}</span>
                          </div>
                          
                          {/* REPORT ISSUE BUTTON */}
                          {order.status === 'delivered' && (
                            <button className="btn-report-issue" onClick={() => openReportModal(item)}>
                              <i className="ph ph-warning-circle"></i> REPORT ISSUE
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.gift_wrap && (
                      <div className="gift-message-display" style={{ background: '#faf9f6', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', marginTop: '1rem', fontSize: '0.75rem', textAlign: 'left' }}>
                        <strong style={{ color: '#8c6239', display: 'block', marginBottom: '0.25rem' }}>🎁 GIFT MESSAGE:</strong>
                        <p style={{ margin: 0, fontStyle: 'italic', color: '#444' }}>"{order.gift_message || 'No message provided.'}"</p>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#888', marginTop: '0.8rem', background: '#faf9f6', padding: '0.6rem 1rem', border: '1px solid rgba(0,0,0,0.02)', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', gap: '1.5rem' }}>
                        {order.shipping_cost > 0 && <span>Shipping Cost: ₹{parseFloat(order.shipping_cost).toLocaleString('en-IN')}</span>}
                        {order.gst_amount > 0 && <span>GST Component: ₹{parseFloat(order.gst_amount).toLocaleString('en-IN')}</span>}
                      </div>
                      <span style={{ fontWeight: '600' }}>Atelier GSTIN: 27AAPCR1234M1Z5</span>
                    </div>

                    {/* ORDER ACTIONS */}
                    <div className="order-actions-row" style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1.5rem', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => handleDownloadReceipt(order)} 
                        style={{ background: 'none', border: 'none', color: '#8c6239', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0' }}
                      >
                        <i className="ph ph-download-simple"></i> DOWNLOAD RECEIPT (PDF)
                      </button>
                      
                      {order.status !== 'shipped' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <>
                          <button 
                            onClick={() => handleUpdateOrderAddress(order.id, order.shipping_address)} 
                            style={{ background: 'none', border: 'none', color: '#8c6239', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0' }}
                          >
                            <i className="ph ph-note-pencil"></i> EDIT SHIPPING DESTINATION
                          </button>
                          <button 
                            onClick={() => handleCancelOrder(order.id)} 
                            style={{ background: 'none', border: 'none', color: '#d9534f', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0' }}
                          >
                            <i className="ph ph-x-circle"></i> CANCEL ORDER
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* CUSTOM ORDERS */}
          <section className="dossier-section animate-fade">
            <div className="section-header">
              <h2 className="section-title">Bespoke Custom Orders</h2>
            </div>
            {bookings.length === 0 ? (
              <p className="no-orders-msg" style={{ marginBottom: '2.5rem' }}>No bespoke custom order requests registered under this identity.</p>
            ) : (
              <div className="client-bookings-list" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '4rem' }}>
                {bookings.map((booking) => (
                  <div key={booking.id} className={`client-booking-card ${booking.status}`} style={{ border: '1px solid rgba(0,0,0,0.05)', padding: '2rem', background: '#fff', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <span style={{ fontSize: '0.6rem', letterSpacing: '0.15em', fontWeight: '700', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
                          {booking.type === 'custom_order' ? 'Bespoke Custom Order' : booking.type === 'atelier_visit' ? 'Showroom Visit' : 'Digital Zoom'}
                        </span>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', margin: '0 0 0.4rem 0', fontWeight: '400' }}>
                          Submitted: {new Date(booking.booking_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </h4>
                        {booking.booking_time && booking.booking_time !== 'N/A' && (
                          <span style={{ fontSize: '0.8rem', color: '#666', display: 'block', fontWeight: '500' }}>
                            Requested Slot: {booking.booking_time}
                          </span>
                        )}
                      </div>
                      <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                    </div>

                    {booking.status === 'postponed' && (
                      <div className="postponed-callout" style={{ background: 'rgba(140, 98, 57, 0.04)', borderLeft: '3px solid #8c6239', padding: '1.5rem', marginTop: '1.5rem' }}>
                        <h5 style={{ margin: 0, fontSize: '0.7rem', letterSpacing: '0.15em', color: '#8c6239', fontWeight: '700', textTransform: 'uppercase' }}>
                          PROPOSAL BY MASTER JEWELER
                        </h5>
                        <p style={{ margin: '0.6rem 0 0 0', fontSize: '0.85rem', color: '#333', lineHeight: '1.7', fontWeight: '500' }}>
                          <strong>Proposed Date:</strong> {booking.postponed_date ? new Date(booking.postponed_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}<br />
                          <strong>Proposed Time:</strong> {booking.postponed_time || 'N/A'}<br />
                          <strong>Contact Info / Instructions:</strong> {booking.contact_info || 'N/A'}
                        </p>
                      </div>
                    )}

                    {booking.customization && (
                      <div className="booking-customization-preview" style={{ marginTop: '1.5rem', padding: '1.5rem', background: '#fafafa', border: '1px solid rgba(0,0,0,0.04)' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.1em', display: 'block', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
                          Your Bespoke Configuration ({booking.customization.jewelry_type || 'RING'})
                        </span>
                        <div style={{ fontSize: '0.8rem', lineHeight: '1.6', color: '#333' }}>
                          <strong>Metal Alloy:</strong> {booking.customization.primary_metal || 'N/A'}<br />
                          <strong>Core Foundation:</strong> {booking.customization.foundation || 'N/A'}<br />
                          <strong>Gemstone Geometry:</strong> {booking.customization.geometry || 'N/A'}<br />
                          <strong>Design Template:</strong> {booking.customization.template || 'N/A'}<br />
                          <strong>Narrative/Note:</strong> "{booking.customization.narrative || 'None'}"
                        </div>
                        {booking.customization.reference_image && (
                          <div style={{ marginTop: '1rem' }}>
                            <span style={{ fontSize: '0.55rem', fontWeight: '700', color: '#8c6239', display: 'block', marginBottom: '0.3rem', letterSpacing: '0.05em' }}>YOUR REFERENCE SCHEMA:</span>
                            <a href={booking.customization.reference_image} target="_blank" rel="noreferrer" style={{ width: '80px', height: '80px', border: '1px solid rgba(0,0,0,0.08)', display: 'block', background: '#fff' }}>
                              <img src={booking.customization.reference_image} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                            </a>
                          </div>
                        )}
                        {booking.customization.reference_images && Array.isArray(booking.customization.reference_images) && booking.customization.reference_images.length > 1 && (
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                            {booking.customization.reference_images.map((img, idx) => (
                              <a key={idx} href={img} target="_blank" rel="noreferrer" style={{ width: '40px', height: '40px', border: '1px solid rgba(0,0,0,0.08)', display: 'block' }}>
                                <img src={img} alt="Ref" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {booking.status !== 'cancelled' && (
                      <div className="booking-cancel-btn-wrapper" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleCancelCustomOrder(booking.id)}
                          style={{
                            background: 'none',
                            border: '1px solid #d9534f',
                            color: '#d9534f',
                            padding: '0.6rem 1.2rem',
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            letterSpacing: '0.1em',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#d9534f';
                            e.target.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#d9534f';
                          }}
                        >
                          <i className="ph ph-x-circle" style={{ marginRight: '0.4rem', verticalAlign: 'middle', fontSize: '0.9rem' }}></i>
                          CANCEL REQUEST
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* REPORTED ISSUES & TECHNICAL DIAGNOSTICS */}
          <section className="dossier-section animate-fade">
            <div className="section-header">
              <h2 className="section-title">Reported Design Issues</h2>
            </div>
            {issues.length === 0 ? (
              <p className="no-orders-msg" style={{ marginBottom: '2.5rem' }}>No issues currently reported.</p>
            ) : (
              <div className="client-issues-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '4rem' }}>
                {issues.map((issue) => (
                  <div key={issue.id} className={`issue-card ${issue.status}`} style={{ border: '1px solid rgba(0,0,0,0.05)', padding: '1.5rem', background: '#fff', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <span className="order-hash" style={{ fontWeight: '700' }}>REF-{issue.id.substring(0,8).toUpperCase()}</span>
                      <span className={`status-pill ${issue.status}`} style={{ textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: '700', padding: '0.3rem 0.6rem', border: '1px solid currentColor' }}>
                        {issue.status}
                      </span>
                    </div>
                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: '600' }}>{issue.title}</h4>
                    <p style={{ margin: '0 0 1rem 0', fontSize: '0.8rem', color: '#666', lineHeight: '1.6' }}>"{issue.description}"</p>
                    
                    {issue.admin_comment && (
                      <div className="admin-resolution-box" style={{ background: '#faf9f6', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', marginTop: '1rem', fontSize: '0.75rem' }}>
                        <strong style={{ display: 'block', color: '#8c6239', marginBottom: '0.25rem', letterSpacing: '0.05em', fontSize: '0.6rem' }}>
                          OFFICIAL RESPONSE FROM ATELIER
                        </strong>
                        <p style={{ margin: 0, fontStyle: 'italic', color: '#444' }}>"{issue.admin_comment}"</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="profile-sidebar">
          {/* MEMBER CARD */}
          <div className="member-card">
            <div className="card-grid-bg"></div>
            <header className="member-header">
              <span className="status-label">STATUS: ATELIER MEMBER</span>
              <i className="ph ph-diamond member-logo"></i>
            </header>
            <h3 className="member-title">Atelier<br />Member</h3>
            <div className="induction-box">
              <label>INDUCTION DATE</label>
              <div className="date">{new Date(profile?.created_at).toLocaleDateString()}</div>
            </div>
            <div className="member-preview">
              <img src={profile?.avatar_url || "/diamond_ring_sketch.png"} alt="Membership Perk" onError={(e) => { e.target.src = "/diamond_ring_sketch.png"; }} />
            </div>
            <button className="btn-signout" onClick={async () => { await supabase.auth.signOut(); navigate('/'); }} style={{ borderTop: '1px solid rgba(255,255,255,0.1)', color: '#d9534f', fontSize: '0.65rem', padding: '1rem 0', width: '100%', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '700', cursor: 'pointer', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <i className="ph ph-sign-out"></i> SIGN OUT OF ATELIER
            </button>
          </div>

          {/* CURATORIAL PREFERENCES */}
          <div className="preferences-card animate-fade">
            <h3>Curatorial Preferences</h3>
            <div className="pref-options-list">
              <div className="pref-option">
                <input 
                  type="checkbox" 
                  id="pref-early-access" 
                  checked={profile?.pref_early_access ?? true} 
                  onChange={(e) => handlePreferenceChange('pref_early_access', e.target.checked)} 
                />
                <div className="pref-details">
                  <label htmlFor="pref-early-access">Early Access to Private Collections</label>
                  <p>Be notified first when the master jeweler releases bespoke & limited run items.</p>
                </div>
              </div>

              <div className="pref-option">
                <input 
                  type="checkbox" 
                  id="pref-gazette" 
                  checked={profile?.pref_gazette ?? true} 
                  onChange={(e) => handlePreferenceChange('pref_gazette', e.target.checked)} 
                />
                <div className="pref-details">
                  <label htmlFor="pref-gazette">Monthly Curated Style Gazette</label>
                  <p>Receive direct dispatchments detailing architectural inspirations and sketches.</p>
                </div>
              </div>

              <div className="pref-option">
                <input 
                  type="checkbox" 
                  id="pref-artisan-announcements" 
                  checked={profile?.pref_artisan_announcements ?? false} 
                  onChange={(e) => handlePreferenceChange('pref_artisan_announcements', e.target.checked)} 
                />
                <div className="pref-details">
                  <label htmlFor="pref-artisan-announcements">Third-Party Artisan Announcements</label>
                  <p>Occasional messages regarding companion exhibitions and atelier events.</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    );
  };

  return (
    <div className="profile-page">
      <div className="profile-grid-bg">
        <div className="dot-pattern"></div>
      </div>



      {loading ? (
        <ProfileSkeleton />
      ) : isAdmin ? (
        <main className="admin-portal-tabs-container">
          {activeTab === 'dashboard' && renderAdminDashboard()}
          {activeTab === 'upload' && renderAdminUpload()}
          {activeTab === 'products' && renderAdminProducts()}
          {activeTab === 'orders' && renderAdminOrders()}
          {activeTab === 'custom_orders' && renderAdminCustomOrders()}
          {activeTab === 'issues' && renderAdminIssues()}
          {activeTab === 'broadcast' && renderAdminBroadcast()}
          {activeTab === 'reviews' && renderAdminReviews()}
          {activeTab === 'pricing' && renderAdminPricing()}
        </main>

      ) : (
        renderClientLayout()
      )}

      {/* REPORT ISSUE MODAL (For clients) */}
      {showIssueModal && (
        <div className="checkout-overlay animate-fade">
          <form className="checkout-modal" onSubmit={handleReportSubmit}>
            <header className="modal-header">
              <h3>Report Technical Issue</h3>
              <button type="button" className="close-btn" onClick={() => setShowIssueModal(false)}>
                <i className="ph ph-x"></i>
              </button>
            </header>
            
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>
                Filing an issue will dispatch a maintenance review for order item: {reportingOrderItem?.product?.name}
              </p>
              
              <div className="input-group">
                <label>ISSUE SUMMARY TITLE</label>
                <input 
                  type="text" 
                  value={issueTitle} 
                  onChange={(e) => setIssueTitle(e.target.value)} 
                  placeholder="e.g. Sizing adjustment needed / stone settings loose" 
                  required 
                />
              </div>

              <div className="input-group">
                <label>DETAILED DESCRIPTION</label>
                <textarea 
                  value={issueDesc} 
                  onChange={(e) => setIssueDesc(e.target.value)} 
                  placeholder="Please list exact physical or sizing parameters observed..." 
                  style={{ minHeight: '120px' }}
                  required 
                />
              </div>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-cancel" onClick={() => setShowIssueModal(false)} disabled={issueLoading}>
                CANCEL
              </button>
              <button type="submit" className="btn-confirm" disabled={issueLoading}>
                {issueLoading ? 'DISPATCHING INCIDENT...' : 'SUBMIT SERVICE CARD'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* EDIT PRODUCT MODAL (For admins) */}
      {editingProduct && (
        <div className="checkout-overlay animate-fade">
          <form className="checkout-modal" onSubmit={handleProductUpdate}>
            <header className="modal-header">
              <h3>Edit Design Blueprint</h3>
              <button type="button" className="close-btn" onClick={() => setEditingProduct(null)}>
                <i className="ph ph-x"></i>
              </button>
            </header>
            
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="input-group">
                <label>DESIGN NAME</label>
                <input 
                  type="text" 
                  value={editPdtName} 
                  onChange={(e) => setEditPdtName(e.target.value)} 
                  required 
                />
              </div>

              <div className="input-group">
                <label>BASE PRICE (₹)</label>
                <input 
                  type="number" 
                  value={editPdtPrice} 
                  onChange={(e) => setEditPdtPrice(e.target.value)} 
                  required 
                />
              </div>

              <div className="input-group">
                <label>SPECS LABEL</label>
                <input 
                  type="text" 
                  value={editPdtSpecs} 
                  onChange={(e) => setEditPdtSpecs(e.target.value)} 
                />
              </div>
              <div className="input-group">
                <label>DESIGN MATERIAL</label>
                <select value={editPdtMaterial} onChange={(e) => setEditPdtMaterial(e.target.value)}>
                  <option value="">Select Material</option>
                  <option value="Gold">Gold</option>
                  <option value="Silver">Silver</option>
                  <option value="Platinum">Platinum</option>
                  <option value="Rose Gold">Rose Gold</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="input-group">
                <label>SEARCH TAGS (COMMA SEPARATED)</label>
                <input 
                  type="text" 
                  placeholder="e.g. diamond, engagement, classic, vintage" 
                  value={editPdtTags} 
                  onChange={(e) => setEditPdtTags(e.target.value)} 
                />
              </div>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '0.5rem', gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
                  <input type="checkbox" checked={editPdtIsNewArrival} onChange={(e) => setEditPdtIsNewArrival(e.target.checked)} />
                  MARK AS NEW ARRIVAL
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
                  <input type="checkbox" checked={editPdtIsBestSeller} onChange={(e) => setEditPdtIsBestSeller(e.target.checked)} />
                  MARK AS BEST SELLER
                </label>
              </div>

              <div className="input-group">
                <label>STOCK QUANTITY</label>
                <input
                  type="number"
                  min="0"
                  value={editPdtQuantity}
                  onChange={(e) => setEditPdtQuantity(e.target.value)}
                  required
                />
                <span style={{ fontSize: '0.65rem', color: '#999', marginTop: '0.3rem', display: 'block' }}>Setting to 0 hides this product from the catalog.</span>
              </div>

              <div className="input-group">
                <label>CATALOG CATEGORY</label>
                <select value={editPdtCategory} onChange={(e) => setEditPdtCategory(e.target.value)}>
                  <option value="RINGS">RINGS</option>
                  <option value="EARRINGS">EARRINGS</option>
                  <option value="PENDANTS">PENDANTS</option>
                  <option value="BRACELETS">BRACELETS</option>
                </select>
              </div>

              <div className="input-group">
                <label>WEIGHT (e.g. 5.2g)</label>
                <input 
                  type="text" 
                  value={editPdtWeight} 
                  onChange={(e) => setEditPdtWeight(e.target.value)} 
                  placeholder="e.g. 5.2g"
                />
              </div>

              <div className="input-group">
                <label>DIMENSIONS (e.g. Width: 4mm)</label>
                <input 
                  type="text" 
                  value={editPdtDimensions} 
                  onChange={(e) => setEditPdtDimensions(e.target.value)} 
                  placeholder="e.g. 18mm diameter, 2mm band"
                />
              </div>

              <div className="input-group">
                <label>STONE DETAILS</label>
                <input 
                  type="text" 
                  value={editPdtStoneDetails} 
                  onChange={(e) => setEditPdtStoneDetails(e.target.value)} 
                  placeholder="e.g. 1.2ct emerald-cut VVS1 diamond"
                />
              </div>

              <div className="input-group full-width">
                <label>CARE INSTRUCTIONS</label>
                <textarea 
                  value={editPdtCareInstructions} 
                  onChange={(e) => setEditPdtCareInstructions(e.target.value)} 
                  placeholder="e.g. Clean with warm soapy water and a soft brush."
                  style={{ minHeight: '60px' }}
                />
              </div>

              <div className="input-group">
                <label>DESIGN NARRATIVE DESCRIPTION</label>
                <textarea 
                  value={editPdtDesc} 
                  onChange={(e) => setEditPdtDesc(e.target.value)} 
                  style={{ minHeight: '100px' }}
                  required 
                />
              </div>

              <div className="input-group file-upload" style={{ gridColumn: '1 / -1' }}>
                <label>PRODUCT MEDIA (PHOTOS & VIDEOS - MAX 6 TOTAL)</label>
                
                {/* Existing media manager */}
                {existingMedia.length > 0 && (
                  <div style={{ marginBottom: '1.5rem', width: '100%' }}>
                    <span style={{ fontSize: '0.65rem', letterSpacing: '0.05em', color: '#8c6239', fontWeight: '700', display: 'block', marginBottom: '0.8rem' }}>EXISTING MEDIA</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem' }}>
                      {existingMedia.map((url, index) => {
                        const isVideo = isVideoUrl(url);
                        return (
                          <div key={index} className="file-preview-card" style={{ border: '1px solid rgba(0,0,0,0.08)', padding: '0.8rem', background: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
                            <button 
                              type="button" 
                              onClick={() => setExistingMedia(prev => prev.filter((_, i) => i !== index))}
                              style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700' }}
                              title="Delete existing file"
                            >
                              ×
                            </button>
                            <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', overflow: 'hidden' }}>
                              {isVideo ? (
                                <div style={{ color: '#8c6239', textAlign: 'center' }}>
                                  <i className="ph ph-video-camera" style={{ fontSize: '1.8rem' }}></i>
                                  <div style={{ fontSize: '0.55rem', fontWeight: '700', marginTop: '0.2rem' }}>VIDEO</div>
                                </div>
                              ) : (
                                <img src={url} alt={`Existing ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/diamond_ring_sketch.png'; }} />
                              )}
                            </div>
                            <span style={{ fontSize: '0.55rem', color: '#999', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>Saved File {index + 1}</span>
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '0.2rem' }}>
                              {index > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExistingMedia(prev => {
                                      const next = [...prev];
                                      const temp = next[index];
                                      next[index] = next[index - 1];
                                      next[index - 1] = temp;
                                      return next;
                                    });
                                  }}
                                  style={{ border: '1px solid #8c6239', background: '#fff', color: '#8c6239', fontSize: '0.6rem', padding: '0.1rem 0.3rem', cursor: 'pointer' }}
                                  title="Move left"
                                >
                                  ←
                                </button>
                              )}
                              {index < existingMedia.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExistingMedia(prev => {
                                      const next = [...prev];
                                      const temp = next[index];
                                      next[index] = next[index + 1];
                                      next[index + 1] = temp;
                                      return next;
                                    });
                                  }}
                                  style={{ border: '1px solid #8c6239', background: '#fff', color: '#8c6239', fontSize: '0.6rem', padding: '0.1rem 0.3rem', cursor: 'pointer' }}
                                  title="Move right"
                                >
                                  →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Upload new media */}
                <span style={{ fontSize: '0.65rem', letterSpacing: '0.05em', color: '#8c6239', fontWeight: '700', display: 'block', marginBottom: '0.8rem' }}>UPLOAD NEW MEDIA</span>
                <input 
                  type="file" 
                  accept="image/*,video/*" 
                  multiple 
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    if (existingMedia.length + editPdtFiles.length + files.length > 6) {
                      alert("A maximum of 6 files in total is allowed.");
                      return;
                    }
                    setEditPdtFiles(prev => [...prev, ...files]);
                  }} 
                />
                <p className="help-text">Attach new files (photos or videos) to the catalog blueprint.</p>
                
                {editPdtFiles.length > 0 && (
                  <div className="selected-files-preview-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
                    {editPdtFiles.map((file, index) => {
                      const isVideo = file.type.startsWith('video/');
                      const previewUrl = isVideo ? null : URL.createObjectURL(file);
                      return (
                        <div key={index} className="file-preview-card" style={{ border: '1px solid rgba(0,0,0,0.08)', padding: '0.8rem', background: '#faf9f6', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
                          <button 
                            type="button" 
                            onClick={() => setEditPdtFiles(prev => prev.filter((_, i) => i !== index))}
                            style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700' }}
                            title="Remove file"
                          >
                            ×
                          </button>
                          <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', overflow: 'hidden' }}>
                            {isVideo ? (
                              <div style={{ color: '#8c6239', textAlign: 'center' }}>
                                <i className="ph ph-video-camera" style={{ fontSize: '1.8rem' }}></i>
                                <div style={{ fontSize: '0.55rem', fontWeight: '700', marginTop: '0.2rem' }}>VIDEO</div>
                              </div>
                            ) : (
                              <img src={previewUrl} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            )}
                          </div>
                          <span style={{ fontSize: '0.6rem', color: '#666', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>{file.name}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-cancel" onClick={() => setEditingProduct(null)}>
                CANCEL
              </button>
              <button type="submit" className="btn-confirm" disabled={uploadLoading}>
                {uploadLoading ? 'SAVING CHANGES...' : 'SAVE CHANGES'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {!isAdmin && activeTab !== 'notifications' && (
        <footer className="profile-footer">
          <div className="footer-logo">R <span className="logo-x">×</span> SEANN</div>
          <div className="footer-copy">© 2024 Roseann Architectural Jewelry. All Rights Reserved.</div>
        </footer>
      )}

      <style>{`
        /* Checkout Modal / Overlay styles for Product Editing & Issue reporting */
        .checkout-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
          -webkit-backdrop-filter: blur(5px);
          backdrop-filter: blur(5px);
        }

        .checkout-modal {
          background: #fff;
          max-width: 550px;
          width: 95%;
          padding: 3rem;
          box-shadow: 0 40px 100px rgba(0,0,0,0.1);
          border: 1px solid rgba(140, 98, 57, 0.1);
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding-bottom: 1rem;
        }

        .modal-header h3 {
          font-size: 1.8rem;
          font-family: var(--font-serif);
        }

        .close-btn {
          background: transparent;
          border: none;
          font-size: 1.25rem;
          color: #999;
          transition: color 0.3s;
          cursor: pointer;
        }

        .close-btn:hover {
          color: #1a1a1a;
        }

        .modal-body {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-height: 70vh;
          overflow-y: auto;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 1.5rem;
          border-top: 1px solid rgba(0,0,0,0.05);
          padding-top: 1.5rem;
        }

        .btn-cancel {
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: #666;
          font-weight: 700;
        }

        .btn-confirm {
          background: #8c6239;
          border: none;
          color: #fff;
          padding: 1rem 2rem;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          transition: all 0.3s;
          cursor: pointer;
        }

        .btn-confirm:hover {
          background: #734d2b;
        }

        .btn-confirm:disabled, .btn-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .profile-page {
          position: relative;
          min-height: 100vh;
          background-color: #fff;
          color: #1a1a1a;
          padding: 2rem 0;
        }

        .profile-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        .dot-pattern {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px);
          background-size: 60px 60px;
          background-position: -0.5px -0.5px;
        }

        .profile-header {
          margin-bottom: 4rem;
          position: relative;
          z-index: 1;
        }

        .header-overline {
          font-size: 0.65rem;
          letter-spacing: 0.25em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .profile-title {
          font-size: 4.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin: 0;
        }

        .loader-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 8rem 0;
        }

        .load-tag {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
        }

        /* REDESIGNED DOSSIER HEADER */
        .dossier-summary-card {
          display: flex;
          gap: 3rem;
          background: #fff;
          border: 1px solid rgba(0, 0, 0, 0.08);
          padding: 3rem;
          margin-bottom: 4rem;
          position: relative;
        }

        .dossier-avatar-container {
          position: relative;
          cursor: pointer;
          flex-shrink: 0;
        }

        .dossier-avatar-wrapper {
          position: relative;
          width: 140px;
          height: 140px;
          border: 1px solid rgba(0, 0, 0, 0.1);
          overflow: hidden;
          background: #faf9f6;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dossier-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .dossier-avatar-container:hover .dossier-avatar-img {
          transform: scale(1.05);
        }

        .dossier-avatar-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #999;
          gap: 0.5rem;
          font-size: 0.8rem;
        }

        .dossier-avatar-placeholder i {
          font-size: 2rem;
          color: #8c6239;
        }

        .avatar-hover-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.4);
          color: #fff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;
          gap: 0.5rem;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
        }

        .dossier-avatar-container:hover .avatar-hover-overlay {
          opacity: 1;
        }

        .edit-avatar-icon-btn {
          position: absolute;
          bottom: -8px;
          right: -8px;
          background: #1a1a1a;
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
          transition: all 0.2s ease;
          font-size: 0.95rem;
          z-index: 2;
        }

        .edit-avatar-icon-btn:hover {
          background: #8c6239;
          transform: scale(1.05);
        }

        .dossier-brief-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .dossier-brief-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 2rem;
        }

        .dossier-tag {
          font-size: 0.55rem;
          letter-spacing: 0.2em;
          color: #8c6239;
          font-weight: 700;
          display: block;
          margin-bottom: 0.5rem;
        }

        .dossier-name-heading {
          font-size: 2.4rem;
          font-family: var(--font-serif);
          font-weight: 400;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 1rem;
          margin: 0 0 0.3rem 0;
        }

        .edit-dossier-inline-btn {
          font-size: 1.2rem;
          color: #8c6239;
          cursor: pointer;
          transition: color 0.2s ease, transform 0.2s ease;
          padding: 0.2rem;
          display: inline-flex;
          align-items: center;
        }

        .edit-dossier-inline-btn:hover {
          color: #1a1a1a;
          transform: scale(1.1);
        }

        .dossier-email {
          font-size: 0.85rem;
          color: #666;
          font-weight: 500;
        }

        .completion-gauge-wrapper {
          text-align: right;
          flex-shrink: 0;
        }

        .completion-percentage {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          color: #8c6239;
          font-weight: 500;
          line-height: 1;
        }

        .completion-label {
          font-size: 0.55rem;
          letter-spacing: 0.15em;
          color: #999;
          font-weight: 700;
          display: block;
          margin-top: 0.4rem;
        }

        .completion-progress-section {
          margin-top: 1.5rem;
        }

        .progress-track {
          width: 100%;
          height: 4px;
          background: rgba(0, 0, 0, 0.05);
          overflow: hidden;
          margin-bottom: 1rem;
        }

        .progress-bar {
          height: 100%;
          background: #8c6239;
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .completion-checklist {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .check-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #aaa;
          transition: color 0.3s ease;
        }

        .check-item.done {
          color: #8c6239;
        }

        .check-item i {
          font-size: 0.85rem;
        }

        .profile-container {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 6rem;
          position: relative;
          z-index: 1;
          padding: 0 6rem 5rem;
        }

        .dossier-section {
          margin-bottom: 5rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding-bottom: 1rem;
          margin-bottom: 2.5rem;
        }

        .section-title {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .edit-btn {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #8c6239;
          transition: opacity 0.2s;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .info-box {
          border: 1px solid rgba(0,0,0,0.05);
          padding: 1.5rem;
          background: #fff;
        }

        .clickable-info {
          cursor: pointer;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .clickable-info:hover {
          border-color: #8c6239;
          box-shadow: 0 4px 12px rgba(140, 98, 57, 0.05);
        }

        .clickable-info .value {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .edit-icon-hint {
          font-size: 0.85rem;
          color: #ccc;
          transition: color 0.2s;
        }

        .clickable-info:hover .edit-icon-hint {
          color: #8c6239;
        }

        .info-box label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .info-box .value {
          font-size: 1rem;
          font-weight: 500;
          color: #1a1a1a;
        }

        .info-box.input input {
          width: 100%;
          border: none;
          border-bottom: 1px solid rgba(0,0,0,0.1);
          padding: 0.3rem 0;
          outline: none;
          font-size: 0.95rem;
        }

        .btn-save {
          background: #1a1a1a;
          color: #fff;
          padding: 1rem 2rem;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          margin-top: 2rem;
          cursor: pointer;
        }

        /* Order History client card */
        .no-orders-msg {
          color: #999;
          font-style: italic;
          font-size: 0.9rem;
        }

        .client-order-card {
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          margin-bottom: 2rem;
        }

        .order-header-row {
          display: flex;
          justify-content: space-between;
          background: #fbfbf9;
          padding: 1.5rem 2rem;
          border-bottom: 1px solid rgba(0,0,0,0.03);
          font-size: 0.85rem;
        }

        .order-hash {
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-right: 1.5rem;
        }

        .order-date {
          color: #888;
        }

        .amount-payed {
          font-weight: 700;
          color: #8c6239;
          margin-right: 1.5rem;
        }

        .status-pill {
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          text-transform: uppercase;
          padding: 0.2rem 0.5rem;
          border-radius: 2px;
          background: #eef;
          color: #33a;
        }

        .status-pill.delivered { background: #efe; color: #3a3; }
        .status-pill.confirmed { background: #efe; color: #3a3; }
        .status-pill.pending { background: #ffe; color: #a93; }
        .status-pill.postponed { background: #fef5e6; color: #a63; }
        .status-pill.cancelled { background: #fee; color: #a33; }

        .order-products-listing {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .order-product-row {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .order-product-row img {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border: 1px solid rgba(0,0,0,0.03);
          background: #fafafa;
        }

        .pdt-specs-col {
          flex: 1;
        }

        .pdt-specs-col h4 {
          font-family: var(--font-serif);
          font-size: 1.3rem;
          margin-bottom: 0.25rem;
        }

        .pdt-specs-col p {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #888;
          font-weight: 700;
          margin-bottom: 0.4rem;
        }

        .pdt-specs-col span {
          font-size: 0.8rem;
          color: #555;
        }

        .btn-report-issue {
          border: 1px dashed rgba(217, 83, 79, 0.3);
          color: #d9534f;
          padding: 0.8rem 1.2rem;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s;
        }

        .btn-report-issue:hover {
          background: #fff5f5;
        }

        /* Member Card & Sidebar */
        .member-card {
          background: #1a1a1a;
          color: #fff;
          padding: 3rem;
          position: relative;
          overflow: hidden;
        }

        .member-card .card-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 30px 30px;
          opacity: 0.5;
          pointer-events: none;
        }

        .member-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 3rem;
          position: relative;
        }

        .status-label {
          font-size: 0.7rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #8c6239;
        }

        .member-logo {
          font-size: 1.5rem;
          color: #8c6239;
        }

        .member-title {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 1.1;
          margin-bottom: 2.5rem;
          position: relative;
        }

        .induction-box {
          margin-bottom: 3rem;
          position: relative;
        }

        .induction-box label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .induction-box .date {
          font-size: 1.4rem;
          font-weight: 500;
        }

        .member-preview {
          width: 100%;
          height: 180px;
          background: #fff;
          padding: 1rem;
          margin-bottom: 2rem;
          position: relative;
        }

        .member-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.8;
          filter: grayscale(0.5);
        }

        /* Preferences Card */
        .preferences-card {
          margin-top: 3rem;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 3rem;
          background: #fff;
        }

        .preferences-card h3 {
          font-family: var(--font-serif);
          font-size: 1.8rem;
          font-weight: 400;
          margin-bottom: 2rem;
          color: #1a1a1a;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          padding-bottom: 0.8rem;
        }

        .pref-options-list {
          display: flex;
          flex-direction: column;
          gap: 1.8rem;
        }

        .pref-option {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          cursor: pointer;
        }

        .pref-option input[type="checkbox"] {
          margin-top: 0.25rem;
          cursor: pointer;
          accent-color: #8c6239;
        }

        .pref-details label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #1a1a1a;
          cursor: pointer;
          display: block;
        }

        .pref-details p {
          font-size: 0.7rem;
          color: #666;
          margin-top: 0.35rem;
          line-height: 1.5;
        }
            /* Redesigned Notifications Tray */
        .client-notifications-tab {
          width: 100%;
          padding: 0 6rem 5rem;
        }

        @media (max-width: 1024px) {
          .client-notifications-tab {
            padding: 0 2rem 5rem;
          }
        }

        .notifications-tab-header {
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          padding-bottom: 2rem;
          margin-bottom: 3.5rem;
        }

        .notifications-overline {
          font-size: 0.55rem;
          letter-spacing: 0.25em;
          color: #8c6239;
          font-weight: 700;
          display: block;
          margin-bottom: 0.8rem;
        }

        .client-notifications-tab h2 {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin: 0 0 0.8rem 0;
          color: #1a1a1a;
        }

        .notifications-subtitle {
          font-size: 0.9rem;
          color: #666;
          line-height: 1.6;
        }

        .no-notifs {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 6rem 0;
          border: 1px dashed rgba(0,0,0,0.1);
          color: #999;
          font-size: 0.95rem;
          gap: 1rem;
        }

        .no-notifs i {
          font-size: 3rem;
          color: #8c6239;
          opacity: 0.5;
        }

        .notifs-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .notif-card {
          border: 1px solid rgba(0, 0, 0, 0.08);
          background: #fff;
          padding: 2rem;
          display: flex;
          align-items: flex-start;
          gap: 1.5rem;
          border-left: 4px solid #8c6239;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .notif-card.unread {
          opacity: 1;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
        }

        .notif-card.read {
          opacity: 0.55;
          background-color: #fafafa;
          border-left-color: #ccc;
        }

        .notif-card.read:hover {
          opacity: 0.85;
        }

        .notif-read-checkbox-wrapper {
          display: flex;
          align-items: center;
          height: 1.4rem;
        }

        .notif-read-checkbox-wrapper input[type="checkbox"] {
          width: 16px;
          height: 16px;
          accent-color: #8c6239;
          cursor: pointer;
        }

        .notif-content {
          flex: 1;
        }

        .notif-meta-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 0.6rem;
        }

        .notif-type-tag {
          font-size: 0.5rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #8c6239;
          background: rgba(140, 98, 57, 0.06);
          padding: 0.2rem 0.5rem;
          border-radius: 2px;
        }

        .notif-date {
          font-size: 0.65rem;
          color: #999;
          font-weight: 500;
        }

        .notif-nav-hint {
          margin-left: auto;
          font-size: 0.75rem;
          color: #8c6239;
          opacity: 0.5;
          transition: opacity 0.2s, transform 0.2s;
          display: flex;
          align-items: center;
        }

        .notif-card:hover .notif-nav-hint {
          opacity: 1;
          transform: translateX(3px);
        }

        .notif-content h4 {
          font-size: 1.25rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin-bottom: 0.5rem;
          color: #1a1a1a;
        }

        .notif-content p {
          font-size: 0.9rem;
          color: #555;
          line-height: 1.6;
        }

        .btn-dismiss-trash {
          font-size: 1.1rem;
          color: #bbb;
          transition: color 0.2s ease, transform 0.2s ease;
          cursor: pointer;
          align-self: center;
          padding: 0.5rem;
        }

        .btn-dismiss-trash:hover {
          color: #d9534f;
          transform: scale(1.1);
        }

        /* ADMIN PORTAL PANEL */
        .admin-portal-tabs-container {
          position: relative;
          z-index: 1;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-bottom: 4rem;
        }

        .metric-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2.5rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.01);
        }

        .metric-label {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          display: block;
          margin-bottom: 0.8rem;
        }

        .metric-value {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          color: #111;
          margin-bottom: 0.5rem;
        }

        .metric-sub {
          font-size: 0.7rem;
          color: #999;
        }

        .analytics-charts-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        .chart-box {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 3rem;
        }

        .chart-box h3 {
          font-size: 1.1rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          margin-bottom: 2rem;
          border-bottom: 1px solid rgba(0,0,0,0.03);
          padding-bottom: 1rem;
        }

        /* Admin Forms */
        .admin-form-view {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 4rem;
          width: 100%;
        }

        .admin-form-view h3 {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          margin-bottom: 1rem;
        }

        .admin-form-view .intro {
          font-size: 0.95rem;
          color: #666;
          margin-bottom: 3rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem 2rem;
          margin-bottom: 4rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .input-group.full-width {
          grid-column: 1 / -1;
        }

        .input-group label {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          text-transform: uppercase;
        }

        .input-group input[type="text"],
        .input-group input[type="number"],
        .input-group select,
        .input-group textarea {
          width: 100%;
          background: #fff;
          border: 1px solid rgba(0, 0, 0, 0.08);
          padding: 1.2rem;
          font-family: inherit;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.3s;
          color: #1a1a1a;
        }

        .input-group input[type="text"]:focus,
        .input-group input[type="number"]:focus,
        .input-group select:focus,
        .input-group textarea:focus {
          border-color: #8c6239;
        }

        .input-group textarea {
          min-height: 120px;
          resize: vertical;
        }

        .input-group.file-upload input[type="file"] {
          border: 1px dashed rgba(0,0,0,0.15);
          padding: 2rem;
          text-align: center;
          width: 100%;
          cursor: pointer;
          background: #fafafa;
          font-size: 0.85rem;
          color: #666;
          transition: all 0.3s;
        }

        .input-group.file-upload input[type="file"]:hover {
          background: #f4f4f4;
          border-color: #8c6239;
        }

        .help-text {
          font-size: 0.7rem;
          color: #999;
          margin-top: 0.5rem;
          font-style: italic;
        }

        .btn-primary-auth {
          width: 100%;
          background: #1a1a1a;
          color: #fff;
          padding: 1.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: all 0.3s;
          text-transform: uppercase;
          margin-top: 2rem;
        }

        .btn-primary-auth:hover {
          background: #333;
          transform: translateY(-2px);
        }

        .btn-primary-auth:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Admin lists */
        .admin-list-view h3 {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          margin-bottom: 3rem;
        }

        .no-data {
          color: #999;
          font-style: italic;
          font-size: 0.95rem;
        }

        .order-card-wrapper {
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          margin-bottom: 2rem;
        }

        .order-summary-card {
          display: grid;
          grid-template-columns: 1.2fr 2fr 1.5fr 1.5fr 1.8fr;
          padding: 2rem;
          align-items: center;
          cursor: pointer;
        }

        .order-summary-card:hover {
          background-color: #fdfdfc;
        }

        .order-meta {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .order-meta .order-id {
          font-weight: 700;
          font-size: 0.95rem;
        }

        .order-meta .order-date {
          font-size: 0.7rem;
          color: #999;
        }

        .client-meta label, .total-meta label, .status-meta label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 0.3rem;
        }

        .client-meta span {
          font-size: 0.9rem;
          font-weight: 500;
        }

        .total-meta span {
          font-weight: 700;
          color: #8c6239;
        }

        .status-meta select {
          border: none;
          background: none;
          font-size: 0.9rem;
          font-weight: 600;
          border-bottom: 1px solid #1a1a1a;
          outline: none;
          cursor: pointer;
        }

        .tags-meta {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 1.5rem;
        }

        .custom-badge {
          background-color: rgba(140, 98, 57, 0.08);
          color: #8c6239;
          font-size: 0.55rem;
          letter-spacing: 0.05em;
          font-weight: 700;
          padding: 0.3rem 0.6rem;
          border-radius: 2px;
        }

        .expand-icon {
          font-size: 1rem;
          color: #aaa;
          transition: transform 0.3s;
        }

        .expand-icon.open {
          transform: rotate(180deg);
        }

        .order-expanded-details {
          border-top: 1px solid rgba(0,0,0,0.05);
          padding: 3rem;
          background: #fbfbf9;
        }

        .items-header {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 2rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.1);
          padding-bottom: 0.5rem;
        }

        .order-detail-item {
          display: flex;
          align-items: flex-start;
          gap: 2rem;
          margin-bottom: 2.5rem;
          flex-wrap: wrap;
        }

        .order-detail-item img {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
        }

        .order-detail-item .item-details {
          flex: 1;
          min-width: 250px;
        }

        .order-detail-item h4 {
          font-family: var(--font-serif);
          font-size: 1.3rem;
          margin-bottom: 0.3rem;
        }

        .order-detail-item p {
          font-size: 0.75rem;
          color: #666;
          margin-bottom: 0.5rem;
        }

        .order-detail-item span {
          font-size: 0.85rem;
          font-weight: 600;
          color: #8c6239;
        }

        /* Dropdown custom order specs */
        .item-customization-specs {
          width: 100%;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2rem;
          margin-top: 1.5rem;
        }

        .item-customization-specs .label {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #8c6239;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid rgba(0,0,0,0.03);
          padding-bottom: 0.5rem;
        }

        .specs-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .specs-grid label {
          display: block;
          font-size: 0.55rem;
          letter-spacing: 0.05em;
          color: #999;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 0.25rem;
        }

        .specs-grid span {
          font-size: 0.9rem;
          font-weight: 600;
          color: #111;
        }

        .specs-grid .full-row {
          grid-column: 1 / -1;
        }

        .specs-grid p {
          font-size: 0.85rem;
          font-style: italic;
          color: #555;
          line-height: 1.5;
        }

        .shipping-details {
          border-top: 1px dashed rgba(0,0,0,0.08);
          padding-top: 2rem;
        }

        .shipping-details label {
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
          display: block;
          margin-bottom: 0.5rem;
        }

        .shipping-details p {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #444;
        }

        /* Data table styles */
        .data-table-wrapper {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .data-table th, .data-table td {
          padding: 1.5rem 2rem;
          border-bottom: 1px solid rgba(0,0,0,0.05);
        }

        .data-table th {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #8c6239;
          font-weight: 700;
          text-transform: uppercase;
        }

        .data-table td strong {
          display: block;
          font-size: 0.95rem;
        }

        .data-table td .sub {
          font-size: 0.7rem;
          color: #888;
        }

        .action-buttons button {
          font-size: 0.6rem;
          letter-spacing: 0.05em;
          font-weight: 700;
          padding: 0.5rem 1rem;
          border-radius: 2px;
          cursor: pointer;
        }

        .action-buttons button.confirm {
          background: #efe;
          color: #3a3;
        }

        .action-buttons button.cancel {
          background: #fee;
          color: #a33;
        }

        /* Issues lists */
        .issues-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
        }

        .issue-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2.5rem;
          border-top: 3px solid #d9534f;
        }

        .issue-card.in_progress { border-top-color: #f0ad4e; }
        .issue-card.resolved { border-top-color: #5cb85c; }

        .issue-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }

        .issue-status-badge {
          display: inline-block;
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          text-transform: uppercase;
          padding: 0.15rem 0.4rem;
          margin-bottom: 0.5rem;
          background: #fee;
          color: #a33;
        }

        .issue-card.in_progress .issue-status-badge { background: #fef5e6; color: #a63; }
        .issue-card.resolved .issue-status-badge { background: #efe; color: #3a3; }

        .issue-card-header h4 {
          font-family: var(--font-serif);
          font-size: 1.4rem;
        }

        .issue-card-header select {
          border: none;
          background: none;
          font-size: 0.75rem;
          font-weight: 700;
          border-bottom: 1px solid #d9534f;
          outline: none;
          cursor: pointer;
        }

        .issue-description {
          font-size: 0.9rem;
          color: #555;
          line-height: 1.6;
          margin-bottom: 2rem;
          font-style: italic;
        }

        .issue-card-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.7rem;
          color: #999;
          border-top: 1px solid rgba(0,0,0,0.03);
          padding-top: 1rem;
        }

        /* Footer */
        .profile-footer {
          margin-top: 8rem;
          padding: 6rem 0 4rem;
          text-align: center;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          letter-spacing: 0.4em;
          margin-bottom: 1.5rem;
        }

        .logo-x {
          font-family: sans-serif;
          font-size: 1.5rem;
          color: #8c6239;
          vertical-align: middle;
          margin: 0 -0.5rem;
        }

        .footer-copy {
          font-size: 0.65rem;
          color: #999;
          letter-spacing: 0.05em;
        }

        @media (max-width: 1200px) {
          .profile-container {
            grid-template-columns: 1fr;
            padding: 0 4rem 5rem;
            gap: 4rem;
          }
          .profile-sidebar {
            order: -1;
          }
          .issues-list {
            grid-template-columns: 1fr;
          }
          .analytics-charts-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .profile-container {
            padding: 0 2rem 4rem;
            gap: 3rem;
          }
          .profile-title {
            font-size: 3rem;
          }
          .info-grid {
            grid-template-columns: 1fr;
          }
          .order-summary-card {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .specs-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
