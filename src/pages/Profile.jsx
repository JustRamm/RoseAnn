import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { playCancelSound, playNotificationSound } from '../utils/audio';
import { ProfileSkeleton } from '../components/skeletons';
import AdminJournalManager from '../components/admin/AdminJournalManager';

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

const isVideoFile = (file) => {
  if (!file) return false;
  if (file.type && file.type.startsWith('video/')) return true;
  const name = file.name || '';
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(name);
};

export const getBookingMeta = (b) => {
  if (!b) return {};
  let meta = {};
  if (b.customization?.narrative) {
    try {
      if (typeof b.customization.narrative === 'string' && b.customization.narrative.startsWith('{')) {
        meta = JSON.parse(b.customization.narrative);
      }
    } catch {
      meta = {};
    }
  }
  return {
    customer_email: b.customer_email || meta.customer_email || (b.contact_info?.includes('@') ? b.contact_info.split(' • ')[0] : '') || b.profile?.email || '',
    customer_name: b.customer_name || meta.customer_name || b.profile?.name || 'Valued Client',
    customer_phone: b.customer_phone || meta.customer_phone || (b.contact_info?.includes(' • ') ? b.contact_info.split(' • ')[1] : '') || b.profile?.phone || '',
    desired_delivery_date: b.desired_delivery_date || meta.desired_delivery_date || b.postponed_date || null,
    receiving_date: b.receiving_date || meta.receiving_date || null,
    product_details: b.product_details || meta.product_details || (!b.customization?.narrative?.startsWith('{') ? b.customization?.narrative : '') || '',
    internal_notes: b.internal_notes || meta.internal_notes || '',
    production_status: b.production_status || meta.production_status || b.status || 'pending',
    production_images: (b.production_images && b.production_images.length > 0) ? b.production_images : ((meta.production_images && meta.production_images.length > 0) ? meta.production_images : (b.customization?.reference_images || (b.customization?.reference_image ? [b.customization.reference_image] : []))),
    quoted_price: parseFloat(b.quoted_price || meta.quoted_price || b.customization?.calculated_price || 0),
    casting_cost: parseFloat(meta.casting_cost || 0),
    gemstone_cost: parseFloat(meta.gemstone_cost || 0),
    shipping_cost: parseFloat(meta.shipping_cost || 0)
  };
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
  const [avatarUploading, setAvatarUploading] = useState(false);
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
  const [editPdtFiles, setEditPdtFiles] = useState([]); // array of File objects (photos)
  const [editPdtVideos, setEditPdtVideos] = useState([]); // array of File objects (videos)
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
  const [hasInitialLoaded, setHasInitialLoaded] = useState(false);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [issues, setIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [allWishlistData, setAllWishlistData] = useState([]); // Admin analytics: wishlisted items
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState('total');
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
  const [newPdtFiles, setNewPdtFiles] = useState([]); // array of File objects (photos)
  const [newPdtVideos, setNewPdtVideos] = useState([]); // array of File objects (videos)
  const [newPdtWeight, setNewPdtWeight] = useState('');
  const [newPdtDimensions, setNewPdtDimensions] = useState('');
  const [newPdtStoneDetails, setNewPdtStoneDetails] = useState('');
  const [newPdtCareInstructions, setNewPdtCareInstructions] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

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

  // Admin: Custom Order Production Management State
  const [managingOrder, setManagingOrder] = useState(null); // the booking object being managed
  const [mgmtDeliveryDate, setMgmtDeliveryDate] = useState('');
  const [mgmtReceivingDate, setMgmtReceivingDate] = useState('');
  const [mgmtProductDetails, setMgmtProductDetails] = useState('');
  const [mgmtInternalNotes, setMgmtInternalNotes] = useState('');
  const [mgmtImages, setMgmtImages] = useState([]); // File objects
  const [mgmtExistingImages, setMgmtExistingImages] = useState([]); // existing URLs
  const [mgmtSaveLoading, setMgmtSaveLoading] = useState(false);
  const [mgmtProductionStatus, setMgmtProductionStatus] = useState('pending');
  const [mgmtQuotedPrice, setMgmtQuotedPrice] = useState('');
  const [mgmtCastingCost, setMgmtCastingCost] = useState('');
  const [mgmtGemstoneCost, setMgmtGemstoneCost] = useState('');
  const [mgmtShippingCost, setMgmtShippingCost] = useState('');

  // Admin: Create Custom Order Placed By User State
  const [allProfiles, setAllProfiles] = useState([]);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);
  const [createUserId, setCreateUserId] = useState('');
  const [createUseManualEmail, setCreateUseManualEmail] = useState(false);
  const [createCustomerEmail, setCreateCustomerEmail] = useState('');
  const [createCustomerName, setCreateCustomerName] = useState('');
  const [createCustomerPhone, setCreateCustomerPhone] = useState('');
  const [createDeliveryDate, setCreateDeliveryDate] = useState('');
  const [createReceivingDate, setCreateReceivingDate] = useState('');
  const [createBookingDate, setCreateBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [createJewelryType, setCreateJewelryType] = useState('RINGS');
  const [createFoundation, setCreateFoundation] = useState('18K Yellow Gold');
  const [createGeometry, setCreateGeometry] = useState('Solitaire');
  const [createChosenSize, setCreateChosenSize] = useState('');
  const [createMetalWeight, setCreateMetalWeight] = useState('');
  const [createStoneDetails, setCreateStoneDetails] = useState('');
  const [createProductDetails, setCreateProductDetails] = useState('');
  const [createQuotedPrice, setCreateQuotedPrice] = useState('');
  const [createCastingCost, setCreateCastingCost] = useState('');
  const [createGemstoneCost, setCreateGemstoneCost] = useState('');
  const [createShippingCost, setCreateShippingCost] = useState('');
  const [createInternalNotes, setCreateInternalNotes] = useState('');
  const [createProductionStatus, setCreateProductionStatus] = useState('pending');
  const [createFiles, setCreateFiles] = useState([]);
  const [createOrderLoading, setCreateOrderLoading] = useState(false);

  // Inquiry logs telemetry
  const [inquiryLogs, setInquiryLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ra_inquiry_logs') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleInquiryEvent = () => {
      try {
        setInquiryLogs(JSON.parse(localStorage.getItem('ra_inquiry_logs') || '[]'));
      } catch (e) {
        console.warn('Inquiry log parse warning:', e);
      }
    };
    window.addEventListener('ra-inquiry-logged', handleInquiryEvent);
    return () => window.removeEventListener('ra-inquiry-logged', handleInquiryEvent);
  }, []);

  // Order Management Search & Filter state
  const [orderMgmtSearch, setOrderMgmtSearch] = useState('');
  const [orderMgmtFilterStatus, setOrderMgmtFilterStatus] = useState('all');

  // Client account security states
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [prevProfileId, setPrevProfileId] = useState(profile?.id);
  if (profile?.id !== prevProfileId) {
    setPrevProfileId(profile?.id);
    setPersonalName(profile?.name || '');
    setPersonalPhone(profile?.phone || '');
    setPersonalBirthday(profile?.birthday || '');
  }

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      if (isAdmin) {
        if (activeTab === 'dashboard' || activeTab === 'orders' || activeTab === 'custom_orders' || activeTab === 'order_management') {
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

          // Admin: Load all bespoke custom orders
          const { data: bspk } = await supabase
            .from('custom_orders')
            .select('*, profile:profiles(email, name, phone), customization:customizations(*)')
            .order('created_at', { ascending: false });
          setBookings(bspk || []);

          // Admin: Load all registered customer profiles for user selection
          const { data: profs } = await supabase
            .from('profiles')
            .select('id, name, email, phone')
            .order('name', { ascending: true });
          setAllProfiles(profs || []);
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

        // Client: Load custom orders (matching user_id OR customer_email)
        const userEmail = session.user?.email ? session.user.email.toLowerCase() : '';
        const { data: clientBks } = await supabase
          .from('custom_orders')
          .select('*, customization:customizations(*)')
          .or(`user_id.eq.${session.user.id},customer_email.ilike.${userEmail}`)
          .order('booking_date', { ascending: true });
        setBookings(clientBks || []);

        // Client: Load notifications (matching user_id, global broadcast null, or customer_email)
        const { data: notifs } = await supabase
          .from('notifications')
          .select(`
            *,
            notification_reads(user_id)
          `)
          .or(`user_id.eq.${session.user.id},user_id.is.null,customer_email.ilike.${userEmail}`)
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
      setHasInitialLoaded(true);
    }
  }, [isAdmin, activeTab, session]);

  useEffect(() => {
    if (session) {
      // If initial load completed, silently sync in background so tab switches never flash skeletons
      loadData(hasInitialLoaded);
    }
  }, [session, activeTab, loadData, hasInitialLoaded]);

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
  }, [session, loadData]);

  const handleDirectAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarUploading(true);
    setSaveLoading(true);
    try {
      const fileExt = (file.name && file.name.includes('.')) ? file.name.split('.').pop().toLowerCase() : 'jpg';
      const fileName = `${session.user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;
      const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, fileData, {
          contentType: file.type || 'image/jpeg',
          upsert: true
        });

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
      setAvatarUploading(false);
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
    const confirmation = await confirm('Are you absolutely sure you want to permanently delete your Atelier account and archive records? This action is irreversible!');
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
    if (!await confirm('Are you sure you want to delete this shipping destination?')) return;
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
    if (!await confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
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

    const itemsRows = order.order_items?.map(item => {
      const price = parseFloat(item.price_at_purchase);
      const exclGst = price / 1.03;
      const itemGst = price - exclGst;
      const totalIncl = price * item.quantity;

      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left;">
            <div style="font-weight: bold; color: #1a1a1a;">${item.product?.name || 'Architectural Piece'}</div>
            <div style="font-size: 0.7rem; color: #666;">${item.product?.specs || 'Bespoke Collection Blueprint'}</div>
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${exclGst.toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">3%</td>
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
                  <strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString()}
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
                <strong>GSTIN:</strong> 32AAHFI3535K1ZF<br/>
                Email: roseanndiamond41@gmail.com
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
              <td>GST Breakdown (CGST 1.5% + SGST 1.5%):</td>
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
    if (!await confirm('Are you sure you want to cancel this bespoke custom order? This action cannot be undone.')) return;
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

      await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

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
    const contactInfo = prompt("Enter contact info / instructions for the client:", "Atelier Desk: +91 99473 37800");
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

  // Admin Actions: Permanently delete a custom order
  const handleDeleteCustomOrder = async (booking) => {
    if (!booking || !booking.id) return;
    const clientName = booking.profile?.name || booking.customer_name || 'this client';
    const orderRef = booking.id.substring(0, 8).toUpperCase();
    
    if (!window.confirm(`Are you sure you want to permanently delete Custom Order #${orderRef} for ${clientName}? This action cannot be undone.`)) {
      return;
    }

    try {
      // 1. Delete from custom_orders table
      const { error: deleteOrderError } = await supabase
        .from('custom_orders')
        .delete()
        .eq('id', booking.id);

      if (deleteOrderError) throw deleteOrderError;

      // 2. Optionally delete linked customization record if exists
      if (booking.customization_id) {
        await supabase
          .from('customizations')
          .delete()
          .eq('id', booking.customization_id);
      }

      // 3. Update local state
      setBookings(prev => prev.filter(b => b.id !== booking.id));
      if (managingOrder && managingOrder.id === booking.id) {
        closeOrderManagement();
      }

      playCancelSound();
      alert(`Custom Order #${orderRef} has been permanently deleted.`);
    } catch (err) {
      console.error('Error deleting custom order:', err.message);
      alert('Failed to delete custom order: ' + err.message);
    }
  };

  // Helper: Extract complete metadata regardless of whether stored in direct columns or legacy customization narrative JSON
  const getBookingMeta = (booking) => {
    if (!booking) return {};
    let parsedMeta = {};
    if (booking.customization?.narrative) {
      try {
        if (typeof booking.customization.narrative === 'string' && booking.customization.narrative.trim().startsWith('{')) {
          parsedMeta = JSON.parse(booking.customization.narrative);
        } else if (typeof booking.customization.narrative === 'object') {
          parsedMeta = booking.customization.narrative;
        } else {
          parsedMeta = { product_details: booking.customization.narrative };
        }
      } catch (e) {
        parsedMeta = { product_details: booking.customization.narrative };
      }
    }

    const customerName = booking.customer_name || parsedMeta.customer_name || booking.profile?.name || '';
    const customerEmail = booking.customer_email || parsedMeta.customer_email || booking.profile?.email || '';
    const customerPhone = booking.customer_phone || parsedMeta.customer_phone || booking.profile?.phone || '';
    const receivingDate = booking.receiving_date || parsedMeta.receiving_date || '';
    const desiredDeliveryDate = booking.desired_delivery_date || parsedMeta.desired_delivery_date || booking.postponed_date || '';
    const productDetails = booking.product_details || parsedMeta.product_details || '';
    const internalNotes = booking.internal_notes || parsedMeta.internal_notes || '';
    const productionStatus = booking.production_status || parsedMeta.production_status || booking.status || 'pending';
    
    let quotedPrice = null;
    if (booking.quoted_price !== undefined && booking.quoted_price !== null && booking.quoted_price !== '') {
      quotedPrice = booking.quoted_price;
    } else if (parsedMeta.quoted_price !== undefined && parsedMeta.quoted_price !== null && parsedMeta.quoted_price !== '') {
      quotedPrice = parsedMeta.quoted_price;
    } else if (booking.customization?.calculated_price) {
      quotedPrice = booking.customization.calculated_price;
    }

    let prodImages = [];
    if (Array.isArray(booking.production_images) && booking.production_images.length > 0) {
      prodImages = booking.production_images;
    } else if (Array.isArray(parsedMeta.production_images) && parsedMeta.production_images.length > 0) {
      prodImages = parsedMeta.production_images;
    } else if (Array.isArray(booking.customization?.reference_images) && booking.customization.reference_images.length > 0) {
      prodImages = booking.customization.reference_images;
    } else if (booking.customization?.reference_image) {
      prodImages = [booking.customization.reference_image];
    }

    return {
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      receiving_date: receivingDate,
      desired_delivery_date: desiredDeliveryDate,
      product_details: productDetails,
      internal_notes: internalNotes,
      production_status: productionStatus,
      quoted_price: quotedPrice,
      casting_cost: parseFloat(parsedMeta.casting_cost || 0),
      gemstone_cost: parseFloat(parsedMeta.gemstone_cost || 0),
      shipping_cost: parseFloat(parsedMeta.shipping_cost || 0),
      production_images: prodImages
    };
  };

  // Admin Actions: Open the Order Management modal for a custom order
  const openOrderManagement = (booking) => {
    const meta = getBookingMeta(booking);
    setManagingOrder(booking);
    setMgmtDeliveryDate(meta.desired_delivery_date || '');
    setMgmtReceivingDate(meta.receiving_date || '');
    setMgmtProductDetails(meta.product_details || '');
    setMgmtInternalNotes(meta.internal_notes || '');
    setMgmtProductionStatus(meta.production_status || 'pending');
    setMgmtQuotedPrice(meta.quoted_price ? String(meta.quoted_price) : '');
    setMgmtCastingCost(meta.casting_cost ? String(meta.casting_cost) : '');
    setMgmtGemstoneCost(meta.gemstone_cost ? String(meta.gemstone_cost) : '');
    setMgmtShippingCost(meta.shipping_cost ? String(meta.shipping_cost) : '');
    setMgmtExistingImages(meta.production_images || []);
    setMgmtImages([]);
  };

  const closeOrderManagement = () => {
    setManagingOrder(null);
    setMgmtImages([]);
    setMgmtExistingImages([]);
    setMgmtCastingCost('');
    setMgmtGemstoneCost('');
    setMgmtShippingCost('');
  };

  // Admin Actions: Save production details for a custom order
  const handleSaveOrderManagement = async (e) => {
    e.preventDefault();
    if (!managingOrder) return;
    setMgmtSaveLoading(true);

    try {
      // 1. Upload any new production images to Supabase storage
      let uploadedUrls = [...mgmtExistingImages];
      if (mgmtImages.length > 0) {
        for (const file of mgmtImages) {
          if (!file) continue;
          const fileExt = (file.name && file.name.includes('.')) ? file.name.split('.').pop().toLowerCase() : 'jpg';
          const fileName = `prod_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;
          const { error: uploadError } = await supabase.storage
            .from('bespoke-references')
            .upload(fileName, fileData, {
              contentType: file.type || 'image/jpeg',
              cacheControl: '3600',
              upsert: true
            });
          if (!uploadError) {
            const { data } = supabase.storage
              .from('bespoke-references')
              .getPublicUrl(fileName);
            if (data?.publicUrl) uploadedUrls.push(data.publicUrl);
          }
        }
      }

      const existingMeta = getBookingMeta(managingOrder);
      const updatedMeta = {
        ...existingMeta,
        desired_delivery_date: mgmtDeliveryDate || null,
        receiving_date: mgmtReceivingDate || null,
        product_details: mgmtProductDetails || null,
        internal_notes: mgmtInternalNotes || null,
        production_status: mgmtProductionStatus,
        production_images: uploadedUrls,
        quoted_price: mgmtQuotedPrice ? parseFloat(mgmtQuotedPrice) : null,
        casting_cost: mgmtCastingCost ? parseFloat(mgmtCastingCost) : null,
        gemstone_cost: mgmtGemstoneCost ? parseFloat(mgmtGemstoneCost) : null,
        shipping_cost: mgmtShippingCost ? parseFloat(mgmtShippingCost) : null
      };

      // 2. Save metadata to customizations table
      if (managingOrder.customization_id) {
        await supabase
          .from('customizations')
          .update({
            narrative: JSON.stringify(updatedMeta),
            calculated_price: mgmtQuotedPrice ? parseFloat(mgmtQuotedPrice) : null,
            reference_images: uploadedUrls
          })
          .eq('id', managingOrder.customization_id);
      }

      // 3. Update status on custom_orders table
      const newStatus = mgmtProductionStatus === 'in_production' || mgmtProductionStatus === 'ready' 
        ? 'confirmed' 
        : (mgmtProductionStatus === 'delivered' ? 'delivered' : managingOrder.status);

      const orderUpdatePayload = {
        status: newStatus,
        postponed_date: mgmtDeliveryDate || null,
        desired_delivery_date: mgmtDeliveryDate || null,
        receiving_date: mgmtReceivingDate || null,
        product_details: mgmtProductDetails || null,
        internal_notes: mgmtInternalNotes || null,
        production_status: mgmtProductionStatus || 'pending',
        production_images: uploadedUrls,
        quoted_price: mgmtQuotedPrice ? parseFloat(mgmtQuotedPrice) : null
      };

      await supabase
        .from('custom_orders')
        .update(orderUpdatePayload)
        .eq('id', managingOrder.id);

      // 4. Update local state
      setBookings(prev => prev.map(b => b.id === managingOrder.id
        ? { 
            ...b, 
            status: newStatus,
            postponed_date: mgmtDeliveryDate || null,
            desired_delivery_date: mgmtDeliveryDate || null,
            receiving_date: mgmtReceivingDate || null,
            product_details: mgmtProductDetails || null,
            internal_notes: mgmtInternalNotes || null,
            production_status: mgmtProductionStatus || 'pending',
            production_images: uploadedUrls,
            quoted_price: mgmtQuotedPrice ? parseFloat(mgmtQuotedPrice) : null,
            customization: {
              ...(b.customization || {}),
              narrative: JSON.stringify(updatedMeta),
              calculated_price: mgmtQuotedPrice ? parseFloat(mgmtQuotedPrice) : null,
              reference_images: uploadedUrls
            }
          }
        : b
      ));

      // 5. Notify client
      let notifMsg = `Your bespoke custom order (REF-${managingOrder.id.substring(0,8).toUpperCase()}) fabrication stage is: ${mgmtProductionStatus.replace('_', ' ').toUpperCase()}.`;
      if (mgmtQuotedPrice) notifMsg += ` Quoted Investment: ₹${Number(mgmtQuotedPrice).toLocaleString('en-IN')}.`;
      if (mgmtDeliveryDate) notifMsg += ` Target Delivery: ${new Date(mgmtDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.`;

      if (managingOrder.user_id) {
        await supabase.from('notifications').insert({
          user_id: managingOrder.user_id,
          title: 'Bespoke Order Update',
          message: notifMsg,
          type: 'standard'
        });
      }

      alert('Production details saved successfully and client notified.');
      closeOrderManagement();
    } catch (err) {
      console.error('Error saving order management details:', err.message);
      alert('Failed to save: ' + err.message);
    } finally {
      setMgmtSaveLoading(false);
    }
  };

  // Admin Actions: Customly add an order placed by the user
  const resetCreateOrderForm = () => {
    setCreateUserId('');
    setCreateUseManualEmail(false);
    setCreateCustomerEmail('');
    setCreateCustomerName('');
    setCreateCustomerPhone('');
    setCreateDeliveryDate('');
    setCreateReceivingDate('');
    setCreateBookingDate(new Date().toISOString().split('T')[0]);
    setCreateJewelryType('RINGS');
    setCreateFoundation('18K Yellow Gold');
    setCreateGeometry('Solitaire');
    setCreateChosenSize('');
    setCreateMetalWeight('');
    setCreateStoneDetails('');
    setCreateProductDetails('');
    setCreateQuotedPrice('');
    setCreateCastingCost('');
    setCreateGemstoneCost('');
    setCreateShippingCost('');
    setCreateInternalNotes('');
    setCreateProductionStatus('pending');
    setCreateFiles([]);
    setShowCreateOrderModal(false);
  };

  const handleCreateCustomOrder = async (e) => {
    e.preventDefault();
    
    let targetUserId = null;
    let targetEmail = '';
    let targetName = 'Valued Client';
    let targetPhone = null;

    if (createUseManualEmail) {
      if (!createCustomerEmail || !createCustomerEmail.includes('@')) {
        alert('Please enter a valid customer email address.');
        return;
      }
      targetEmail = createCustomerEmail.trim().toLowerCase();
      targetName = createCustomerName.trim() || 'Valued Client';
      targetPhone = createCustomerPhone.trim() || null;

      // Check if this email already exists in registered profiles
      const matched = allProfiles.find(p => p.email?.toLowerCase() === targetEmail);
      if (matched) {
        targetUserId = matched.id;
        if (!createCustomerName && matched.name) targetName = matched.name;
        if (!createCustomerPhone && matched.phone) targetPhone = matched.phone;
      } else {
        // Fall back to current admin session ID so NOT NULL user_id constraint is satisfied
        targetUserId = session?.user?.id;
      }
    } else {
      if (!createUserId) {
        alert('Please select a registered client or toggle to enter a customer email.');
        return;
      }
      const matched = allProfiles.find(p => p.id === createUserId);
      targetUserId = createUserId;
      targetEmail = matched?.email ? matched.email.toLowerCase() : '';
      targetName = matched?.name || 'Valued Client';
      targetPhone = matched?.phone || null;
    }

    setCreateOrderLoading(true);

    try {
      // 1. Upload attached reference/production images to Supabase storage
      let uploadedUrls = [];
      if (createFiles && createFiles.length > 0) {
        for (const file of createFiles) {
          if (!file) continue;
          const fileExt = (file.name && file.name.includes('.')) ? file.name.split('.').pop().toLowerCase() : 'jpg';
          const fileName = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;
          const { error: uploadError } = await supabase.storage
            .from('bespoke-references')
            .upload(fileName, fileData, {
              contentType: file.type || 'image/jpeg',
              cacheControl: '3600',
              upsert: true
            });
          if (!uploadError) {
            const { data } = supabase.storage
              .from('bespoke-references')
              .getPublicUrl(fileName);
            if (data?.publicUrl) uploadedUrls.push(data.publicUrl);
          }
        }
      }

      // 2. Prepare rich metadata payload
      const metaPayload = {
        customer_email: targetEmail,
        customer_name: targetName,
        customer_phone: targetPhone,
        product_details: createProductDetails,
        internal_notes: createInternalNotes,
        desired_delivery_date: createDeliveryDate || null,
        receiving_date: createReceivingDate || null,
        production_status: createProductionStatus,
        quoted_price: createQuotedPrice ? parseFloat(createQuotedPrice) : null,
        casting_cost: createCastingCost ? parseFloat(createCastingCost) : null,
        gemstone_cost: createGemstoneCost ? parseFloat(createGemstoneCost) : null,
        shipping_cost: createShippingCost ? parseFloat(createShippingCost) : null,
        production_images: uploadedUrls
      };

      // 3. Create customization record with existing product details and specs
      const { data: customRecord, error: customError } = await supabase
        .from('customizations')
        .insert({
          user_id: targetUserId,
          jewelry_type: createJewelryType,
          foundation: createFoundation,
          geometry: createGeometry,
          primary_metal: createFoundation,
          chosen_size: createChosenSize || null,
          metal_weight: createMetalWeight ? parseFloat(createMetalWeight) : null,
          reference_image: uploadedUrls[0] || null,
          reference_images: uploadedUrls,
          narrative: JSON.stringify(metaPayload),
          calculated_price: createQuotedPrice ? parseFloat(createQuotedPrice) : null
        })
        .select()
        .single();

      if (customError) throw customError;

      // 4. Create the custom order record
      const insertPayload = {
        user_id: targetUserId,
        booking_date: createBookingDate || new Date().toISOString().split('T')[0],
        booking_time: '12:00',
        type: 'bespoke_atelier',
        status: createProductionStatus === 'in_production' || createProductionStatus === 'ready' ? 'confirmed' : createProductionStatus,
        customization_id: customRecord.id,
        contact_info: targetEmail ? `${targetEmail}${targetPhone ? ' • ' + targetPhone : ''}` : null,
        postponed_date: createDeliveryDate || null,
        customer_email: targetEmail || null,
        customer_name: targetName || null,
        customer_phone: targetPhone || null,
        desired_delivery_date: createDeliveryDate || null,
        receiving_date: createReceivingDate || null,
        product_details: createProductDetails || null,
        internal_notes: createInternalNotes || null,
        production_status: createProductionStatus || 'pending',
        production_images: uploadedUrls,
        quoted_price: createQuotedPrice ? parseFloat(createQuotedPrice) : null
      };

      const { data: newBooking, error: bookingError } = await supabase
        .from('custom_orders')
        .insert(insertPayload)
        .select('*, profile:profiles(email, name, phone), customization:customizations(*)')
        .single();

      if (bookingError) throw bookingError;

      // 5. Update local state
      setBookings(prev => [newBooking, ...prev]);

      // 6. Send notification to the user if registered
      if (targetUserId && targetUserId !== session?.user?.id) {
        let notifMsg = `A new bespoke fine jewelry order has been registered for you by Roseann Atelier.`;
        if (createQuotedPrice) notifMsg += ` Quoted Investment: ₹${Number(createQuotedPrice).toLocaleString('en-IN')}.`;
        if (createDeliveryDate) notifMsg += ` Estimated Delivery: ${new Date(createDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.`;

        await supabase.from('notifications').insert({
          user_id: targetUserId,
          title: 'Bespoke Order Registered',
          message: notifMsg,
          type: 'standard'
        });
      }

      alert(`Custom order successfully registered for ${targetEmail || targetName}! The order and all fabrication details are live.`);
      resetCreateOrderForm();
    } catch (err) {
      console.error('Error creating custom order:', err.message);
      alert('Failed to create custom order: ' + err.message);
    } finally {
      setCreateOrderLoading(false);
    }
  };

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

    if (newPdtFiles.length + newPdtVideos.length > 8) {
      alert("A maximum of 8 media files (photos + videos) can be attached.");
      return;
    }

    setUploadLoading(true);

    let imageUrl = null; // primary cover image
    let mediaUrls = [];

    try {
      // 1. Upload still photography to Supabase bucket 'product-images'
      if (newPdtFiles && newPdtFiles.length > 0) {
        for (const file of newPdtFiles) {
          if (!file) continue;
          const isVid = isVideoFile(file);
          const targetBucket = isVid ? 'product-videos' : 'product-images';
          const defaultExt = isVid ? 'mp4' : 'jpg';
          const fileExt = (file.name && file.name.includes('.')) 
            ? file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') 
            : defaultExt;
          const fileName = `pdt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt || defaultExt}`;
          const filePath = `${fileName}`;

          // Convert to ArrayBuffer to ensure mobile WebKit (iOS Safari/Chrome) never passes an empty detached stream
          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;

          const { error: uploadError } = await supabase.storage
            .from(targetBucket)
            .upload(filePath, fileData, {
              contentType: file.type || (isVid ? 'video/mp4' : 'image/jpeg'),
              cacheControl: '3600',
              upsert: true
            });

          if (uploadError) {
            if (uploadError.message?.toLowerCase().includes('bucket not found') || uploadError.error === 'Bucket not found') {
              throw new Error(`The '${targetBucket}' storage bucket was not found in your Supabase project. Please create the public bucket '${targetBucket}' in Supabase Storage or run the schema script.`);
            }
            throw uploadError;
          }
          
          // Get public URL
          const { data } = supabase.storage
            .from(targetBucket)
            .getPublicUrl(filePath);
          if (data?.publicUrl) {
            mediaUrls.push(data.publicUrl);
          }
        }
      }

      // 2. Upload showcase videos to dedicated Supabase bucket 'product-videos'
      if (newPdtVideos && newPdtVideos.length > 0) {
        for (const file of newPdtVideos) {
          if (!file) continue;
          const fileExt = (file.name && file.name.includes('.')) 
            ? file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') 
            : 'mp4';
          const fileName = `vid_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt || 'mp4'}`;
          const filePath = `${fileName}`;

          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;

          const { error: uploadError } = await supabase.storage
            .from('product-videos')
            .upload(filePath, fileData, {
              contentType: file.type || 'video/mp4',
              cacheControl: '3600',
              upsert: true
            });

          if (uploadError) {
            if (uploadError.message?.toLowerCase().includes('bucket not found') || uploadError.error === 'Bucket not found') {
              throw new Error("The 'product-videos' storage bucket was not found in your Supabase project. Please create the public bucket 'product-videos' in Supabase Storage or run the schema script in Supabase SQL editor.");
            }
            throw uploadError;
          }

          // Get public URL from product-videos
          const { data } = supabase.storage
            .from('product-videos')
            .getPublicUrl(filePath);
          if (data?.publicUrl) {
            mediaUrls.push(data.publicUrl);
          }
        }
      }

      // Prioritize first still image as catalog cover photo, or fallback to first video
      imageUrl = mediaUrls.find(url => !isVideoUrl(url)) || mediaUrls[0] || null;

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
      setNewPdtMaterial('');
      setNewPdtTags('');
      setNewPdtIsNewArrival(false);
      setNewPdtIsBestSeller(false);
      setNewPdtWeight('');
      setNewPdtDimensions('');
      setNewPdtStoneDetails('');
      setNewPdtCareInstructions('');
      setNewPdtFiles([]);
      setNewPdtVideos([]);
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
    setEditPdtFiles([]);
    setEditPdtVideos([]);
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

    if (existingMedia.length + editPdtFiles.length + editPdtVideos.length > 8) {
      alert("A maximum of 8 media files (photos + videos) can be attached in total.");
      return;
    }

    setUploadLoading(true);

    let newlyUploadedUrls = [];

    try {
      // 1. Process new still photos (bucket: product-images)
      if (editPdtFiles && editPdtFiles.length > 0) {
        for (const file of editPdtFiles) {
          if (!file) continue;
          const isVid = isVideoFile(file);
          const targetBucket = isVid ? 'product-videos' : 'product-images';
          const defaultExt = isVid ? 'mp4' : 'jpg';
          const fileExt = (file.name && file.name.includes('.')) 
            ? file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') 
            : defaultExt;
          const fileName = `pdt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt || defaultExt}`;
          const filePath = `${fileName}`;

          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;

          const { error: uploadError } = await supabase.storage
            .from(targetBucket)
            .upload(filePath, fileData, {
              contentType: file.type || (isVid ? 'video/mp4' : 'image/jpeg'),
              cacheControl: '3600',
              upsert: true
            });

          if (uploadError) {
            if (uploadError.message?.toLowerCase().includes('bucket not found') || uploadError.error === 'Bucket not found') {
              throw new Error(`The '${targetBucket}' storage bucket was not found in your Supabase project. Please create the public bucket '${targetBucket}'.`);
            }
            throw uploadError;
          }

          const { data } = supabase.storage
            .from(targetBucket)
            .getPublicUrl(filePath);
          if (data?.publicUrl) {
            newlyUploadedUrls.push(data.publicUrl);
          }
        }
      }

      // 2. Process new showcase videos (bucket: product-videos)
      if (editPdtVideos && editPdtVideos.length > 0) {
        for (const file of editPdtVideos) {
          if (!file) continue;
          const fileExt = (file.name && file.name.includes('.')) 
            ? file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') 
            : 'mp4';
          const fileName = `vid_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt || 'mp4'}`;
          const filePath = `${fileName}`;

          const fileData = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file;

          const { error: uploadError } = await supabase.storage
            .from('product-videos')
            .upload(filePath, fileData, {
              contentType: file.type || 'video/mp4',
              cacheControl: '3600',
              upsert: true
            });

          if (uploadError) {
            if (uploadError.message?.toLowerCase().includes('bucket not found') || uploadError.error === 'Bucket not found') {
              throw new Error("The 'product-videos' storage bucket was not found in your Supabase project. Please create the public bucket 'product-videos' in Supabase Storage or run the schema script.");
            }
            throw uploadError;
          }

          const { data } = supabase.storage
            .from('product-videos')
            .getPublicUrl(filePath);
          if (data?.publicUrl) {
            newlyUploadedUrls.push(data.publicUrl);
          }
        }
      }

      const finalMedia = [...existingMedia, ...newlyUploadedUrls];
      const imageUrl = finalMedia.find(url => !isVideoUrl(url)) || finalMedia[0] || null;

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
      setEditPdtVideos([]);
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
    if (!await confirm('Are you sure you want to permanently delete this product?')) return;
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
    
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeBookings = Array.isArray(bookings) ? bookings : [];
    const safeIssues = Array.isArray(issues) ? issues : [];

    const filteredOrders = cutoff 
      ? safeOrders.filter(o => o && o.created_at && new Date(o.created_at) >= cutoff)
      : safeOrders;
      
    const filteredBookings = cutoff
      ? safeBookings.filter(b => b && (b.created_at || b.booking_date) && new Date(b.created_at || b.booking_date) >= cutoff)
      : safeBookings;
      
    const filteredIssues = cutoff
      ? safeIssues.filter(i => i && i.created_at && new Date(i.created_at) >= cutoff)
      : safeIssues;
      
    return { 
      filteredOrders: Array.isArray(filteredOrders) ? filteredOrders : [], 
      filteredBookings: Array.isArray(filteredBookings) ? filteredBookings : [], 
      filteredIssues: Array.isArray(filteredIssues) ? filteredIssues : [] 
    };
  };

  const { filteredOrders, filteredBookings, filteredIssues } = getFilteredData();

  // Combine standard e-commerce orders + custom WhatsApp orders for accurate atelier revenue
  const standardOrdersSales = (filteredOrders || []).reduce((sum, o) => sum + (o && o.status !== 'cancelled' ? parseFloat(o.total_amount || 0) : 0), 0);
  const customOrdersSales = (filteredBookings || []).reduce((sum, b) => sum + (b && b.production_status !== 'cancelled' && b.status !== 'cancelled' ? parseFloat(b.quoted_price || b.customization?.calculated_price || 0) : 0), 0);
  const totalSales = standardOrdersSales + customOrdersSales;

  const pendingBookings = (filteredBookings || []).filter(b => b && (!b.production_status || b.production_status === 'pending' || b.status === 'pending')).length;
  const openIssues = (filteredIssues || []).filter(i => i && i.status !== 'resolved').length;
  const activeProductsCount = (adminProducts || []).length;
  const totalOrdersCount = (filteredOrders || []).length + (filteredBookings || []).length;

  // Dynamic sales tracking based on timeframe selection (computed from both regular & custom WhatsApp orders)
  const salesChartData = (() => {
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const safeOrdersList = Array.isArray(orders) ? orders : [];
    const safeBookingsList = Array.isArray(bookings) ? bookings : [];

    if (analyticsTimeframe === 'monthly') {
      // Group by 4 weekly periods for the last 30 days
      const weeks = [
        { label: 'Wk 1', start: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 2', start: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 3', start: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), end: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), amount: 0 },
        { label: 'Wk 4', start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), end: now, amount: 0 }
      ];
      
      safeOrdersList.forEach(o => {
        if (!o || o.status === 'cancelled' || !o.created_at) return;
        const oDate = new Date(o.created_at);
        weeks.forEach((w, idx) => {
          const inRange = idx === weeks.length - 1 ? (oDate >= w.start && oDate <= w.end) : (oDate >= w.start && oDate < w.end);
          if (inRange) {
            w.amount += parseFloat(o.total_amount || 0);
          }
        });
      });

      safeBookingsList.forEach(b => {
        if (!b || b.production_status === 'cancelled' || b.status === 'cancelled') return;
        const price = parseFloat(b.quoted_price || b.customization?.calculated_price || 0);
        if (!price) return;
        const bDate = new Date(b.created_at || b.booking_date);
        weeks.forEach((w, idx) => {
          const inRange = idx === weeks.length - 1 ? (bDate >= w.start && bDate <= w.end) : (bDate >= w.start && bDate < w.end);
          if (inRange) {
            w.amount += price;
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
      
      safeOrdersList.forEach(o => {
        if (!o || o.status === 'cancelled' || !o.created_at) return;
        const d = new Date(o.created_at);
        if (!cutoff || d >= cutoff) {
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          if (!salesByMonth[key]) {
            salesByMonth[key] = { month: monthNames[d.getMonth()], amount: 0, sortKey: d.getTime() };
          }
          salesByMonth[key].amount += parseFloat(o.total_amount || 0);
        }
      });

      safeBookingsList.forEach(b => {
        if (!b || b.production_status === 'cancelled' || b.status === 'cancelled') return;
        const price = parseFloat(b.quoted_price || b.customization?.calculated_price || 0);
        if (!price) return;
        const d = new Date(b.created_at || b.booking_date);
        if (!cutoff || d >= cutoff) {
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          if (!salesByMonth[key]) {
            salesByMonth[key] = { month: monthNames[d.getMonth()], amount: 0, sortKey: d.getTime() };
          }
          salesByMonth[key].amount += price;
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

  // Atelier Pipeline & Stage Funnel Metrics
  const pipelineMetrics = (() => {
    const stages = {
      pending: { label: 'Pending Consultation', count: 0, value: 0, color: '#aa825d', stageCode: 'STAGE I' },
      in_production: { label: 'In Workshop Fabrication', count: 0, value: 0, color: '#8c6239', stageCode: 'STAGE II' },
      ready: { label: 'Ready for QC / Dispatch', count: 0, value: 0, color: '#2e7d32', stageCode: 'STAGE III' },
      delivered: { label: 'Delivered to Client', count: 0, value: 0, color: '#1a1a1a', stageCode: 'STAGE IV' }
    };
    (filteredBookings || []).forEach(b => {
      if (!b) return;
      const meta = getBookingMeta(b);
      const stage = (meta.production_status || 'pending').toLowerCase();
      const val = meta.quoted_price || 0;
      if (stages[stage]) {
        stages[stage].count += 1;
        stages[stage].value += val;
      }
    });
    const activePipelineValue = stages.pending.value + stages.in_production.value + stages.ready.value;
    const activePipelineCount = stages.pending.count + stages.in_production.count + stages.ready.count;
    return { stages, activePipelineValue, activePipelineCount };
  })();

  // Critical Deadlines Radar (Upcoming 14 Days & Overdue Deliveries)
  const deadlineAlerts = (() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const alerts = [];
    const safeBookingsList = Array.isArray(bookings) ? bookings : [];

    safeBookingsList.forEach(b => {
      if (!b) return;
      const meta = getBookingMeta(b);
      if (meta.production_status === 'delivered' || meta.production_status === 'cancelled' || b.status === 'cancelled') return;

      const delivDate = meta.desired_delivery_date ? new Date(meta.desired_delivery_date) : null;
      const recvDate = meta.receiving_date ? new Date(meta.receiving_date) : null;

      if (delivDate && !isNaN(delivDate.getTime())) {
        delivDate.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil((delivDate - now) / (1000 * 60 * 60 * 24));
        if (diffDays <= 14) {
          alerts.push({
            order: b,
            meta,
            type: 'delivery',
            targetDate: delivDate,
            diffDays,
            isOverdue: diffDays < 0,
            isUrgent: diffDays >= 0 && diffDays <= 7
          });
        }
      } else if (recvDate && !isNaN(recvDate.getTime())) {
        recvDate.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil((recvDate - now) / (1000 * 60 * 60 * 24));
        if (diffDays <= 14) {
          alerts.push({
            order: b,
            meta,
            type: 'receiving',
            targetDate: recvDate,
            diffDays,
            isOverdue: diffDays < 0,
            isUrgent: diffDays >= 0 && diffDays <= 7
          });
        }
      }
    });

    return alerts.sort((a, b) => a.diffDays - b.diffDays);
  })();

  // Average Order Value (AOV) Metrics
  const validStoreOrders = (filteredOrders || []).filter(o => o && o.status !== 'cancelled');
  const validCustomOrders = (filteredBookings || []).filter(b => b && b.production_status !== 'cancelled' && b.status !== 'cancelled');
  const customAOV = validCustomOrders.length > 0 ? (customOrdersSales / validCustomOrders.length) : 0;
  const storeAOV = validStoreOrders.length > 0 ? (standardOrdersSales / validStoreOrders.length) : 0;
  const blendedAOV = (validStoreOrders.length + validCustomOrders.length) > 0 
    ? (totalSales / (validStoreOrders.length + validCustomOrders.length)) 
    : 0;

  // Real popular categories (computed from products)
  const categoryColors = { 
    'RINGS': '#8c6239', 
    'EARRINGS': '#aa825d', 
    'PENDANTS': '#d3b293', 
    'BRACELETS': '#edd6c0',
    'SOLITAIRES': '#c4ab8e'
  };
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

  // Atelier Profit Margin & Cost Metrics (GAAP / Ind AS compliant)
  const profitMetrics = (() => {
    let totalCastingCost = 0;
    let totalGemstoneCost = 0;
    let totalShippingCost = 0;
    let totalNetRevenue = 0; // Net Base Revenue (excl. 3% GST)
    let totalCustomCost = 0;

    (filteredBookings || []).forEach(b => {
      if (!b || b.production_status === 'cancelled' || b.status === 'cancelled') return;
      const meta = getBookingMeta(b);
      const gross = parseFloat(meta.quoted_price || 0);
      const base = gross / 1.03; // Net Revenue excl. 3% GST
      const casting = parseFloat(meta.casting_cost || 0);
      const gemstone = parseFloat(meta.gemstone_cost || 0);
      const shipping = parseFloat(meta.shipping_cost || 0);
      const costSum = casting + gemstone + shipping;

      if (costSum > 0 || gross > 0) {
        totalCastingCost += casting;
        totalGemstoneCost += gemstone;
        totalShippingCost += shipping;
        totalCustomCost += costSum;
        totalNetRevenue += base;
      }
    });

    const netProfit = totalNetRevenue - totalCustomCost;
    const avgMarginPct = totalNetRevenue > 0 ? ((netProfit / totalNetRevenue) * 100).toFixed(1) : '0.0';

    return {
      totalCastingCost,
      totalGemstoneCost,
      totalShippingCost,
      totalCustomCost,
      totalCostLoggedRevenue: totalNetRevenue,
      netProfit,
      avgMarginPct
    };
  })();

  // Inquiry Conversion Metrics
  const inquiryConversionMetrics = (() => {
    const totalInquiries = (inquiryLogs || []).length;
    const totalOrders = totalOrdersCount;
    const rate = totalInquiries > 0 ? ((totalOrders / totalInquiries) * 100).toFixed(1) : '0.0';

    // Channel breakdown
    const channels = {
      product: (inquiryLogs || []).filter(i => i.type === 'product_detail' || i.type === 'product').length,
      bespoke: (inquiryLogs || []).filter(i => i.type === 'bespoke_customizer' || i.type === 'bespoke' || i.type === 'quote_request').length,
      cart: (inquiryLogs || []).filter(i => i.type === 'cart_checkout' || i.type === 'cart').length,
      general: (inquiryLogs || []).filter(i => !['product_detail', 'product', 'bespoke_customizer', 'bespoke', 'quote_request', 'cart_checkout', 'cart'].includes(i.type)).length
    };

    return { totalInquiries, totalOrders, rate, channels };
  })();

  // Financial Ledger CSV Export for accounting and tax audits (GAAP / Ind AS 115 compliant)
  const exportFinancialLedgerCSV = () => {
    const headers = [
      'Order Reference',
      'Channel / Order Type',
      'Order Date',
      'Client Name',
      'Client Email',
      'Client Phone',
      'Status / Stage',
      'Gross Quoted / Total (INR)',
      'Base Value Excl GST (INR)',
      'GST 3% Component (INR)',
      'Casting & Mfg Cost (INR)',
      'Gemstone Cost (INR)',
      'Hallmarking & Shipping Cost (INR)',
      'Est. Gateway Fee 2% (INR)',
      'Total Fabrication Outlay (INR)',
      'Net Atelier Profit (INR)',
      'Profit Margin (%)',
      'Target Delivery Date',
      'Courier Tracking / Docket Number',
      'Product Specs / Narrative'
    ];

    const rows = [];

    // Standard Store Orders
    orders.forEach(o => {
      const isCancelled = o.status === 'cancelled' || o.status === 'refunded';
      const gross = parseFloat(o.total_amount || 0);
      const base = isCancelled ? 0 : gross / 1.03;
      const gst = isCancelled ? 0 : gross - base;
      const shipCost = isCancelled ? 0 : parseFloat(o.shipping_cost || 0);
      const gatewayFee = isCancelled ? 0 : (gross * 0.02);
      // Catalog fabrication outlay baseline (~55% of base value for precious metal, setting and gems)
      const mfgCost = isCancelled ? 0 : (base * 0.55);
      const totalOutlay = mfgCost + shipCost + gatewayFee;
      const netProfit = isCancelled ? 0 : (base - totalOutlay);
      const margin = (base > 0 && !isCancelled) ? ((netProfit / base) * 100).toFixed(1) : '0.0';
      const itemNames = (o.order_items || []).map(i => `${i.product?.name || 'Jewelry'} (Qty: ${i.quantity})`).join('; ');

      rows.push([
        `"ORD-${o.id.substring(0, 8).toUpperCase()}"`,
        '"Store Catalog Order"',
        `"${o.created_at ? new Date(o.created_at).toISOString().split('T')[0] : ''}"`,
        `"${(o.profile?.name || 'Valued Client').replace(/"/g, '""')}"`,
        `"${(o.profile?.email || '').replace(/"/g, '""')}"`,
        `"${(o.profile?.phone || '').replace(/"/g, '""')}"`,
        `"${o.status || 'placed'}"`,
        gross.toFixed(2),
        base.toFixed(2),
        gst.toFixed(2),
        mfgCost.toFixed(2),
        '0.00',
        shipCost.toFixed(2),
        gatewayFee.toFixed(2),
        totalOutlay.toFixed(2),
        netProfit.toFixed(2),
        margin,
        '""',
        `"${(o.tracking_number || '').replace(/"/g, '""')}"`,
        `"${itemNames.replace(/"/g, '""')}"`
      ]);
    });

    // Bespoke Custom Orders
    bookings.forEach(b => {
      const meta = getBookingMeta(b);
      const isCancelled = meta.production_status === 'cancelled' || b.status === 'cancelled';
      const gross = parseFloat(meta.quoted_price || b.customization?.calculated_price || 0);
      const base = isCancelled ? 0 : gross / 1.03;
      const gst = isCancelled ? 0 : gross - base;
      const casting = isCancelled ? 0 : parseFloat(meta.casting_cost || 0);
      const gemstone = isCancelled ? 0 : parseFloat(meta.gemstone_cost || 0);
      const shipping = isCancelled ? 0 : parseFloat(meta.shipping_cost || 0);
      const gatewayFee = isCancelled ? 0 : (gross * 0.02);
      const totalFabCost = casting + gemstone + shipping + gatewayFee;
      const netProfit = isCancelled ? 0 : (base - totalFabCost);
      const margin = (base > 0 && !isCancelled) ? ((netProfit / base) * 100).toFixed(1) : '0.0';

      rows.push([
        `"BESPOKE-${b.id.substring(0, 8).toUpperCase()}"`,
        '"Bespoke Workshop Order"',
        `"${b.created_at || b.booking_date ? new Date(b.created_at || b.booking_date).toISOString().split('T')[0] : ''}"`,
        `"${(meta.customer_name || b.profile?.name || 'Valued Client').replace(/"/g, '""')}"`,
        `"${(meta.customer_email || b.profile?.email || '').replace(/"/g, '""')}"`,
        `"${(meta.customer_phone || b.profile?.phone || '').replace(/"/g, '""')}"`,
        `"${meta.production_status || b.status || 'pending'}"`,
        gross.toFixed(2),
        base.toFixed(2),
        gst.toFixed(2),
        casting.toFixed(2),
        gemstone.toFixed(2),
        shipping.toFixed(2),
        gatewayFee.toFixed(2),
        totalFabCost.toFixed(2),
        netProfit.toFixed(2),
        margin,
        `"${meta.desired_delivery_date || ''}"`,
        '""',
        `"${(meta.product_details || b.customization?.jewelry_type || 'Bespoke Creation').replace(/"/g, '""')}"`
      ]);
    });

    const csvData = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `roseann_financial_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Client Dossier CSV Export for audit and VIP management
  const exportClientAuditCSV = () => {
    const headers = [
      'Client Name',
      'Email Address',
      'Phone Line',
      'Account Role',
      'Total Orders Placed',
      'Lifetime Investment (INR)',
      'Induction Date',
      'Early Access Opt-in',
      'Gazette Opt-in'
    ];

    const rows = allProfiles.map(p => {
      const userOrders = orders.filter(o => o.user_id === p.id && o.status !== 'cancelled');
      const userBookings = bookings.filter(b => b.user_id === p.id && b.status !== 'cancelled' && b.production_status !== 'cancelled');
      const storeSpend = userOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
      const customSpend = userBookings.reduce((sum, b) => sum + parseFloat(getBookingMeta(b).quoted_price || 0), 0);
      const totalSpend = storeSpend + customSpend;
      const totalCount = userOrders.length + userBookings.length;

      return [
        `"${(p.name || 'Valued Client').replace(/"/g, '""')}"`,
        `"${(p.email || '').replace(/"/g, '""')}"`,
        `"${(p.phone || '').replace(/"/g, '""')}"`,
        `"${p.role || 'client'}"`,
        totalCount,
        totalSpend.toFixed(2),
        `"${p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : ''}"`,
        p.pref_early_access !== false ? '"YES"' : '"NO"',
        p.pref_gazette !== false ? '"YES"' : '"NO"'
      ];
    });

    const csvData = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `roseann_clients_dossier_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // RENDER ADMIN TABS
  const renderAdminDashboard = () => (
    <div className="admin-dashboard-view animate-fade">
      {/* Analytics Filter Header */}
      <div className="dashboard-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', fontWeight: '400', margin: 0 }}>Atelier Analytics</h2>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem', color: '#666' }}>Real-time workshop activity, sales metrics, and catalog engagement</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* CSV Export Action Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={exportFinancialLedgerCSV}
              style={{
                background: '#1a1a1a',
                color: '#fff',
                border: 'none',
                padding: '0.55rem 1rem',
                fontSize: '0.62rem',
                fontWeight: '700',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '2px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#8c6239'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#1a1a1a'}
              title="Export complete order ledger, GST breakdowns, costs and net margins as CSV"
            >
              <i className="ph ph-file-csv" style={{ fontSize: '1rem' }}></i>
              EXPORT FINANCIAL LEDGER
            </button>
            <button
              type="button"
              onClick={exportClientAuditCSV}
              style={{
                background: '#fff',
                color: '#8c6239',
                border: '1px solid #8c6239',
                padding: '0.55rem 1rem',
                fontSize: '0.62rem',
                fontWeight: '700',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                borderRadius: '2px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#8c6239'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#8c6239'; }}
              title="Export client accounts, lifetime investments and curatorial preferences as CSV"
            >
              <i className="ph ph-users" style={{ fontSize: '1rem' }}></i>
              EXPORT CLIENT DOSSIER
            </button>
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
      </div>

      {/* CRITICAL DEADLINES RADAR */}
      {deadlineAlerts.length > 0 && (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#fdfbf7', border: '1px solid #ebd9c8', borderRadius: '4px', borderLeft: '4px solid #8c6239' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.12em', padding: '0.2rem 0.5rem', background: '#8c6239', color: '#fff', borderRadius: '2px' }}>DEADLINE RADAR</span>
              <div>
                <h4 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.1rem', letterSpacing: '0.05em', color: '#1a1a1a' }}>
                  Critical Production Schedule ({deadlineAlerts.length} Action Items)
                </h4>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', color: '#7a5a3a' }}>
                  Upcoming client delivery deadlines and workshop receiving dates within 14 days
                </p>
              </div>
            </div>
            <button 
              onClick={() => setActiveAdminTab('order_management')}
              style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.4rem 0.9rem', fontSize: '0.65rem', letterSpacing: '0.1em', fontWeight: '700', cursor: 'pointer', borderRadius: '2px' }}
            >
              MANAGE ORDERS
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.8rem' }}>
            {deadlineAlerts.slice(0, 4).map((alert, idx) => (
              <div 
                key={idx} 
                style={{ 
                  background: '#fff', 
                  border: alert.isOverdue ? '1px solid #ffccd2' : (alert.isUrgent ? '1px solid #ffe5b4' : '1px solid #eee'), 
                  padding: '1rem', 
                  borderRadius: '3px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ 
                    fontSize: '0.65rem', 
                    fontWeight: '800', 
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '2px', 
                    background: alert.isOverdue ? '#ffebee' : (alert.isUrgent ? '#fff3e0' : '#f0f4f8'),
                    color: alert.isOverdue ? '#c62828' : (alert.isUrgent ? '#e65100' : '#1565c0'),
                    letterSpacing: '0.05em'
                  }}>
                    {alert.isOverdue ? `OVERDUE BY ${Math.abs(alert.diffDays)}D` : (alert.diffDays === 0 ? 'DUE TODAY' : `DUE IN ${alert.diffDays}D`)}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#8c6239' }}>
                    ₹{Number(alert.meta.quoted_price || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1a1a1a' }}>
                  {alert.meta.customer_name}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#666', lineHeight: '1.3' }}>
                  {alert.meta.product_details || 'Bespoke Jewelry Piece'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '0.2rem' }}>
                  Target Delivery: {alert.targetDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TOP METRICS GRID (Sales, Conversion, Net Profit, Pipeline, AOV, Orders) */}
      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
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

        <div className="metric-card" style={{ borderTop: '3px solid #25D366' }}>
          <span className="metric-label" style={{ color: '#128C7E' }}>
            <i className="ph ph-whatsapp-logo" style={{ marginRight: '0.3rem' }}></i> INQUIRY-TO-ORDER CONVERSION
          </span>
          <div className="metric-value" style={{ color: '#128C7E' }}>{inquiryConversionMetrics.rate}%</div>
          <span className="metric-sub">
            {totalOrdersCount} confirmed orders from {inquiryConversionMetrics.totalInquiries} inquiries
          </span>
        </div>

        <div className="metric-card" style={{ borderTop: '3px solid #8c6239' }}>
          <span className="metric-label">ATELIER NET PROFIT & MARGIN</span>
          <div className="metric-value" style={{ color: '#8c6239' }}>
            ₹{Math.max(0, profitMetrics.netProfit).toLocaleString('en-IN')}
          </div>
          <span className="metric-sub">
            Average margin: {profitMetrics.avgMarginPct}% across cost-tracked orders
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">ACTIVE PIPELINE VALUE</span>
          <div className="metric-value" style={{ color: '#8c6239' }}>₹{pipelineMetrics.activePipelineValue.toLocaleString('en-IN')}</div>
          <span className="metric-sub">{pipelineMetrics.activePipelineCount} bespoke orders in progress</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">AVERAGE ORDER VALUE (AOV)</span>
          <div className="metric-value">₹{Math.round(blendedAOV).toLocaleString('en-IN')}</div>
          <span className="metric-sub">
            Bespoke AOV: ₹{Math.round(customAOV).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="metric-card">
          <span className="metric-label">TOTAL ORDERS</span>
          <div className="metric-value">{totalOrdersCount}</div>
          <span className="metric-sub">
            {activeProductsCount} catalog designs in showcase
          </span>
        </div>
      </div>

      {/* PIPELINE & FABRICATION STAGE FUNNEL */}
      <div style={{ margin: '2rem 0', background: '#fff', border: '1px solid #eaeaea', padding: '1.8rem', borderRadius: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '0.8rem' }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: '500', color: '#1a1a1a' }}>
              Atelier Fabrication & Pipeline Funnel
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', color: '#666' }}>
              Live distribution of custom orders across atelier production stages
            </p>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '700' }}>
            Pipeline Total: ₹{(pipelineMetrics.activePipelineValue + pipelineMetrics.stages.delivered.value).toLocaleString('en-IN')}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {Object.entries(pipelineMetrics.stages).map(([key, st]) => (
            <div 
              key={key} 
              style={{ 
                background: '#fafaf9', 
                border: '1px solid #eee', 
                borderTop: `3px solid ${st.color}`,
                padding: '1.2rem', 
                borderRadius: '3px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.6rem', fontWeight: '800', letterSpacing: '0.08em', color: '#8c6239', background: 'rgba(140,98,57,0.1)', padding: '0.15rem 0.4rem', borderRadius: '2px' }}>{st.stageCode}</span>
                <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#1a1a1a' }}>{st.count}</span>
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#333', marginTop: '0.2rem' }}>
                {st.label}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#8c6239', marginTop: '0.2rem' }}>
                ₹{st.value.toLocaleString('en-IN')}
              </div>
              <span style={{ fontSize: '0.65rem', color: '#999' }}>
                {st.count === 1 ? '1 client piece' : `${st.count} client pieces`}
              </span>
            </div>
          ))}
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
        <div className="chart-box wishlist-ranks-box">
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

        {/* INQUIRY TELEMETRY & LEAD ACQUISITION BREAKDOWN */}
        <div className="chart-box" style={{ background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <i className="ph ph-whatsapp-logo" style={{ color: '#25D366' }}></i> WhatsApp Inquiry Acquisition
            </h3>
            <span style={{ fontSize: '0.65rem', fontWeight: '800', background: 'rgba(37,211,102,0.12)', color: '#128C7E', padding: '0.2rem 0.6rem', borderRadius: '2px' }}>
              {inquiryConversionMetrics.rate}% CONVERSION
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem', marginTop: '1rem' }}>
            <div style={{ background: '#faf9f6', padding: '0.9rem', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '2px' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#666', letterSpacing: '0.05em', display: 'block', textTransform: 'uppercase' }}>PRODUCT QUOTES</span>
              <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#1a1a1a', marginTop: '0.2rem' }}>
                {inquiryConversionMetrics.channels.product}
              </div>
              <span style={{ fontSize: '0.65rem', color: '#8c6239' }}>Direct design links</span>
            </div>

            <div style={{ background: '#faf9f6', padding: '0.9rem', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '2px' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#666', letterSpacing: '0.05em', display: 'block', textTransform: 'uppercase' }}>BESPOKE COMMISSIONS</span>
              <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#8c6239', marginTop: '0.2rem' }}>
                {inquiryConversionMetrics.channels.bespoke}
              </div>
              <span style={{ fontSize: '0.65rem', color: '#8c6239' }}>3D customizer blueprints</span>
            </div>

            <div style={{ background: '#faf9f6', padding: '0.9rem', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '2px' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#666', letterSpacing: '0.05em', display: 'block', textTransform: 'uppercase' }}>BAG & MULTI-PIECE</span>
              <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#1a1a1a', marginTop: '0.2rem' }}>
                {inquiryConversionMetrics.channels.cart}
              </div>
              <span style={{ fontSize: '0.65rem', color: '#8c6239' }}>Curated selections</span>
            </div>

            <div style={{ background: '#faf9f6', padding: '0.9rem', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '2px' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#666', letterSpacing: '0.05em', display: 'block', textTransform: 'uppercase' }}>TOTAL CLICKS</span>
              <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#128C7E', marginTop: '0.2rem' }}>
                {inquiryConversionMetrics.totalInquiries}
              </div>
              <span style={{ fontSize: '0.65rem', color: '#128C7E' }}>{totalOrdersCount} orders booked</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdminUpload = () => (
    <form className="admin-form-view animate-fade" onSubmit={handleProductUpload}>
      <h3>Publish New Fine Jewelry Blueprint</h3>
      <p style={{ color: '#666', fontSize: '0.85rem', marginBottom: '2.5rem' }}>
        Fill in comprehensive standard jewelry specifications. All details will be formatted for clients to review and inquire directly on WhatsApp.
      </p>

      <div className="form-grid">
        <div className="input-group">
          <label>DESIGN NAME *</label>
          <input type="text" placeholder="e.g. Cathedral Arch Solitaire Ring" value={newPdtName} onChange={(e) => setNewPdtName(e.target.value)} required />
        </div>

        <div className="input-group">
          <label>CATALOG CATEGORY *</label>
          <select value={newPdtCategory} onChange={(e) => setNewPdtCategory(e.target.value)} required>
            <option value="RINGS">RINGS</option>
            <option value="EARRINGS">EARRINGS</option>
            <option value="PENDANTS">PENDANTS</option>
            <option value="BRACELETS">BRACELETS</option>
            <option value="SOLITAIRES">SOLITAIRES</option>
          </select>
        </div>

        <div className="input-group">
          <label>BASE REFERENCE RATE (₹) *</label>
          <input type="number" placeholder="e.g. 250000" value={newPdtPrice} onChange={(e) => setNewPdtPrice(e.target.value)} required />
        </div>

        <div className="input-group">
          <label>METAL PURITY & ALLOY *</label>
          <select value={newPdtMaterial} onChange={(e) => setNewPdtMaterial(e.target.value)} required>
            <option value="">Select Metal Purity</option>
            <option value="18K Yellow Gold">18K Yellow Gold</option>
            <option value="18K White Gold">18K White Gold</option>
            <option value="18K Rose Gold">18K Rose Gold</option>
            <option value="14K Yellow Gold">14K Yellow Gold</option>
            <option value="14K White Gold">14K White Gold</option>
            <option value="14K Rose Gold">14K Rose Gold</option>
            <option value="9K Yellow Gold">9K Yellow Gold</option>
            <option value="9K White Gold">9K White Gold</option>
            <option value="9K Rose Gold">9K Rose Gold</option>
            <option value="Platinum 950">Platinum 950</option>
            <option value="Custom Alloy / Other">Custom Alloy / Other</option>
          </select>
        </div>

        <div className="input-group">
          <label>GROSS & NET METAL WEIGHT (G)</label>
          <input 
            type="text" 
            value={newPdtWeight} 
            onChange={(e) => setNewPdtWeight(e.target.value)} 
            placeholder="e.g. 5.000"
          />
        </div>

        <div className="input-group">
          <label>DIAMOND & GEMSTONE DETAILS (CT)</label>
          <input 
            type="text" 
            value={newPdtStoneDetails} 
            onChange={(e) => setNewPdtStoneDetails(e.target.value)} 
            placeholder="e.g. 1.000 (1.000ct Round Brilliant VVS1 • E-F Color)"
          />
        </div>

        <div className="input-group">
          <label>DIMENSIONS & SIZING PARAMETERS</label>
          <input 
            type="text" 
            value={newPdtDimensions} 
            onChange={(e) => setNewPdtDimensions(e.target.value)} 
            placeholder="e.g. Band width 2.2mm • Ring Sizes 10-18 (Custom on WhatsApp)"
          />
        </div>

        <div className="input-group full-width">
          <label>SEARCH TAGS (COMMA SEPARATED)</label>
          <input type="text" placeholder="e.g. solitaire, diamond ring, 18k gold, engagement, bespoke, minimalist" value={newPdtTags} onChange={(e) => setNewPdtTags(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '2rem', gridColumn: '1 / -1', margin: '0.5rem 0' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
            <input type="checkbox" checked={newPdtIsNewArrival} onChange={(e) => setNewPdtIsNewArrival(e.target.checked)} />
            MARK AS NEW ARRIVAL
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', color: '#1a1a1a' }}>
            <input type="checkbox" checked={newPdtIsBestSeller} onChange={(e) => setNewPdtIsBestSeller(e.target.checked)} />
            MARK AS SIGNATURE CREATION / BEST SELLER
          </label>
        </div>

        <div className="input-group full-width">
          <label>CARE & PRESERVATION INSTRUCTIONS</label>
          <textarea 
            value={newPdtCareInstructions} 
            onChange={(e) => setNewPdtCareInstructions(e.target.value)} 
            placeholder="e.g. Store in original suede box. Clean with lukewarm water and soft microfiber cloth. Avoid direct contact with perfumes or household chemicals."
            style={{ minHeight: '60px' }}
          />
        </div>

        <div className="input-group full-width">
          <label>DESIGN NARRATIVE & STORY DESCRIPTION *</label>
          <textarea placeholder="Describe the structural and architectural inspiration, gemstone craftsmanship, and styling notes..." value={newPdtDesc} onChange={(e) => setNewPdtDesc(e.target.value)} required />
        </div>

        {/* PHOTO ATTACHMENT SECTION (product-images bucket) */}
        <div className="input-group full-width file-upload" style={{ background: '#faf9f6', padding: '1.25rem', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label style={{ margin: 0, fontWeight: '700', fontSize: '0.75rem', letterSpacing: '0.06em', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <i className="ph ph-image" style={{ fontSize: '1rem', color: '#8c6239' }}></i>
              PRODUCT PHOTOGRAPHY (MAX 6 PHOTOS)
            </label>
            <span style={{ fontSize: '0.6rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.04em' }}>
              BUCKET: product-images
            </span>
          </div>
          <p className="help-text" style={{ margin: '0 0 0.8rem 0' }}>Attach up to 6 high-resolution still photographs. The first photo serves as the primary catalog cover.</p>
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={(e) => {
              const files = Array.from(e.target.files);
              const validPhotos = files.filter(f => !isVideoFile(f));
              const videos = files.filter(f => isVideoFile(f));
              if (videos.length > 0) {
                alert("Video files detected. Please use the dedicated 'PRODUCT SHOWCASE VIDEO' section below for videos.");
              }
              if (newPdtFiles.length + validPhotos.length > 6) {
                alert("A maximum of 6 still photos can be attached.");
                return;
              }
              setNewPdtFiles(prev => [...prev, ...validPhotos]);
            }} 
          />
          
          {newPdtFiles.length > 0 && (
            <div className="selected-files-preview-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem', marginTop: '1.2rem' }}>
              {newPdtFiles.map((file, index) => {
                const previewUrl = URL.createObjectURL(file);
                return (
                  <div key={index} className="file-preview-card" style={{ border: index === 0 ? '2px solid #8c6239' : '1px solid rgba(0,0,0,0.08)', padding: '0.8rem', background: '#fff', display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative', borderRadius: '3px' }}>
                    {index === 0 && (
                      <span style={{ position: 'absolute', top: '4px', left: '4px', background: '#8c6239', color: '#fff', fontSize: '0.5rem', fontWeight: '800', padding: '0.15rem 0.4rem', borderRadius: '2px', letterSpacing: '0.05em', zIndex: 2 }}>
                        COVER
                      </span>
                    )}
                    <button 
                      type="button" 
                      onClick={() => setNewPdtFiles(prev => prev.filter((_, i) => i !== index))}
                      style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700', zIndex: 2 }}
                      title="Remove photo"
                    >
                      ×
                    </button>
                    <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', overflow: 'hidden' }}>
                      <img src={previewUrl} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                          title="Move left (set as cover)"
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

        {/* SHOWCASE VIDEO SECTION (product-videos bucket) */}
        <div className="input-group full-width file-upload" style={{ background: '#faf9f6', padding: '1.25rem', border: '1px solid rgba(140, 98, 57, 0.2)', borderRadius: '4px', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <label style={{ margin: 0, fontWeight: '700', fontSize: '0.75rem', letterSpacing: '0.06em', color: '#8c6239', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <i className="ph ph-video-camera" style={{ fontSize: '1.1rem' }}></i>
              PRODUCT SHOWCASE VIDEO (OPTIONAL MP4 / WEBM / MOV)
            </label>
            <span style={{ fontSize: '0.6rem', background: '#8c6239', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '2px', fontWeight: '700', letterSpacing: '0.04em' }}>
              VAULT: product-videos
            </span>
          </div>
          <p className="help-text" style={{ margin: '0 0 1rem 0' }}>
            Upload cinematic rotation or light-luster video (max 100MB). Videos are automatically stored in the dedicated <code>product-videos</code> storage bucket and integrated into client 360° and video showcase players.
          </p>

          {newPdtVideos.length === 0 ? (
            /* Interactive Luxury Video Placeholder */
            <label 
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2.5rem 1.5rem',
                border: '2px dashed rgba(140, 98, 57, 0.35)',
                borderRadius: '4px',
                background: '#fff',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#8c6239'; e.currentTarget.style.background = 'rgba(140, 98, 57, 0.02)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(140, 98, 57, 0.35)'; e.currentTarget.style.background = '#fff'; }}
            >
              <input 
                type="file" 
                accept="video/mp4,video/webm,video/ogg,video/quicktime,video/*" 
                style={{ display: 'none' }}
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  const validVideos = files.filter(f => isVideoFile(f));
                  if (validVideos.length === 0) {
                    alert("Please select a valid video file (MP4, WebM, MOV).");
                    return;
                  }
                  setNewPdtVideos(validVideos.slice(0, 2));
                }}
              />
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(140, 98, 57, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.8rem', color: '#8c6239' }}>
                <i className="ph ph-video-camera" style={{ fontSize: '1.8rem' }}></i>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.06em', color: '#1a1a1a', textTransform: 'uppercase' }}>
                + CLICK TO ATTACH SHOWCASE VIDEO
              </span>
              <span style={{ fontSize: '0.7rem', color: '#777', marginTop: '0.35rem' }}>
                High-definition motion clip • Uploads to <code>product-videos</code> bucket
              </span>
            </label>
          ) : (
            /* Video Attached: Interactive Player Preview Card */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                {newPdtVideos.map((file, index) => {
                  const videoUrl = URL.createObjectURL(file);
                  const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
                  return (
                    <div key={index} style={{ border: '1px solid rgba(140, 98, 57, 0.3)', padding: '1rem', background: '#fff', borderRadius: '4px', position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.05em' }}>
                          SHOWCASE VIDEO {index + 1}
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setNewPdtVideos(prev => prev.filter((_, i) => i !== index))}
                          style={{ background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '22px', height: '22px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}
                          title="Remove video"
                        >
                          ×
                        </button>
                      </div>

                      {/* Video player preview */}
                      <div style={{ width: '100%', maxHeight: '180px', background: '#000', borderRadius: '2px', overflow: 'hidden' }}>
                        <video 
                          src={videoUrl} 
                          controls 
                          muted 
                          style={{ width: '100%', maxHeight: '180px', objectFit: 'contain' }}
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: '#666' }}>
                        <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '170px' }}>{file.name}</span>
                        <span style={{ fontWeight: '600', color: '#8c6239' }}>{sizeMb} MB</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {newPdtVideos.length < 2 && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', color: '#8c6239', fontWeight: '700', cursor: 'pointer', alignSelf: 'flex-start' }}>
                  <input 
                    type="file" 
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,video/*" 
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      const validVideos = files.filter(f => isVideoFile(f));
                      if (validVideos.length > 0) {
                        setNewPdtVideos(prev => [...prev, ...validVideos.slice(0, 1)]);
                      }
                    }}
                  />
                  <i className="ph ph-plus-circle" style={{ fontSize: '1rem' }}></i>
                  Add Secondary Video Angle
                </label>
              )}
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
                      <span className="custom-badge" style={{ backgroundColor: '#8c6239', color: '#fff', border: 'none' }}>GIFT WRAP</span>
                    )}
                    <i className={`ph ph-caret-down expand-icon ${expandedOrderId === order.id ? 'open' : ''}`}></i>
                  </div>
                </div>

                {expandedOrderId === order.id && (
                  <div className="order-expanded-details animate-fade">
                    <div className="items-header">ORDER PRODUCTS</div>
                    <div className="items-list">
                      {order.order_items?.map((item) => (
                        <div key={item.id} className="order-detail-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                            <img src={item.product?.image || '/home/fallback.png'} alt={`${item.product?.name || 'Order Item'} - Gothic Architectural Jewelry Design purchased blueprint`} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                            <div className="item-details" style={{ flex: 1 }}>
                              <h4>{item.product?.name}</h4>
                              <p>{item.product?.specs || 'Bespoke parameters'}</p>
                              <span>Quantity: {item.quantity} × ₹{parseFloat(item.price_at_purchase).toLocaleString('en-IN')}</span>
                            </div>
                          </div>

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
                      ))}
                    </div>
                    
                    <div className="shipping-details">
                      <label>SHIPPING DESTINATION</label>
                      <p>{order.shipping_address}</p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#888', marginTop: '0.5rem', background: '#faf9f6', padding: '0.5rem 1rem', border: '1px solid rgba(0,0,0,0.02)', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                          {order.shipping_cost > 0 && <span>Shipping Cost: ₹{parseFloat(order.shipping_cost).toLocaleString('en-IN')}</span>}
                          {order.gst_amount > 0 && <span>GST component: ₹{parseFloat(order.gst_amount).toLocaleString('en-IN')}</span>}
                        </div>
                      </div>

                      {/* Admin Tracking Input */}
                      <div className="admin-tracking-container" style={{ marginTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1rem' }} onClick={(e) => e.stopPropagation()}>
                        <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                          Shipping Tracking Number
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input 
                            type="text" 
                            placeholder="Enter Sequel Docket / Tracking Number (e.g. SEQ12345678)" 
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
                          <strong style={{ color: '#8c6239', display: 'block', marginBottom: '0.25rem' }}>GIFT MESSAGE ATTACHED:</strong>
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
                              <img src={booking.customization.reference_image} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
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
                    <div className="action-buttons" style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                      {(booking.status === 'pending' || booking.status === 'postponed') && (
                        <>
                          <button className="confirm" onClick={() => handleBookingStatusChange(booking.id, 'confirmed', booking.user_id)}>APPROVE</button>
                          <button className="confirm" style={{ backgroundColor: '#8c6239' }} onClick={() => handlePostponeBooking(booking)}>RESCHEDULE</button>
                          <button className="cancel" onClick={() => handleBookingStatusChange(booking.id, 'cancelled', booking.user_id)}>DECLINE</button>
                        </>
                      )}
                      <button
                        style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.45rem 0.8rem', fontSize: '0.62rem', fontWeight: '700', letterSpacing: '0.06em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', transition: 'background 0.2s' }}
                        onMouseEnter={(e) => e.target.style.background = '#8c6239'}
                        onMouseLeave={(e) => e.target.style.background = '#1a1a1a'}
                        onClick={() => openOrderManagement(booking)}
                      >
                        <i className="ph ph-gear"></i> MANAGE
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

  // ============================================================
  // DEDICATED ADMIN ORDER MANAGEMENT TAB
  // ============================================================
  const renderAdminOrderManagement = () => {
    // Filter & Search logic
    const filteredBookings = bookings.filter((b) => {
      const meta = getBookingMeta(b);
      const q = orderMgmtSearch.trim().toLowerCase();
      const matchesSearch = !q || (
        (b.id && b.id.toLowerCase().includes(q)) ||
        (meta.customer_name && meta.customer_name.toLowerCase().includes(q)) ||
        (meta.customer_email && meta.customer_email.toLowerCase().includes(q)) ||
        (meta.product_details && meta.product_details.toLowerCase().includes(q)) ||
        (b.customization?.jewelry_type && b.customization.jewelry_type.toLowerCase().includes(q)) ||
        (b.customization?.foundation && b.customization.foundation.toLowerCase().includes(q))
      );

      const ps = meta.production_status || 'pending';
      const matchesStatus = orderMgmtFilterStatus === 'all' || 
        (orderMgmtFilterStatus === 'pending' && (!ps || ps === 'pending')) ||
        (ps === orderMgmtFilterStatus);

      return matchesSearch && matchesStatus;
    });

    const countInProd = bookings.filter(b => getBookingMeta(b).production_status === 'in_production').length;
    const countReady = bookings.filter(b => getBookingMeta(b).production_status === 'ready').length;
    const countDelivered = bookings.filter(b => getBookingMeta(b).production_status === 'delivered').length;
    const countPending = bookings.filter(b => {
      const s = getBookingMeta(b).production_status;
      return !s || s === 'pending';
    }).length;

    return (
      <div className="admin-list-view animate-fade">
        {/* Top Header Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1.5rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
              <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase', background: 'rgba(140,98,57,0.08)', padding: '0.2rem 0.6rem', borderRadius: '2px' }}>
                ATELIER LOGISTICS & PRODUCTION DESK
              </span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: '400', margin: '0.2rem 0 0.4rem 0' }}>
              Custom Order & Production Management
            </h2>
            <p style={{ color: '#666', fontSize: '0.85rem', margin: 0 }}>
              Track manufacturing progress, set delivery deadlines, log manufacturer receipt dates, upload production images, and register custom user orders.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={exportFinancialLedgerCSV}
              style={{
                background: '#fff',
                color: '#1a1a1a',
                border: '1px solid rgba(0,0,0,0.15)',
                padding: '0.85rem 1.4rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderRadius: '2px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#8c6239'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#8c6239'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#1a1a1a'; e.currentTarget.style.borderColor = 'rgba(0,0,0,0.15)'; }}
              title="Download full order ledger as CSV"
            >
              <i className="ph ph-file-csv" style={{ fontSize: '1.1rem' }}></i>
              EXPORT LEDGER (CSV)
            </button>

            <button
              type="button"
              onClick={() => {
                resetCreateOrderForm();
                setShowCreateOrderModal(true);
              }}
              style={{
                background: '#1a1a1a',
                color: '#fff',
                border: 'none',
                padding: '0.85rem 1.6rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = '#8c6239'}
              onMouseLeave={(e) => e.target.style.background = '#1a1a1a'}
            >
              <i className="ph ph-plus-circle" style={{ fontSize: '1.1rem' }}></i>
              + CUSTOM ORDER (LOG FOR USER)
            </button>
          </div>
        </div>

        {/* Metric KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(0,0,0,0.06)', borderTop: '3px solid #1a1a1a' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#666', textTransform: 'uppercase', fontWeight: '700' }}>TOTAL CUSTOM ORDERS</span>
            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#1a1a1a', marginTop: '0.4rem' }}>{bookings.length}</div>
          </div>
          <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(0,0,0,0.06)', borderTop: '3px solid #8c6239' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', fontWeight: '700' }}>PENDING VALIDATION</span>
            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#8c6239', marginTop: '0.4rem' }}>{countPending}</div>
          </div>
          <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(0,0,0,0.06)', borderTop: '3px solid #c5a059' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#c5a059', textTransform: 'uppercase', fontWeight: '700' }}>IN PRODUCTION (MFG)</span>
            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#c5a059', marginTop: '0.4rem' }}>{countInProd}</div>
          </div>
          <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(0,0,0,0.06)', borderTop: '3px solid #1a1a1a' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#1a1a1a', textTransform: 'uppercase', fontWeight: '700' }}>READY FOR CLIENT</span>
            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#1a1a1a', marginTop: '0.4rem' }}>{countReady}</div>
          </div>
          <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(0,0,0,0.06)', borderTop: '3px solid #666666' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#666666', textTransform: 'uppercase', fontWeight: '700' }}>DELIVERED</span>
            <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#666666', marginTop: '0.4rem' }}>{countDelivered}</div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem', background: '#faf9f6', padding: '0.8rem 1.2rem', border: '1px solid rgba(0,0,0,0.05)' }}>
          {/* Search box */}
          <div style={{ position: 'relative', minWidth: '280px', flex: '1 1 300px' }}>
            <i className="ph ph-magnifying-glass" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888' }}></i>
            <input
              type="text"
              placeholder="Search by Client Name, Email, Order #, Specs..."
              value={orderMgmtSearch}
              onChange={(e) => setOrderMgmtSearch(e.target.value)}
              style={{ width: '100%', padding: '0.6rem 0.8rem 0.6rem 2.2rem', border: '1px solid rgba(0,0,0,0.1)', background: '#fff', fontSize: '0.8rem', outline: 'none' }}
            />
            {orderMgmtSearch && (
              <button
                type="button"
                onClick={() => setOrderMgmtSearch('')}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '0.8rem' }}
              >
                ×
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'ALL' },
              { id: 'pending', label: 'PENDING' },
              { id: 'in_production', label: 'IN PRODUCTION' },
              { id: 'ready', label: 'READY' },
              { id: 'delivered', label: 'DELIVERED' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOrderMgmtFilterStatus(tab.id)}
                style={{
                  border: 'none',
                  background: orderMgmtFilterStatus === tab.id ? '#1a1a1a' : '#fff',
                  color: orderMgmtFilterStatus === tab.id ? '#fff' : '#666',
                  padding: '0.45rem 0.9rem',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  boxShadow: orderMgmtFilterStatus === tab.id ? '0 2px 6px rgba(0,0,0,0.15)' : 'none',
                  border: '1px solid rgba(0,0,0,0.06)'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Order Cards List */}
        {filteredBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', background: '#fff', border: '1px solid rgba(0,0,0,0.06)' }}>
            <i className="ph ph-tray" style={{ fontSize: '2.5rem', color: '#bbb', marginBottom: '0.8rem', display: 'block' }}></i>
            <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>No custom orders found matching your search criteria.</p>
            {orderMgmtSearch && (
              <button
                type="button"
                onClick={() => { setOrderMgmtSearch(''); setOrderMgmtFilterStatus('all'); }}
                style={{ marginTop: '1rem', background: 'none', border: '1px solid #8c6239', color: '#8c6239', padding: '0.4rem 1rem', fontSize: '0.72rem', cursor: 'pointer' }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {filteredBookings.map((booking) => {
              const meta = getBookingMeta(booking);
              const ps = meta.production_status || 'pending';
              const statusStyles = {
                pending: { bg: '#faf6f0', text: '#8c6239', border: '1px solid rgba(140,98,57,0.35)', leftBar: '#8c6239' },
                in_production: { bg: '#1a1a1a', text: '#c5a059', border: '1px solid rgba(197,160,89,0.4)', leftBar: '#c5a059' },
                ready: { bg: '#8c6239', text: '#ffffff', border: 'none', leftBar: '#1a1a1a' },
                delivered: { bg: '#2b2926', text: '#e5e2dc', border: 'none', leftBar: '#666666' },
                cancelled: { bg: '#faf0f0', text: '#882222', border: '1px solid #edd', leftBar: '#882222' }
              };
              const currStyle = statusStyles[ps] || { bg: '#f5f5f3', text: '#666', border: 'none', leftBar: '#888' };

              return (
                <div
                  key={booking.id}
                  style={{
                    background: '#fff',
                    border: '1px solid rgba(0,0,0,0.07)',
                    borderLeft: `4px solid ${currStyle.leftBar}`,
                    padding: '1.6rem 2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.2rem',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
                  }}
                >
                  {/* Header Row: Client & Status */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
                          ORDER #{booking.id?.substring(0, 8).toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: '#888' }}>•</span>
                        <span style={{ fontSize: '0.7rem', color: '#777' }}>
                          Logged on {booking.created_at ? new Date(booking.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                        </span>
                      </div>
                      <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#1a1a1a', marginTop: '0.3rem' }}>
                        {meta.customer_name || booking.profile?.name || 'Valued Client'}{' '}
                        {(meta.customer_email || booking.profile?.email) && (
                          <span style={{ fontWeight: '400', color: '#666', fontSize: '0.85rem' }}>— {meta.customer_email || booking.profile?.email}</span>
                        )}
                        {(meta.customer_phone || booking.profile?.phone) && (
                          <span style={{ fontWeight: '400', color: '#888', fontSize: '0.8rem' }}> ({meta.customer_phone || booking.profile?.phone})</span>
                        )}
                      </div>
                      <div style={{ marginTop: '0.4rem', fontSize: '0.82rem', color: '#444' }}>
                        {booking.customization ? (
                          <span>
                            <strong style={{ color: '#1a1a1a' }}>{booking.customization.jewelry_type || 'JEWELRY'}</strong>
                            {booking.customization.foundation && ` · ${booking.customization.foundation}`}
                            {booking.customization.geometry && ` · ${booking.customization.geometry}`}
                            {booking.customization.chosen_size && ` · Size ${booking.customization.chosen_size}`}
                            {booking.customization.metal_weight && ` · ${booking.customization.metal_weight}g`}
                          </span>
                        ) : (
                          <span style={{ fontStyle: 'italic', color: '#888' }}>Custom Bespoke Piece</span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                      <span
                        style={{
                          background: currStyle.bg,
                          color: currStyle.text,
                          border: currStyle.border,
                          fontSize: '0.65rem',
                          fontWeight: '800',
                          letterSpacing: '0.12em',
                          padding: '0.35rem 0.9rem',
                          textTransform: 'uppercase',
                          borderRadius: '2px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}
                      >
                        <i className="ph ph-circle-fill" style={{ fontSize: '0.45rem' }}></i>
                        {ps.replace('_', ' ')}
                      </span>
                      {meta.quoted_price ? (
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: '700', color: '#8c6239', display: 'block' }}>
                            ₹{Number(meta.quoted_price).toLocaleString('en-IN')}
                          </span>
                          {(() => {
                            const casting = parseFloat(meta.casting_cost || 0);
                            const gemstone = parseFloat(meta.gemstone_cost || 0);
                            const shipping = parseFloat(meta.shipping_cost || 0);
                            const totalCost = casting + gemstone + shipping;
                            if (totalCost > 0) {
                              const gross = parseFloat(meta.quoted_price);
                              const netProfit = gross - totalCost;
                              const margin = gross > 0 ? ((netProfit / gross) * 100).toFixed(1) : '0.0';
                              return (
                                <span style={{ fontSize: '0.62rem', fontWeight: '700', color: netProfit >= 0 ? '#2e7d32' : '#c62828', display: 'block', marginTop: '0.1rem' }}>
                                  Profit: ₹{Math.round(netProfit).toLocaleString('en-IN')} ({margin}%)
                                </span>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#999', fontStyle: 'italic' }}>Quote Pending</span>
                      )}
                    </div>
                  </div>

                  {/* Manufacturing & Delivery Timelines Banner */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: '#faf9f6', padding: '1rem 1.2rem', border: '1px solid rgba(0,0,0,0.04)' }}>
                    {/* Desired Receiving Date (From Manufacturer) */}
                    <div>
                      <span style={{ fontWeight: '800', color: '#8c6239', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        <i className="ph ph-factory" style={{ fontSize: '0.85rem' }}></i> Roseann Receives From Manufacturer By:
                      </span>
                      <div style={{ fontSize: '0.9rem', color: meta.receiving_date ? '#8c6239' : '#999', fontWeight: meta.receiving_date ? '700' : '400', marginTop: '0.2rem' }}>
                        {meta.receiving_date ? new Date(meta.receiving_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set yet'}
                      </div>
                    </div>

                    {/* Desired Delivery Date (To Client) */}
                    <div>
                      <span style={{ fontWeight: '800', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        <i className="ph ph-truck" style={{ fontSize: '0.85rem' }}></i> Desired Delivery Date To Client:
                      </span>
                      <div style={{ fontSize: '0.9rem', color: meta.desired_delivery_date ? '#1a1a1a' : '#999', fontWeight: meta.desired_delivery_date ? '700' : '400', marginTop: '0.2rem' }}>
                        {meta.desired_delivery_date ? new Date(meta.desired_delivery_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set yet'}
                      </div>
                    </div>

                    {/* Booking/Consultation Date */}
                    <div>
                      <span style={{ fontWeight: '700', color: '#666', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        <i className="ph ph-calendar" style={{ fontSize: '0.85rem' }}></i> Inquiry / Booking Date:
                      </span>
                      <div style={{ fontSize: '0.85rem', color: '#444', marginTop: '0.2rem' }}>
                        {booking.booking_date ? new Date(booking.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </div>
                    </div>
                  </div>

                  {/* Product Details & Internal Notes */}
                  {(meta.product_details || meta.internal_notes) && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
                      {meta.product_details && (
                        <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', padding: '1rem' }}>
                          <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
                            Product Specifications & Details
                          </span>
                          <p style={{ fontSize: '0.82rem', color: '#333', margin: 0, lineHeight: '1.55', whiteSpace: 'pre-wrap' }}>
                            {meta.product_details}
                          </p>
                        </div>
                      )}
                      {meta.internal_notes && (
                        <div style={{ background: '#fffbf5', border: '1px solid rgba(140,98,57,0.15)', padding: '1rem' }}>
                          <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
                            Internal Workshop & Manufacturer Notes
                          </span>
                          <p style={{ fontSize: '0.82rem', color: '#555', margin: 0, lineHeight: '1.55', fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
                            {meta.internal_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Production & Reference Images */}
                  {meta.production_images && meta.production_images.length > 0 && (
                    <div>
                      <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#1a1a1a', textTransform: 'uppercase', display: 'block', marginBottom: '0.6rem' }}>
                        Production & Reference Imagery
                      </span>
                      <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                        {meta.production_images.map((img, i) => (
                          <a key={`prod-${i}`} href={img} target="_blank" rel="noreferrer" style={{ position: 'relative', display: 'inline-block' }}>
                            <img
                              src={img}
                              alt={`Production ${i + 1}`}
                              style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid rgba(0,0,0,0.12)', borderRadius: '3px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}
                              onError={(e) => { e.target.src = '/home/fallback.png'; }}
                            />
                            <span style={{ position: 'absolute', bottom: '3px', right: '3px', background: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: '0.5rem', padding: '0.1rem 0.3rem', borderRadius: '2px', fontWeight: '700' }}>
                              REF #{i+1}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '0.9rem', flexWrap: 'wrap', gap: '0.8rem' }}>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomOrder(booking)}
                      style={{
                        background: 'transparent',
                        color: '#a93226',
                        border: '1px solid rgba(169,50,38,0.25)',
                        padding: '0.65rem 1.2rem',
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        transition: 'all 0.2s ease',
                        borderRadius: '2px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#a93226';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.borderColor = '#a93226';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#a93226';
                        e.currentTarget.style.borderColor = 'rgba(169,50,38,0.25)';
                      }}
                    >
                      <i className="ph ph-trash" style={{ fontSize: '0.9rem' }}></i>
                      DELETE ORDER
                    </button>

                    <button
                      type="button"
                      onClick={() => openOrderManagement(booking)}
                      style={{
                        background: '#1a1a1a',
                        color: '#fff',
                        border: 'none',
                        padding: '0.75rem 1.6rem',
                        fontSize: '0.72rem',
                        fontWeight: '700',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'background 0.2s ease',
                        borderRadius: '2px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#8c6239'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#1a1a1a'}
                    >
                      <i className="ph ph-gear-six" style={{ fontSize: '0.95rem' }}></i>
                      MANAGE TIMELINES & PRODUCTION
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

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
                        <img src={pdt.image || '/home/fallback.png'} alt={pdt.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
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
            <div className="dossier-avatar-container" onClick={() => !avatarUploading && avatarInputRef.current?.click()}>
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
                {avatarUploading && (
                  <div className="avatar-loading-overlay">
                    <div className="avatar-spinner"></div>
                    <span className="avatar-loading-text">UPLOADING...</span>
                  </div>
                )}
              </div>
              <button className="edit-avatar-icon-btn" title="Upload Portrait" disabled={avatarUploading} onClick={(e) => { e.stopPropagation(); !avatarUploading && avatarInputRef.current?.click(); }}>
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

          {/* DIRECT WHATSAPP CONCIERGE & ORDER STATUS */}
          <section className="dossier-section animate-fade">
            <div className="section-header">
              <h2 className="section-title">Direct Order & Concierge Service</h2>
            </div>
            <div style={{
              background: '#ffffff',
              border: '1px solid rgba(140, 98, 57, 0.15)',
              padding: '2.5rem',
              marginBottom: '3rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
                  1-ON-1 ATELIER DIRECT LINE
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', margin: 0, fontWeight: '400', color: '#1a1a1a' }}>
                Personalized Orders & Concierge Dispatch
              </h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#555', lineHeight: '1.7', maxWidth: '700px' }}>
                At Roseann Atelier, every piece is crafted with architectural precision. All orders, price consultations, sizing guidance, and courier tracking are coordinated directly with our founder over WhatsApp to ensure an intimate, bespoke experience.
              </p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                <a 
                  href="https://wa.me/919947337800?text=Hello%20Roseann%20Atelier%2C%20I%20would%20like%20to%20inquire%20about%20my%20order%20status." 
                  target="_blank" 
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    background: '#1a1a1a',
                    color: '#ffffff',
                    padding: '0.9rem 1.8rem',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    letterSpacing: '0.12em',
                    textDecoration: 'none',
                    borderRadius: '2px',
                    textTransform: 'uppercase',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#8c6239'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#1a1a1a'}
                >
                  <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.2rem' }}></i>
                  INQUIRE ON WHATSAPP (+91 99473 37800)
                </a>
              </div>
            </div>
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
                  <div key={booking.id} className={`client-booking-card ${booking.status}`} style={{ border: '1px solid rgba(0,0,0,0.08)', padding: '2rem', background: '#fff', position: 'relative', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                          <span style={{ fontSize: '0.6rem', letterSpacing: '0.15em', fontWeight: '700', color: '#8c6239', textTransform: 'uppercase', background: 'rgba(140,98,57,0.08)', padding: '0.2rem 0.6rem', borderRadius: '2px' }}>
                            {booking.type === 'custom_order' ? 'Bespoke Fine Jewelry' : booking.type === 'atelier_visit' ? 'Showroom Visit' : 'Digital Zoom'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#888', fontWeight: '600', letterSpacing: '0.05em' }}>
                            REF-{booking.id.substring(0,8).toUpperCase()}
                          </span>
                        </div>
                        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', margin: '0 0 0.2rem 0', fontWeight: '400' }}>
                          {booking.product_details ? booking.product_details.split('\n')[0] : (booking.customization?.jewelry_type ? `Custom ${booking.customization.jewelry_type}` : 'Bespoke Masterpiece')}
                        </h4>
                        <span style={{ fontSize: '0.75rem', color: '#666', display: 'block' }}>
                          Order Logged: {new Date(booking.created_at || booking.booking_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                        <span className={`status-pill ${booking.production_status || booking.status}`} style={{ textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.3rem 0.8rem' }}>
                          {booking.production_status ? (booking.production_status === 'in_production' ? 'IN FABRICATION' : booking.production_status.toUpperCase()) : (booking.status || 'PENDING').toUpperCase()}
                        </span>
                        {(booking.quoted_price || booking.customization?.calculated_price) && (
                          <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#8c6239' }}>
                            ₹{parseFloat(booking.quoted_price || booking.customization.calculated_price).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* PRODUCTION TIMELINE PROGRESS BAR */}
                    <div style={{ background: '#faf9f6', padding: '1rem 1.2rem', margin: '1.2rem 0', border: '1px solid rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase' }}>
                          FABRICATION STAGE
                        </span>
                        {booking.desired_delivery_date && (
                          <span style={{ fontSize: '0.75rem', color: '#1a1a1a', fontWeight: '600' }}>
                            <i className="ph ph-calendar-check" style={{ marginRight: '0.3rem', color: '#8c6239' }}></i>
                            Target Delivery: {new Date(booking.desired_delivery_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>

                      {/* 4-Step Visual Progress Bar */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginTop: '0.5rem' }}>
                        {[
                          { key: 'pending', label: '1. Order Registered' },
                          { key: 'in_production', label: '2. In Fabrication' },
                          { key: 'ready', label: '3. Quality Inspected' },
                          { key: 'delivered', label: '4. Dispatched / Delivered' }
                        ].map((step, sIdx) => {
                          const statusOrder = ['pending', 'in_production', 'ready', 'delivered'];
                          const currentIdx = statusOrder.indexOf(booking.production_status || 'pending');
                          const isComplete = currentIdx >= sIdx;
                          const isCurrent = currentIdx === sIdx;
                          return (
                            <div key={step.key} style={{ textAlign: 'center' }}>
                              <div style={{ height: '4px', background: isComplete ? '#8c6239' : '#e0e0e0', marginBottom: '0.4rem', transition: 'all 0.3s' }}></div>
                              <span style={{ fontSize: '0.6rem', fontWeight: isCurrent ? '800' : '500', color: isCurrent ? '#8c6239' : (isComplete ? '#1a1a1a' : '#999'), letterSpacing: '0.03em', display: 'block' }}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* PRODUCT DETAILS & SPECIFICATIONS */}
                    {booking.product_details && (
                      <div style={{ marginBottom: '1.2rem', padding: '1rem', background: '#fff', border: '1px solid rgba(0,0,0,0.06)' }}>
                        <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.1em', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                          Item Specifications & Atelier Agreement
                        </span>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#333', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                          {booking.product_details}
                        </p>
                      </div>
                    )}

                    {/* LIVE PRODUCTION PHOTOS FROM ATELIER */}
                    {booking.production_images && Array.isArray(booking.production_images) && booking.production_images.length > 0 && (
                      <div style={{ marginBottom: '1.2rem', padding: '1rem', background: '#faf9f6', border: '1px solid rgba(140,98,57,0.15)' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.8rem', textTransform: 'uppercase' }}>
                          <i className="ph ph-camera" style={{ fontSize: '1rem' }}></i>
                          Live Fabrication & Polishing Photos ({booking.production_images.length})
                        </span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '0.6rem' }}>
                          {booking.production_images.map((imgUrl, imgIdx) => (
                            <a key={imgIdx} href={imgUrl} target="_blank" rel="noreferrer" style={{ width: '100%', height: '80px', border: '1px solid rgba(0,0,0,0.1)', overflow: 'hidden', display: 'block', background: '#fff' }}>
                              <img src={imgUrl} alt={`Fabrication stage ${imgIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {booking.status === 'postponed' && (
                      <div className="postponed-callout" style={{ background: 'rgba(140, 98, 57, 0.04)', borderLeft: '3px solid #8c6239', padding: '1.5rem', marginTop: '1rem' }}>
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
                      <div className="booking-customization-preview" style={{ marginTop: '1rem', padding: '1.2rem', background: '#fafafa', border: '1px solid rgba(0,0,0,0.04)' }}>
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
                              <img src={booking.customization.reference_image} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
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

                    {/* QUICK WHATSAPP INQUIRY FOR THIS ORDER */}
                    <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1.2rem' }}>
                      <a
                        href={`https://wa.me/919947337800?text=${encodeURIComponent(`Hello Roseann Atelier, I am inquiring about my bespoke order (REF-${booking.id.substring(0,8).toUpperCase()}).`)}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          background: '#25D366',
                          color: '#fff',
                          padding: '0.6rem 1.2rem',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          letterSpacing: '0.08em',
                          textDecoration: 'none',
                          borderRadius: '2px'
                        }}
                      >
                        <i className="ph ph-whatsapp-logo" style={{ fontSize: '1rem' }}></i>
                        CHAT ON WHATSAPP ABOUT THIS ORDER
                      </a>

                      {booking.status !== 'cancelled' && (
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
                      )}
                    </div>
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
              <img src={profile?.avatar_url || "/home/fallback.png"} alt="Membership Perk" onError={(e) => { e.target.src = "/home/fallback.png"; }} />
            </div>
            <button className="btn-signout" onClick={async () => { await supabase.auth.signOut(); navigate('/'); }} style={{ borderTop: '1px solid rgba(255,255,255,0.1)', color: '#d9534f', fontSize: '0.65rem', padding: '1rem 0', width: '100%', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '700', cursor: 'pointer', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <i className="ph ph-sign-out"></i> SIGN OUT OF ATELIER
            </button>
          </div>

          {/* CURATORIAL PREFERENCES */}
          <div className="preferences-card animate-fade">
            <h3>Curatorial Preferences</h3>
            <div className="pref-options-list">
              {/* ATELIER PWA PUSH NOTIFICATION CONTROLLER */}
              <div className="pref-option" style={{ background: '#faf9f6', padding: '1.2rem', border: '1px solid rgba(140, 98, 57, 0.2)', borderRadius: '2px', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase' }}>
                    <i className="ph ph-bell-ringing" style={{ marginRight: '0.3rem' }}></i> ATELIER PUSH NOTIFICATIONS
                  </span>
                  <span style={{
                    fontSize: '0.55rem',
                    fontWeight: '800',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '2px',
                    background: (typeof window !== 'undefined' && window.Notification && Notification.permission === 'granted') ? '#e8f5e9' : '#fff3e0',
                    color: (typeof window !== 'undefined' && window.Notification && Notification.permission === 'granted') ? '#2e7d32' : '#e65100'
                  }}>
                    {(typeof window !== 'undefined' && window.Notification && Notification.permission === 'granted') ? 'ACTIVE ON DEVICE' : 'PERMISSION REQUIRED'}
                  </span>
                </div>
                <p style={{ fontSize: '0.75rem', color: '#555', margin: 0, lineHeight: '1.4' }}>
                  Receive instant system alerts when your bespoke jewelry progresses to Casting, Quality Check, or Dispatched for Handover, plus private catalog restocks.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                  {(typeof window !== 'undefined' && window.Notification && Notification.permission !== 'granted') && (
                    <button
                      type="button"
                      onClick={async () => {
                        if ('Notification' in window) {
                          const res = await Notification.requestPermission();
                          if (res === 'granted') {
                            playNotificationSound();
                            alert('Atelier Push Notifications successfully enabled for this device.');
                            window.location.reload();
                          }
                        }
                      }}
                      style={{
                        background: '#1a1a1a',
                        color: '#fff',
                        border: 'none',
                        padding: '0.45rem 0.9rem',
                        fontSize: '0.62rem',
                        fontWeight: '700',
                        letterSpacing: '0.08em',
                        cursor: 'pointer',
                        borderRadius: '2px'
                      }}
                    >
                      ENABLE DEVICE PUSH ALERTS
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playNotificationSound();
                      if ('Notification' in window && Notification.permission === 'granted') {
                        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
                          navigator.serviceWorker.ready.then(reg => {
                            reg.showNotification('Roseann Atelier Milestone Update', {
                              body: 'Your bespoke piece has entered Stage II: Gold Casting & High Polish.',
                              icon: '/brand/roseann_pwa_icon.png',
                              badge: '/brand/O.png',
                              data: { url: '/profile?tab=orders' }
                            });
                          });
                        } else {
                          new Notification('Roseann Atelier Milestone Update', {
                            body: 'Your bespoke piece has entered Stage II: Gold Casting & High Polish.',
                            icon: '/brand/roseann_pwa_icon.png'
                          });
                        }
                      } else {
                        alert('Atelier audio chime played. Click Enable Device Push Alerts to enable system banners.');
                      }
                    }}
                    style={{
                      background: '#fff',
                      color: '#8c6239',
                      border: '1px solid #8c6239',
                      padding: '0.45rem 0.9rem',
                      fontSize: '0.62rem',
                      fontWeight: '700',
                      letterSpacing: '0.08em',
                      cursor: 'pointer',
                      borderRadius: '2px'
                    }}
                  >
                    TEST ALERT CHIME & BANNER
                  </button>
                </div>
              </div>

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



      {loading && !hasInitialLoaded ? (
        <ProfileSkeleton />
      ) : isAdmin ? (
        <main className="admin-portal-tabs-container">
          {activeTab === 'dashboard' && renderAdminDashboard()}
          {activeTab === 'upload' && renderAdminUpload()}
          {activeTab === 'products' && renderAdminProducts()}
          {(activeTab === 'orders' || activeTab === 'custom_orders' || activeTab === 'order_management') && renderAdminOrderManagement()}
          {activeTab === 'issues' && renderAdminIssues()}
          {activeTab === 'broadcast' && renderAdminBroadcast()}
          {(activeTab === 'journal' || activeTab === 'articles') && <AdminJournalManager />}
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
              <button type="button" className="close-btn" onClick={() => { setEditingProduct(null); setEditPdtFiles([]); setEditPdtVideos([]); }}>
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
                  placeholder="e.g. Cathedral Arch Solitaire Ring"
                  required 
                />
              </div>

              <div className="input-group">
                <label>BASE REFERENCE RATE (₹)</label>
                <input 
                  type="number" 
                  value={editPdtPrice} 
                  onChange={(e) => setEditPdtPrice(e.target.value)} 
                  placeholder="e.g. 250000"
                  required 
                />
              </div>

              <div className="input-group">
                <label>METAL PURITY & ALLOY</label>
                <select value={editPdtMaterial} onChange={(e) => setEditPdtMaterial(e.target.value)}>
                  <option value="">Select Metal Purity</option>
                  <option value="18K Yellow Gold">18K Yellow Gold</option>
                  <option value="18K White Gold">18K White Gold</option>
                  <option value="18K Rose Gold">18K Rose Gold</option>
                  <option value="14K Yellow Gold">14K Yellow Gold</option>
                  <option value="14K White Gold">14K White Gold</option>
                  <option value="14K Rose Gold">14K Rose Gold</option>
                  <option value="9K Yellow Gold">9K Yellow Gold</option>
                  <option value="9K White Gold">9K White Gold</option>
                  <option value="9K Rose Gold">9K Rose Gold</option>
                  <option value="Platinum 950">Platinum 950</option>
                  <option value="Custom Alloy / Other">Custom Alloy / Other</option>
                </select>
              </div>
              <div className="input-group">
                <label>SEARCH TAGS (COMMA SEPARATED)</label>
                <input 
                  type="text" 
                  placeholder="e.g. solitaire, diamond ring, 18k gold, engagement, bespoke, minimalist" 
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
                  MARK AS SIGNATURE CREATION / BEST SELLER
                </label>
              </div>

              <div className="input-group">
                <label>CATALOG CATEGORY</label>
                <select value={editPdtCategory} onChange={(e) => setEditPdtCategory(e.target.value)}>
                  <option value="RINGS">RINGS</option>
                  <option value="EARRINGS">EARRINGS</option>
                  <option value="PENDANTS">PENDANTS</option>
                  <option value="BRACELETS">BRACELETS</option>
                  <option value="SOLITAIRES">SOLITAIRES</option>
                </select>
              </div>

              <div className="input-group">
                <label>GROSS & NET METAL WEIGHT (G)</label>
                <input 
                  type="text" 
                  value={editPdtWeight} 
                  onChange={(e) => setEditPdtWeight(e.target.value)} 
                  placeholder="e.g. 5.000"
                />
              </div>

              <div className="input-group">
                <label>DIMENSIONS & SIZING PARAMETERS</label>
                <input 
                  type="text" 
                  value={editPdtDimensions} 
                  onChange={(e) => setEditPdtDimensions(e.target.value)} 
                  placeholder="e.g. Band width 2.2mm • Ring Sizes 10-18 (Custom on WhatsApp)"
                />
              </div>

              <div className="input-group">
                <label>DIAMOND & GEMSTONE DETAILS (CT)</label>
                <input 
                  type="text" 
                  value={editPdtStoneDetails} 
                  onChange={(e) => setEditPdtStoneDetails(e.target.value)} 
                  placeholder="e.g. 1.000 (1.000ct Round Brilliant VVS1 • E-F Color)"
                />
              </div>

              <div className="input-group full-width">
                <label>CARE & PRESERVATION INSTRUCTIONS</label>
                <textarea 
                  value={editPdtCareInstructions} 
                  onChange={(e) => setEditPdtCareInstructions(e.target.value)} 
                  placeholder="e.g. Store in original suede box. Clean with lukewarm water and soft microfiber cloth. Avoid direct contact with perfumes or household chemicals."
                  style={{ minHeight: '60px' }}
                />
              </div>

              <div className="input-group">
                <label>DESIGN NARRATIVE DESCRIPTION</label>
                <textarea 
                  value={editPdtDesc} 
                  onChange={(e) => setEditPdtDesc(e.target.value)} 
                  placeholder="Describe the structural and architectural inspiration, gemstone craftsmanship, and styling notes..."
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
                                <img src={url} alt={`Existing ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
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

                {/* Upload new photography */}
                <div style={{ marginTop: '1.2rem', padding: '1rem', background: '#faf9f6', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.65rem', letterSpacing: '0.05em', color: '#1a1a1a', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <i className="ph ph-image" style={{ fontSize: '1rem', color: '#8c6239' }}></i>
                      ATTACH NEW PHOTOGRAPHY (product-images bucket)
                    </span>
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      const validPhotos = files.filter(f => !isVideoFile(f));
                      if (existingMedia.length + editPdtFiles.length + validPhotos.length > 8) {
                        alert("A maximum of 8 media files in total is allowed.");
                        return;
                      }
                      setEditPdtFiles(prev => [...prev, ...validPhotos]);
                    }} 
                  />
                  <p className="help-text" style={{ margin: '0.4rem 0 0 0' }}>Attach new high-resolution still photographs.</p>
                  
                  {editPdtFiles.length > 0 && (
                    <div className="selected-files-preview-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.8rem', marginTop: '1rem' }}>
                      {editPdtFiles.map((file, index) => {
                        const previewUrl = URL.createObjectURL(file);
                        return (
                          <div key={index} className="file-preview-card" style={{ border: '1px solid rgba(0,0,0,0.08)', padding: '0.6rem', background: '#fff', display: 'flex', flexDirection: 'column', gap: '0.4rem', position: 'relative' }}>
                            <button 
                              type="button" 
                              onClick={() => setEditPdtFiles(prev => prev.filter((_, i) => i !== index))}
                              style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700' }}
                              title="Remove file"
                            >
                              ×
                            </button>
                            <div style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', overflow: 'hidden' }}>
                              <img src={previewUrl} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <span style={{ fontSize: '0.55rem', color: '#666', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>{file.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Upload new showcase video */}
                <div style={{ marginTop: '1rem', padding: '1rem', background: '#faf9f6', border: '1px solid rgba(140, 98, 57, 0.2)', borderRadius: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.65rem', letterSpacing: '0.05em', color: '#8c6239', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <i className="ph ph-video-camera" style={{ fontSize: '1.1rem' }}></i>
                      ATTACH SHOWCASE VIDEO (product-videos bucket)
                    </span>
                    <span style={{ fontSize: '0.55rem', background: '#8c6239', color: '#fff', padding: '0.15rem 0.4rem', borderRadius: '2px', fontWeight: '700' }}>
                      product-videos
                    </span>
                  </div>
                  <p className="help-text" style={{ margin: '0 0 0.8rem 0' }}>Attach new video clip (MP4, WebM, MOV - Max 100MB). Stored in dedicated video bucket.</p>

                  {editPdtVideos.length === 0 ? (
                    <label 
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1.8rem 1rem',
                        border: '2px dashed rgba(140, 98, 57, 0.35)',
                        borderRadius: '4px',
                        background: '#fff',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      <input 
                        type="file" 
                        accept="video/mp4,video/webm,video/ogg,video/quicktime,video/*" 
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const files = Array.from(e.target.files);
                          const validVideos = files.filter(f => isVideoFile(f));
                          if (validVideos.length === 0) {
                            alert("Please select a valid video file.");
                            return;
                          }
                          setEditPdtVideos(validVideos.slice(0, 2));
                        }}
                      />
                      <i className="ph ph-video-camera" style={{ fontSize: '1.6rem', color: '#8c6239', marginBottom: '0.5rem' }}></i>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#1a1a1a' }}>+ SELECT SHOWCASE VIDEO</span>
                      <span style={{ fontSize: '0.65rem', color: '#888', marginTop: '0.2rem' }}>MP4 / WebM / MOV up to 100MB</span>
                    </label>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.8rem' }}>
                      {editPdtVideos.map((file, index) => {
                        const videoUrl = URL.createObjectURL(file);
                        return (
                          <div key={index} style={{ border: '1px solid rgba(140, 98, 57, 0.3)', padding: '0.8rem', background: '#fff', borderRadius: '4px', position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.55rem', fontWeight: '800', color: '#8c6239' }}>NEW VIDEO {index + 1}</span>
                              <button 
                                type="button" 
                                onClick={() => setEditPdtVideos(prev => prev.filter((_, i) => i !== index))}
                                style={{ background: 'rgba(217, 83, 79, 0.1)', color: '#d9534f', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700' }}
                                title="Remove video"
                              >
                                ×
                              </button>
                            </div>
                            <video src={videoUrl} controls muted style={{ width: '100%', maxHeight: '140px', background: '#000', objectFit: 'contain' }} />
                            <span style={{ fontSize: '0.55rem', color: '#666', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{file.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-cancel" onClick={() => { setEditingProduct(null); setEditPdtFiles([]); setEditPdtVideos([]); }}>
                CANCEL
              </button>
              <button type="submit" className="btn-confirm" disabled={uploadLoading}>
                {uploadLoading ? 'SAVING CHANGES...' : 'SAVE CHANGES'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* MANAGE CUSTOM PRODUCTION MODAL */}
      {managingOrder && (
        <div className="checkout-overlay animate-fade">
          <form className="checkout-modal" onSubmit={handleSaveOrderManagement} style={{ maxWidth: '680px', width: '95%' }}>
            <header className="modal-header">
              <div>
                <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
                  ORDER #{managingOrder.id?.substring(0, 8).toUpperCase()}
                </span>
                <h3 style={{ margin: '0.2rem 0 0 0' }}>Manage Production & Timelines</h3>
              </div>
              <button type="button" className="close-btn" onClick={closeOrderManagement}>
                <i className="ph ph-x"></i>
              </button>
            </header>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', maxHeight: '72vh', overflowY: 'auto', paddingRight: '0.4rem' }}>
              <div style={{ background: '#faf9f6', padding: '1rem', border: '1px solid rgba(0,0,0,0.06)' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: '700', letterSpacing: '0.1em', color: '#666', textTransform: 'uppercase' }}>CLIENT RECIPIENT</span>
                <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1a1a1a', marginTop: '0.2rem' }}>
                  {managingOrder.profile?.name || 'Client'} ({managingOrder.profile?.email})
                </div>
              </div>

              {/* 2-Col Timeline Dates Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem' }}>
                <div className="input-group">
                  <label style={{ color: '#8c6239', fontWeight: '700' }}>
                    <i className="ph ph-factory" style={{ marginRight: '0.3rem' }}></i> ROSEANN RECEIVES FROM MFG
                  </label>
                  <input
                    type="date"
                    value={mgmtReceivingDate}
                    onChange={(e) => setMgmtReceivingDate(e.target.value)}
                    style={{ border: '1px solid #8c6239' }}
                  />
                  <span style={{ fontSize: '0.65rem', color: '#888', marginTop: '0.2rem' }}>Date when Roseann atelier receives the piece from manufacturer</span>
                </div>

                <div className="input-group">
                  <label style={{ color: '#1a1a1a', fontWeight: '700' }}>
                    <i className="ph ph-truck" style={{ marginRight: '0.3rem', color: '#8c6239' }}></i> DESIRED DELIVERY DATE TO CLIENT
                  </label>
                  <input
                    type="date"
                    value={mgmtDeliveryDate}
                    onChange={(e) => setMgmtDeliveryDate(e.target.value)}
                    style={{ border: '1px solid rgba(0,0,0,0.15)' }}
                  />
                  <span style={{ fontSize: '0.65rem', color: '#888', marginTop: '0.2rem' }}>Expected delivery or handover date for the client</span>
                </div>

                <div className="input-group">
                  <label>QUOTED PRICE (₹)</label>
                  <input
                    type="number"
                    value={mgmtQuotedPrice}
                    onChange={(e) => setMgmtQuotedPrice(e.target.value)}
                    placeholder="e.g. 45000"
                  />
                </div>

                <div className="input-group">
                  <label>PRODUCTION STATUS</label>
                  <select value={mgmtProductionStatus} onChange={(e) => setMgmtProductionStatus(e.target.value)}>
                    <option value="pending">Pending Validation</option>
                    <option value="in_production">In Production (At Manufacturer)</option>
                    <option value="ready">Ready (Received & Quality Checked)</option>
                    <option value="delivered">Delivered to Client</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Atelier Cost Breakdown & Profit Margin Engine */}
              <div style={{ background: '#faf9f6', padding: '1.2rem', border: '1px solid rgba(140,98,57,0.2)', borderRadius: '2px' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.8rem' }}>
                  Atelier Cost Breakdown & Profit Calculator
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>CASTING & MFG COST (₹)</label>
                    <input
                      type="number"
                      value={mgmtCastingCost}
                      onChange={(e) => setMgmtCastingCost(e.target.value)}
                      placeholder="e.g. 18000"
                      style={{ background: '#fff' }}
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>GEMSTONE / DIAMOND COST (₹)</label>
                    <input
                      type="number"
                      value={mgmtGemstoneCost}
                      onChange={(e) => setMgmtGemstoneCost(e.target.value)}
                      placeholder="e.g. 12000"
                      style={{ background: '#fff' }}
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>HALLMARK & SHIPPING (₹)</label>
                    <input
                      type="number"
                      value={mgmtShippingCost}
                      onChange={(e) => setMgmtShippingCost(e.target.value)}
                      placeholder="e.g. 1500"
                      style={{ background: '#fff' }}
                    />
                  </div>
                </div>

                {/* Live Profit Preview Box */}
                {(() => {
                  const gross = parseFloat(mgmtQuotedPrice || 0);
                  const c = parseFloat(mgmtCastingCost || 0);
                  const g = parseFloat(mgmtGemstoneCost || 0);
                  const s = parseFloat(mgmtShippingCost || 0);
                  const totalCost = c + g + s;
                  const netProfit = gross - totalCost;
                  const margin = gross > 0 ? ((netProfit / gross) * 100).toFixed(1) : '0.0';
                  const isProfitable = netProfit >= 0;

                  return (
                    <div style={{ marginTop: '1rem', padding: '0.8rem 1rem', background: '#fff', border: '1px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>TOTAL FABRICATION OUTLAY</span>
                        <strong style={{ fontSize: '0.95rem', color: '#1a1a1a' }}>₹{totalCost.toLocaleString('en-IN')}</strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>ESTIMATED NET PROFIT</span>
                        <strong style={{ fontSize: '0.95rem', color: isProfitable ? '#2e7d32' : '#c62828' }}>
                          ₹{netProfit.toLocaleString('en-IN')}
                        </strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>PROFIT MARGIN</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: isProfitable ? '#2e7d32' : '#c62828', background: isProfitable ? '#e8f5e9' : '#ffebee', padding: '0.2rem 0.6rem', borderRadius: '2px' }}>
                          {margin}%
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Product Specifications & Details */}
              <div className="input-group">
                <label>PRODUCT DETAILS & SPECIFICATIONS (WHAT ALL WE HAVE EXISTING)</label>
                <textarea
                  value={mgmtProductDetails}
                  onChange={(e) => setMgmtProductDetails(e.target.value)}
                  placeholder="e.g. 18K Yellow Gold Ring, Size 14, 1.2ct Oval Lab Diamond, Net weight: 4.2g, High polish finish."
                  style={{ minHeight: '90px' }}
                />
              </div>

              {/* Internal Workshop Notes */}
              <div className="input-group">
                <label>INTERNAL WORKSHOP & MANUFACTURER NOTES (PRIVATE)</label>
                <textarea
                  value={mgmtInternalNotes}
                  onChange={(e) => setMgmtInternalNotes(e.target.value)}
                  placeholder="e.g. Manufacturer Batch #8812, dispatched to casting unit, prong thickness +0.2mm requested."
                  style={{ minHeight: '75px' }}
                />
              </div>

              {/* Production Images Section */}
              <div className="input-group file-upload">
                <label>PRODUCTION IMAGES & ATELIER CAD BLUEPRINTS</label>
                
                {/* Existing Images Manager */}
                {mgmtExistingImages.length > 0 && (
                  <div style={{ marginBottom: '1rem', width: '100%' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#8c6239', display: 'block', marginBottom: '0.5rem' }}>
                      CURRENT PRODUCTION PHOTOS ({mgmtExistingImages.length})
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.8rem' }}>
                      {mgmtExistingImages.map((url, index) => (
                        <div key={index} style={{ position: 'relative', border: '1px solid rgba(0,0,0,0.1)', padding: '0.4rem', background: '#faf9f6' }}>
                          <button
                            type="button"
                            onClick={() => setMgmtExistingImages(prev => prev.filter((_, i) => i !== index))}
                            style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(217,83,79,0.9)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="Remove image"
                          >
                            ×
                          </button>
                          <img src={url} alt={`Saved ${index + 1}`} style={{ width: '100%', height: '65px', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload New Files */}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    setMgmtImages(prev => [...prev, ...files]);
                  }}
                />
                <p className="help-text">Directly upload photos of the crafted piece, workshop progress, or hallmarking certificates.</p>

                {mgmtImages.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.8rem', marginTop: '0.8rem' }}>
                    {mgmtImages.map((file, idx) => (
                      <div key={idx} style={{ position: 'relative', border: '1px solid rgba(0,0,0,0.1)', padding: '0.4rem', background: '#faf9f6' }}>
                        <button
                          type="button"
                          onClick={() => setMgmtImages(prev => prev.filter((_, i) => i !== idx))}
                          style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(217,83,79,0.9)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Remove file"
                        >
                          ×
                        </button>
                        <img src={URL.createObjectURL(file)} alt={file.name} style={{ width: '100%', height: '65px', objectFit: 'cover' }} />
                        <span style={{ fontSize: '0.55rem', color: '#666', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '0.2rem' }}>{file.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <footer className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                type="button" 
                onClick={() => handleDeleteCustomOrder(managingOrder)}
                style={{
                  background: 'transparent',
                  color: '#a93226',
                  border: '1px solid rgba(169,50,38,0.3)',
                  padding: '0.65rem 1.2rem',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  borderRadius: '2px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#a93226';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#a93226';
                }}
              >
                <i className="ph ph-trash" style={{ fontSize: '0.9rem' }}></i>
                DELETE ORDER
              </button>

              <div style={{ display: 'flex', gap: '0.8rem' }}>
                <button type="button" className="btn-cancel" onClick={closeOrderManagement}>
                  CANCEL
                </button>
                <button type="submit" className="btn-confirm" disabled={mgmtSaveLoading}>
                  {mgmtSaveLoading ? 'SAVING DETAILS...' : 'SAVE PRODUCTION DETAILS'}
                </button>
              </div>
            </footer>
          </form>
        </div>
      )}

      {/* CREATE CUSTOM ORDER PLACED BY USER MODAL */}
      {showCreateOrderModal && (
        <div className="checkout-overlay animate-fade">
          <form className="checkout-modal" onSubmit={handleCreateCustomOrder} style={{ maxWidth: '720px', width: '95%' }}>
            <header className="modal-header">
              <div>
                <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
                  ADMIN LOGISTICS DESK
                </span>
                <h3 style={{ margin: '0.2rem 0 0 0' }}>Log Custom Order Placed By User</h3>
              </div>
              <button type="button" className="close-btn" onClick={resetCreateOrderForm}>
                <i className="ph ph-x"></i>
              </button>
            </header>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', maxHeight: '72vh', overflowY: 'auto', paddingRight: '0.4rem' }}>
              {/* Customer Account & Email Section */}
              <div style={{ background: '#faf9f6', padding: '1.2rem', border: '1px solid rgba(140,98,57,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <label style={{ fontWeight: '800', color: '#8c6239', fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
                    CUSTOMER ASSIGNMENT & ACCOUNT LINKING *
                  </label>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      onClick={() => setCreateUseManualEmail(false)}
                      style={{
                        border: 'none',
                        background: !createUseManualEmail ? '#1a1a1a' : '#fff',
                        color: !createUseManualEmail ? '#fff' : '#666',
                        padding: '0.35rem 0.7rem',
                        fontSize: '0.62rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        border: '1px solid rgba(0,0,0,0.1)'
                      }}
                    >
                      EXISTING USER
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateUseManualEmail(true)}
                      style={{
                        border: 'none',
                        background: createUseManualEmail ? '#8c6239' : '#fff',
                        color: createUseManualEmail ? '#fff' : '#666',
                        padding: '0.35rem 0.7rem',
                        fontSize: '0.62rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        border: '1px solid rgba(0,0,0,0.1)'
                      }}
                    >
                      NEW / WHATSAPP BUYER (EMAIL)
                    </button>
                  </div>
                </div>

                {!createUseManualEmail ? (
                  <div className="input-group">
                    <select
                      value={createUserId}
                      onChange={(e) => setCreateUserId(e.target.value)}
                      required={!createUseManualEmail}
                      style={{ background: '#fff', border: '1px solid #1a1a1a', fontWeight: '600' }}
                    >
                      <option value="">-- Choose Registered Customer --</option>
                      {allProfiles.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name ? `${u.name} (${u.email})` : u.email} {u.phone ? `• ${u.phone}` : ''}
                        </option>
                      ))}
                    </select>
                    <span style={{ fontSize: '0.65rem', color: '#666', marginTop: '0.3rem', display: 'block' }}>
                      Linked directly to this user's profile lookbook and notification bell.
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.8rem' }}>
                    <div className="input-group">
                      <label style={{ fontSize: '0.65rem', fontWeight: '700' }}>CUSTOMER EMAIL *</label>
                      <input
                        type="email"
                        placeholder="buyer.email@example.com"
                        value={createCustomerEmail}
                        onChange={(e) => setCreateCustomerEmail(e.target.value)}
                        required={createUseManualEmail}
                        style={{ border: '1px solid #8c6239', background: '#fff' }}
                      />
                    </div>
                    <div className="input-group">
                      <label style={{ fontSize: '0.65rem', fontWeight: '700' }}>CUSTOMER FULL NAME</label>
                      <input
                        type="text"
                        placeholder="e.g. Maya Lin"
                        value={createCustomerName}
                        onChange={(e) => setCreateCustomerName(e.target.value)}
                        style={{ background: '#fff' }}
                      />
                    </div>
                    <div className="input-group">
                      <label style={{ fontSize: '0.65rem', fontWeight: '700' }}>WHATSAPP PHONE LINE</label>
                      <input
                        type="text"
                        placeholder="+91 98765 43210"
                        value={createCustomerPhone}
                        onChange={(e) => setCreateCustomerPhone(e.target.value)}
                        style={{ background: '#fff' }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', fontSize: '0.68rem', color: '#8c6239', fontWeight: '500', lineHeight: '1.4' }}>
                      <i className="ph ph-info" style={{ marginRight: '0.3rem', verticalAlign: 'middle' }}></i>
                      The order is held securely under this email. As soon as the customer registers/logs in with this email, all orders, timelines, and notifications will automatically populate in their account lookbook.
                    </div>
                  </div>
                )}
              </div>

              {/* Dates & Timeline Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
                <div className="input-group">
                  <label style={{ color: '#8c6239', fontWeight: '700' }}>
                    <i className="ph ph-factory" style={{ marginRight: '0.3rem' }}></i> DESIRED RECEIVING DATE (FROM MFG)
                  </label>
                  <input
                    type="date"
                    value={createReceivingDate}
                    onChange={(e) => setCreateReceivingDate(e.target.value)}
                    style={{ border: '1px solid #8c6239' }}
                  />
                  <span style={{ fontSize: '0.65rem', color: '#888', marginTop: '0.2rem' }}>Date when Roseann receives product from manufacturers</span>
                </div>

                <div className="input-group">
                  <label style={{ color: '#1a1a1a', fontWeight: '700' }}>
                    <i className="ph ph-truck" style={{ marginRight: '0.3rem', color: '#8c6239' }}></i> DESIRED DELIVERY DATE (TO CLIENT)
                  </label>
                  <input
                    type="date"
                    value={createDeliveryDate}
                    onChange={(e) => setCreateDeliveryDate(e.target.value)}
                    style={{ border: '1px solid rgba(0,0,0,0.15)' }}
                  />
                  <span style={{ fontSize: '0.65rem', color: '#888', marginTop: '0.2rem' }}>Expected delivery date to customer</span>
                </div>

                <div className="input-group">
                  <label>INQUIRY / ORDER DATE</label>
                  <input
                    type="date"
                    value={createBookingDate}
                    onChange={(e) => setCreateBookingDate(e.target.value)}
                  />
                </div>

                <div className="input-group">
                  <label>QUOTED PRICE (₹)</label>
                  <input
                    type="number"
                    value={createQuotedPrice}
                    onChange={(e) => setCreateQuotedPrice(e.target.value)}
                    placeholder="e.g. 52000"
                  />
                </div>
              </div>

              {/* Atelier Cost Breakdown & Profit Margin Engine */}
              <div style={{ background: '#faf9f6', padding: '1.2rem', border: '1px solid rgba(140,98,57,0.2)', borderRadius: '2px' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.8rem' }}>
                  Atelier Cost Breakdown & Profit Calculator (Optional)
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>CASTING & MFG COST (₹)</label>
                    <input
                      type="number"
                      value={createCastingCost}
                      onChange={(e) => setCreateCastingCost(e.target.value)}
                      placeholder="e.g. 22000"
                      style={{ background: '#fff' }}
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>GEMSTONE / DIAMOND COST (₹)</label>
                    <input
                      type="number"
                      value={createGemstoneCost}
                      onChange={(e) => setCreateGemstoneCost(e.target.value)}
                      placeholder="e.g. 15000"
                      style={{ background: '#fff' }}
                    />
                  </div>
                  <div className="input-group">
                    <label style={{ fontSize: '0.65rem' }}>HALLMARK & SHIPPING (₹)</label>
                    <input
                      type="number"
                      value={createShippingCost}
                      onChange={(e) => setCreateShippingCost(e.target.value)}
                      placeholder="e.g. 1500"
                      style={{ background: '#fff' }}
                    />
                  </div>
                </div>

                {/* Live Profit Preview Box */}
                {(() => {
                  const gross = parseFloat(createQuotedPrice || 0);
                  const c = parseFloat(createCastingCost || 0);
                  const g = parseFloat(createGemstoneCost || 0);
                  const s = parseFloat(createShippingCost || 0);
                  const totalCost = c + g + s;
                  const netProfit = gross - totalCost;
                  const margin = gross > 0 ? ((netProfit / gross) * 100).toFixed(1) : '0.0';
                  const isProfitable = netProfit >= 0;

                  return (
                    <div style={{ marginTop: '1rem', padding: '0.8rem 1rem', background: '#fff', border: '1px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>TOTAL FABRICATION OUTLAY</span>
                        <strong style={{ fontSize: '0.95rem', color: '#1a1a1a' }}>₹{totalCost.toLocaleString('en-IN')}</strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>ESTIMATED NET PROFIT</span>
                        <strong style={{ fontSize: '0.95rem', color: isProfitable ? '#2e7d32' : '#c62828' }}>
                          ₹{netProfit.toLocaleString('en-IN')}
                        </strong>
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>PROFIT MARGIN</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: isProfitable ? '#2e7d32' : '#c62828', background: isProfitable ? '#e8f5e9' : '#ffebee', padding: '0.2rem 0.6rem', borderRadius: '2px' }}>
                          {margin}%
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Product Specifications Section */}
              <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '1.2rem' }}>
                <span style={{ fontSize: '0.68rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '1rem' }}>
                  Product Details (Existing & Bespoke Parameters)
                </span>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem' }}>
                  <div className="input-group">
                    <label>JEWELRY CATEGORY</label>
                    <select value={createJewelryType} onChange={(e) => setCreateJewelryType(e.target.value)}>
                      <option value="RINGS">RINGS</option>
                      <option value="EARRINGS">EARRINGS</option>
                      <option value="PENDANTS">PENDANTS</option>
                      <option value="BRACELETS">BRACELETS</option>
                      <option value="SOLITAIRES">SOLITAIRES</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label>METAL FOUNDATION & PURITY</label>
                    <select value={createFoundation} onChange={(e) => setCreateFoundation(e.target.value)}>
                      <option value="18K Yellow Gold">18K Yellow Gold</option>
                      <option value="18K White Gold">18K White Gold</option>
                      <option value="18K Rose Gold">18K Rose Gold</option>
                      <option value="14K Yellow Gold">14K Yellow Gold</option>
                      <option value="14K White Gold">14K White Gold</option>
                      <option value="14K Rose Gold">14K Rose Gold</option>
                      <option value="9K Yellow Gold">9K Yellow Gold</option>
                      <option value="9K White Gold">9K White Gold</option>
                      <option value="9K Rose Gold">9K Rose Gold</option>
                      <option value="Platinum 950">Platinum 950</option>
                      <option value="Custom Alloy / Other">Custom Alloy / Other</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label>SILHOUETTE / GEOMETRY</label>
                    <input
                      type="text"
                      value={createGeometry}
                      onChange={(e) => setCreateGeometry(e.target.value)}
                      placeholder="e.g. Solitaire, Cathedral, Bezel, Halo"
                    />
                  </div>

                  <div className="input-group">
                    <label>CHOSEN SIZE</label>
                    <input
                      type="text"
                      value={createChosenSize}
                      onChange={(e) => setCreateChosenSize(e.target.value)}
                      placeholder="e.g. 14 (Ring) / 18 inches"
                    />
                  </div>

                  <div className="input-group">
                    <label>ESTIMATED METAL WEIGHT (g)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={createMetalWeight}
                      onChange={(e) => setCreateMetalWeight(e.target.value)}
                      placeholder="e.g. 4.65"
                    />
                  </div>

                  <div className="input-group">
                    <label>STONE / GEMSTONE SPECS</label>
                    <input
                      type="text"
                      value={createStoneDetails}
                      onChange={(e) => setCreateStoneDetails(e.target.value)}
                      placeholder="e.g. 1.25ct Round Brilliant VVS1"
                    />
                  </div>

                  <div className="input-group">
                    <label>INITIAL PRODUCTION STATUS</label>
                    <select value={createProductionStatus} onChange={(e) => setCreateProductionStatus(e.target.value)}>
                      <option value="pending">Pending Validation</option>
                      <option value="in_production">In Production (At Manufacturer)</option>
                      <option value="ready">Ready for Handover</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Narrative & Full Specs */}
              <div className="input-group">
                <label>PRODUCT SPECIFICATIONS & NARRATIVE DETAILS</label>
                <textarea
                  value={createProductDetails}
                  onChange={(e) => setCreateProductDetails(e.target.value)}
                  placeholder="Enter full bespoke specifications, dimensions, prong count, engraving details, or client specific requests..."
                  style={{ minHeight: '90px' }}
                />
              </div>

              {/* Internal Notes */}
              <div className="input-group">
                <label>INTERNAL WORKSHOP & MANUFACTURER NOTES (PRIVATE)</label>
                <textarea
                  value={createInternalNotes}
                  onChange={(e) => setCreateInternalNotes(e.target.value)}
                  placeholder="Private internal instructions, casting vendor reference, batch IDs..."
                  style={{ minHeight: '75px' }}
                />
              </div>

              {/* Direct Photo & Media Upload */}
              <div className="input-group file-upload">
                <label>ATTACH REFERENCE PHOTOS / CAD BLUEPRINTS / SKETCHES</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    setCreateFiles(prev => [...prev, ...files]);
                  }}
                />
                <p className="help-text">Directly pick image files from your computer or phone (No external links required).</p>

                {createFiles.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.8rem', marginTop: '0.8rem' }}>
                    {createFiles.map((file, idx) => (
                      <div key={idx} style={{ position: 'relative', border: '1px solid rgba(0,0,0,0.1)', padding: '0.4rem', background: '#faf9f6' }}>
                        <button
                          type="button"
                          onClick={() => setCreateFiles(prev => prev.filter((_, i) => i !== idx))}
                          style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(217,83,79,0.9)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Remove file"
                        >
                          ×
                        </button>
                        <img src={URL.createObjectURL(file)} alt={file.name} style={{ width: '100%', height: '65px', objectFit: 'cover' }} />
                        <span style={{ fontSize: '0.55rem', color: '#666', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '0.2rem' }}>{file.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-cancel" onClick={resetCreateOrderForm}>
                CANCEL
              </button>
              <button type="submit" className="btn-confirm" disabled={createOrderLoading}>
                {createOrderLoading ? 'CREATING ORDER...' : 'REGISTER & LOG CUSTOM ORDER'}
              </button>
            </footer>
          </form>
        </div>
      )}

      {!isAdmin && activeTab !== 'notifications' && (
        <footer className="profile-footer">
          <div className="footer-logo">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</div>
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

        .avatar-loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(26, 26, 26, 0.85);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          color: #c5a880;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-family: var(--font-sans);
          z-index: 3;
          pointer-events: none;
        }

        .avatar-spinner {
          width: 24px;
          height: 24px;
          border: 2px solid rgba(197, 168, 128, 0.2);
          border-top-color: #c5a880;
          border-radius: 50%;
          animation: spinAvatar 0.8s linear infinite;
        }

        .avatar-loading-text {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          font-weight: 500;
        }

        @keyframes spinAvatar {
          to { transform: rotate(360deg); }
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

        .profile-sidebar {
          position: sticky;
          top: 100px;
          align-self: start;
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
            position: static;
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
            padding: 0 1.25rem 4rem;
            gap: 2.5rem;
          }
          .profile-title {
            font-size: 2.4rem;
          }
          .dossier-summary-card {
            flex-direction: column;
            gap: 1.5rem;
            padding: 1.5rem;
          }
          .info-grid {
            grid-template-columns: 1fr;
          }
          .order-summary-card {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .specs-grid {
            grid-template-columns: 1fr;
          }

          /* Mobile Optimized Modals */
          .checkout-overlay {
            padding: 0.75rem !important;
            align-items: center !important;
          }
          .checkout-modal {
            padding: 1.5rem 1.2rem !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: 88vh !important;
            border-radius: 6px !important;
            gap: 1.2rem !important;
          }
          .modal-header h3 {
            font-size: 1.35rem !important;
            line-height: 1.2 !important;
          }
          .modal-body {
            max-height: 65vh !important;
            padding-right: 0.2rem !important;
            gap: 1.1rem !important;
            -webkit-overflow-scrolling: touch !important;
          }
          .form-grid {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
          .modal-footer {
            flex-direction: column !important;
            gap: 0.75rem !important;
            padding-top: 1rem !important;
          }
          .modal-footer button, .modal-footer div {
            width: 100% !important;
            display: flex !important;
            justify-content: center !important;
          }
          .input-group input, 
          .input-group select, 
          .input-group textarea {
            font-size: 15px !important; /* Prevents auto-zoom on iOS */
            padding: 0.75rem 0.85rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
