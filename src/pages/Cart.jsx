import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, Link } from 'react-router-dom';
import { playSuccessSound, playNotificationSound, playCancelSound } from '../utils/audio';
import { CartItemSkeleton, Skeleton } from '../components/skeletons';
import { createCartOrderMessage, openWhatsApp } from '../utils/whatsapp';
import { getLocalCart, updateLocalCartQuantity, removeFromLocalCart, clearLocalCart } from '../utils/cartStorage';

const Cart = ({ profile }) => {
  // SEO: private transactional page — noindex
  useEffect(() => {
    document.title = 'Your Cart | Roseann Atelier';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex, nofollow';
    return () => { meta.content = 'index, follow'; };
  }, []);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('London Residence: 42 Belgrave Square, Knightsbridge, SW1X 8PG');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const navigate = useNavigate();

  const fetchSavedAddresses = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('shipping_addresses')
        .select('*')
        .eq('user_id', session.user.id)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      setSavedAddresses(data || []);

      if (data && data.length > 0) {
        const primary = data.find(a => a.is_primary) || data[0];
        setSelectedAddressId(primary.id);
        setShippingAddress(`${primary.label}: ${primary.address_line1}${primary.address_line2 ? ', ' + primary.address_line2 : ''}, ${primary.city}, ${primary.postal_code}, ${primary.country}`);
      } else {
        setSelectedAddressId('new');
        setShippingAddress('');
      }
    } catch (err) {
      console.error('Error fetching shipping addresses:', err.message);
    }
  };

  const fetchCartItems = () => {
    try {
      setLoading(true);
      const items = getLocalCart();
      setCartItems(items || []);
    } catch (err) {
      console.error('Error fetching cart:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartItems();
    fetchSavedAddresses();
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      fetchCartItems();
    };
    window.addEventListener('cart-updated', handleUpdate);
    return () => window.removeEventListener('cart-updated', handleUpdate);
  }, []);

  const handleRemoveItem = (itemId) => {
    try {
      const remaining = removeFromLocalCart(itemId);
      setCartItems(remaining);
      playCancelSound();
    } catch (err) {
      console.error('Error removing item:', err.message);
    }
  };

  const handleUpdateQuantity = (itemId, newQty) => {
    try {
      const updated = updateLocalCartQuantity(itemId, newQty);
      setCartItems(updated);
    } catch (err) {
      console.error('Error updating quantity:', err.message);
    }
  };

  const handleMoveToWishlist = async (item) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please authenticate to save items to your curation archive.');
        return;
      }

      // 1. Add to wishlist
      const { error: wishlistErr } = await supabase
        .from('wishlist_items')
        .insert({
          user_id: session.user.id,
          product_id: item.product.id
        });

      if (wishlistErr && wishlistErr.code !== '23505') {
        throw wishlistErr;
      }

      // 2. Remove from local cart
      const remaining = removeFromLocalCart(item.id);
      setCartItems(remaining);
      window.dispatchEvent(new Event('cart-updated'));
      window.dispatchEvent(new Event('wishlist-updated'));
      playNotificationSound();
      alert(`Moved "${item.product.name}" to your wishlist archive.`);
    } catch (err) {
      console.error('Error moving item to wishlist:', err.message);
      alert('Could not move item to wishlist: ' + err.message);
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!shippingAddress.trim()) {
      alert('Please enter a delivery destination address.');
      return;
    }

    const addrLower = shippingAddress.toLowerCase();
    const internationalKeywords = ['united states', 'usa', 'uk', 'united kingdom', 'canada', 'australia', 'dubai', 'uae', 'singapore', 'germany', 'france', 'japan'];
    if (internationalKeywords.some(kw => addrLower.includes(kw))) {
      alert('Deliveries are currently restricted to destinations within India exclusively via Sequel Armored Logistics. Please enter a valid Indian shipping address.');
      return;
    }
    
    setCheckoutLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please log in to complete checkout.');
        return;
      }

      const shippingCost = calculateShipping(shippingAddress);
      const orderAmount = total + shippingCost;
      const gstAmount = total - (total / 1.03);

      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded. Please check your internet connection and try again.');
      }

      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TFQJEwl6JVLEtV';

      const options = {
        key: razorpayKey,
        amount: Math.round(orderAmount * 100), // amount in paise
        currency: 'INR',
        name: 'Roseann Atelier',
        description: 'Luxury Fine Jewelry Architectural Order',
        image: '/brand/roseann_pwa_icon.png',
        handler: async function (response) {
          try {
            setCheckoutLoading(true);
            const paymentId = response.razorpay_payment_id;

            // 1. Create Order
            const { data: order, error: orderError } = await supabase
              .from('orders')
              .insert({
                user_id: session.user.id,
                total_amount: orderAmount,
                shipping_address: shippingAddress,
                status: 'placed', // default status for order tracking lifecycle
                gift_wrap: giftWrap,
                gift_message: giftMessage,
                shipping_cost: shippingCost,
                gst_amount: gstAmount,
                tracking_number: `PAY-${paymentId}` // Store payment ID as audit proof
              })
              .select()
              .single();

            if (orderError) throw orderError;

            // 2. Create Order Items & check customizations + decrement stock
            for (const item of cartItems) {
              const { data: orderItem, error: itemError } = await supabase
                .from('order_items')
                .insert({
                  order_id: order.id,
                  product_id: item.product.id,
                  quantity: item.quantity,
                  price_at_purchase: item.product.price
                })
                .select()
                .single();

              if (itemError) throw itemError;

              // If it's a bespoke/customization item, link it
              if (item.product?.stock_status === 'bespoke_only') {
                // Find most recent customization for this user that hasn't been linked to an order item
                const { data: customList } = await supabase
                  .from('customizations')
                  .select('id')
                  .eq('user_id', session.user.id)
                  .is('order_item_id', null)
                  .order('created_at', { ascending: false });

                if (customList && customList.length > 0) {
                  // Link the most recent customization to this order item
                  await supabase
                    .from('customizations')
                    .update({ order_item_id: orderItem.id })
                    .eq('id', customList[0].id);
                }
              }
            }

            // 3. Clear local cart
            clearLocalCart();
            window.dispatchEvent(new Event('cart-updated'));

            // 4. Success notifications
            await supabase
              .from('notifications')
              .insert({
                user_id: session.user.id,
                title: 'Order Blueprint Finalized',
                message: `Your architectural jewelry order (${order.id.substring(0,8)}) has been registered. Payment ID: ${paymentId}`,
                type: 'standard'
              });

            // 5. Trigger email confirmation edge function
            try {
              await supabase.functions.invoke('send-order-email', {
                body: { orderId: order.id }
              });
            } catch (emailErr) {
              console.error('Failed to send order confirmation email:', emailErr.message);
            }

            setCheckoutModal(false);
            setCartItems([]);
            playSuccessSound();
            navigate(`/order-success?orderId=${order.id}&paymentId=${paymentId}`);
          } catch (err) {
            console.error('Error during database update after payment success:', err.message);
            alert(`Payment was successful (ID: ${response.razorpay_payment_id}) but order registration failed: ${err.message}. Please contact support.`);
          } finally {
            setCheckoutLoading(false);
          }
        },
        prefill: {
          name: session.user.user_metadata?.full_name || '',
          email: session.user.email || '',
          contact: ''
        },
        theme: {
          color: '#8c6239'
        },
        modal: {
          ondismiss: function () {
            setCheckoutLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Error initiating checkout:', err.message);
      alert('Checkout error: ' + err.message);
      setCheckoutLoading(false);
    }
  };

  const handleWhatsAppCheckout = () => {
    if (cartItems.length === 0) return;
    const message = createCartOrderMessage({
      items: cartItems.map(item => ({
        ...item,
        products: item.product || item
      }))
    });
    openWhatsApp(message, 'cart_order', {
      itemCount: cartItems.length,
      items: cartItems.map(i => i.product?.name || 'Jewelry Piece')
    });
  };

  const calculateShipping = (addressStr) => {
    // Standard Sequel Armored Logistics transit rate across India
    return 500;
  };

  const total = cartItems.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);
  const gstRate = 0.03;
  const gstAmount = total - (total / (1 + gstRate));
  const basePrice = total - gstAmount;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;
  const shippingCost = calculateShipping(shippingAddress);
  const grandTotal = total + shippingCost;

  return (
    <div className="cart-page">
      <div className="cart-grid-bg">
        <div className="dot-pattern"></div>
      </div>

      <header className="cart-header animate-fade">
        <div className="header-overline">
          <span className="line"></span>
          CLIENT ARCHIVE
          <span className="line"></span>
        </div>
        <h1 className="cart-title">Blueprint Review</h1>
      </header>

      {loading ? (
        <main className="cart-container animate-fade" style={{ pointerEvents: 'none' }}>
          <div className="cart-items-section">
            <CartItemSkeleton />
            <CartItemSkeleton />
          </div>
          <aside className="cart-summary-sidebar">
            <div className="summary-box">
              <Skeleton width="60%" height="1.8rem" margin="0 0 2rem 0" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><Skeleton width="30%" /><Skeleton width="40%" /></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><Skeleton width="40%" /><Skeleton width="30%" /></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><Skeleton width="25%" /><Skeleton width="35%" /></div>
              </div>
              <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1.5rem', marginBottom: '2rem' }}>
                <Skeleton width="40%" height="0.8rem" margin="0 0 0.5rem 0" />
                <Skeleton width="80%" height="2rem" />
              </div>
              <Skeleton width="100%" height="3.25rem" />
            </div>
          </aside>
        </main>
      ) : cartItems.length === 0 ? (
        <div className="empty-cart-view animate-fade">
          <i className="ph ph-compass-draw"></i>
          <h2>No blueprints under review.</h2>
          <p>Your digital archive is currently empty. Explore our design collections to add pieces.</p>
          <button className="btn btn-primary" onClick={() => navigate('/collections')}>EXPLORE COLLECTIONS</button>
        </div>
      ) : (
        <main className="cart-container animate-fade">
          <div className="cart-items-section">
            {cartItems.map((item, index) => (
              <div 
                key={item.id} 
                className="cart-item-card"
                onClick={() => navigate(`/product/${item.product?.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="item-image-box">
                  <span className="item-fig">FIG. {index + 1 < 10 ? `0${index + 1}` : index + 1} / ATELIER</span>
                  <img src={item.product?.image || '/home/fallback.png'} alt={`${item.product?.name || 'Selected Design'} - Gothic Architectural Jewelry Design Draft under review`} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                </div>
                
                <div className="item-details-box">
                  <div className="item-header">
                    <h2 className="item-name">{item.product?.name}</h2>
                    <span className="item-price" style={{ fontSize: '0.8rem', color: '#8c6239', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price upon Inquiry</span>
                  </div>

                  <div className="item-specs-grid">
                    <div className="spec-item">
                      <span className="spec-label">FOUNDATION TYPE</span>
                      <span className="spec-value">{item.product?.specs || 'Architectural Gold'}</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-label">STONE SCHEMATICS</span>
                      <span className="spec-value">Curated Brilliant Cut</span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-label">INTEGRITY RATING</span>
                      <span className="spec-value">A1 Master Draft</span>
                    </div>
                  </div>
                  <div className="item-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid rgba(0,0,0,0.12)', background: '#fff' }} onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                        style={{ border: 'none', background: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.9rem', color: '#666' }}
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', padding: '0 0.8rem', color: '#1a1a1a' }}>
                        {item.quantity || 1}
                      </span>
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, (item.quantity || 1) + 1)}
                        style={{ border: 'none', background: 'none', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.9rem', color: '#666' }}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div className="action-links" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                      <button 
                        className="action-btn remove" 
                        onClick={(e) => { e.stopPropagation(); handleRemoveItem(item.id); }}
                      >
                        <i className="ph ph-x"></i>
                        REMOVE DRAFT
                      </button>
                      <button 
                        className="action-btn" 
                        onClick={(e) => { e.stopPropagation(); handleMoveToWishlist(item); }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-color)',
                          fontSize: '0.65rem',
                          fontWeight: '700',
                          letterSpacing: '0.08em',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: 0
                        }}
                      >
                        <i className="ph ph-heart"></i>
                        SAVE FOR LATER
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <section className="concierge-services">
              <h3 className="services-title">Concierge Services</h3>
              <div className="services-grid">
                <div className="service-card">
                  <div className="service-icon">
                    <i className="ph ph-ruler" style={{ fontSize: '2rem', color: '#8c6239' }}></i>
                  </div>
                  <span className="service-id">SERVICE A1</span>
                  <h4 className="service-name">Resizing & Re-engineering</h4>
                  <p className="service-desc">Precision adjustments to maintain structural integrity.</p>
                </div>
                <div className="service-card">
                  <div className="service-icon">
                    <i className="ph ph-certificate" style={{ fontSize: '2rem', color: '#8c6239' }}></i>
                  </div>
                  <span className="service-id">SERVICE A2</span>
                  <h4 className="service-name">Certification Archive</h4>
                  <p className="service-desc">Digital blueprint dossier and architectural provenance files.</p>
                </div>
                <div className="service-card">
                  <div className="service-icon">
                    <i className="ph ph-layout" style={{ fontSize: '2rem', color: '#8c6239' }}></i>
                  </div>
                  <span className="service-id">SERVICE A3</span>
                  <h4 className="service-name">Digital Preview</h4>
                  <p className="service-desc">Virtual walkthrough and high-res blueprint verification.</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="cart-summary-sidebar">
            <div className="summary-box">
              <h3 className="summary-title">ORDER OVERVIEW</h3>
              
              <div className="summary-row">
                <span className="summary-label">TOTAL SELECTED PIECES</span>
                <span className="summary-value">{cartItems.length} Design{cartItems.length > 1 ? 's' : ''}</span>
              </div>
              
              <div className="summary-row">
                <span className="summary-label">PRICING & QUOTATION</span>
                <span className="summary-value" style={{ color: '#8c6239', fontWeight: '700' }}>Upon Direct Inquiry</span>
              </div>

              <div style={{ margin: '1.2rem 0', padding: '1rem', background: '#faf8f5', border: '1px solid #e8decb', borderRadius: '2px', fontSize: '0.72rem', color: '#666', lineHeight: '1.6' }}>
                <p style={{ margin: 0, fontWeight: '700', color: '#8c6239', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.1rem', color: '#25D366' }}></i> Direct Atelier Ordering
                </p>
                Click below to send all your selected blueprints directly to the Roseann Atelier owner on WhatsApp for quotation, customization confirmation, and order processing.
              </div>

              <button 
                className="btn-checkout" 
                onClick={handleWhatsAppCheckout}
                style={{
                  background: '#25D366',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem'
                }}
              >
                <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.3rem' }}></i> ORDER ALL ITEMS VIA WHATSAPP
              </button>

              <div className="trust-badges" style={{ marginTop: '1.5rem' }}>
                <div className="trust-item">
                  <i className="ph ph-chat-circle-dots"></i>
                  <span>DIRECT 1-ON-1 ATELIER CONSULTATION</span>
                </div>
                <div className="trust-item">
                  <i className="ph ph-shield-check"></i>
                  <span>ARCHITECTURAL INTEGRITY GUARANTEE</span>
                </div>
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* Checkout Modal */}
      {checkoutModal && (
        <div className="checkout-overlay animate-fade">
          <div className="checkout-modal">
            <header className="modal-header">
              <h3>Secure Checkout</h3>
              <button className="close-btn" onClick={() => setCheckoutModal(false)}>
                <i className="ph ph-x"></i>
              </button>
            </header>
            
            <div className="modal-body">
              {savedAddresses.length > 0 && (
                <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                  <label>SELECT SAVED DESTINATION</label>
                  <select
                    value={selectedAddressId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedAddressId(val);
                      if (val === 'new') {
                        setShippingAddress('');
                      } else {
                        const addr = savedAddresses.find(a => a.id === val);
                        if (addr) {
                          setShippingAddress(`${addr.label}: ${addr.address_line1}${addr.address_line2 ? ', ' + addr.address_line2 : ''}, ${addr.city}, ${addr.postal_code}, ${addr.country}`);
                        }
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      border: '1px solid rgba(0,0,0,0.08)',
                      background: '#fff',
                      outline: 'none',
                      fontFamily: 'inherit',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      marginTop: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label.toUpperCase()} ({addr.city}){addr.is_primary ? ' - PRIMARY' : ''}
                      </option>
                    ))}
                    <option value="new">+ SHIP TO NEW ADDRESS...</option>
                  </select>
                </div>
              )}

              <div className="input-group">
                <label>DELIVERY DESTINATION ADDRESS</label>
                <textarea 
                  value={shippingAddress} 
                  onChange={(e) => {
                    setShippingAddress(e.target.value);
                    setSelectedAddressId('new');
                  }}
                  placeholder="Enter detailed street address, state, and postal code..."
                  required
                />
              </div>

              <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.8rem', marginTop: '1rem', marginBottom: '1.5rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  id="gift-wrap-check"
                  checked={giftWrap} 
                  onChange={(e) => setGiftWrap(e.target.checked)} 
                  style={{ width: '18px', height: '18px', accentColor: 'var(--burgundy, #4a1525)', cursor: 'pointer' }}
                />
                <label htmlFor="gift-wrap-check" style={{ margin: 0, fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.05em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>REQUEST COMPLIMENTARY VELVET VITRINE & WAX-SEALED GIFT PACKAGING</span>
                  <span style={{ fontSize: '0.58rem', background: 'var(--burgundy, #4a1525)', color: '#fff', padding: '0.15rem 0.4rem', borderRadius: '2px', fontWeight: '800', letterSpacing: '0.08em' }}>SIGNATURE</span>
                </label>
              </div>

              {giftWrap && (
                <div className="input-group animate-fade" style={{ marginBottom: '1.5rem' }}>
                  <label htmlFor="gift-message-txt">GIFT MESSAGE (OPTIONAL)</label>
                  <input
                    id="gift-message-txt"
                    type="text"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Enter message to print on custom wax-sealed card..."
                    style={{
                      width: '100%',
                      padding: '0.8rem',
                      fontSize: '0.85rem',
                      fontFamily: 'var(--font-sans)',
                      border: '1px solid rgba(0,0,0,0.15)',
                      outline: 'none'
                    }}
                  />
                </div>
              )}

              <div className="order-receipt-summary" style={{ background: '#faf9f6', padding: '1.5rem', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#666' }}>
                  <span>Base Value:</span>
                  <span>₹{basePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#666' }}>
                  <span>GST (3% Fine Jewelry Component):</span>
                  <span>₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#666' }}>
                  <span>Sequel Armored Shipping (India):</span>
                  <span>₹{shippingCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                {giftWrap && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--burgundy, #4a1525)', fontWeight: '700' }}>
                    <span>Velvet Vitrine & Wax-Sealed Packaging:</span>
                    <span>Complimentary</span>
                  </div>
                )}
                <div style={{ height: '1px', background: 'rgba(0,0,0,0.08)', margin: '0.4rem 0' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-dark)' }}>
                  <span>Total Investment:</span>
                  <span>₹{(total + shippingCost).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>

                <p className="notice" style={{ marginTop: '0.8rem', fontSize: '0.65rem', color: '#888', lineHeight: '1.5', margin: 0 }}>
                  By clicking finalize, you approve the architectural drafts under review. All custom allocations will immediately reserve materials in the workshop.
                </p>
              </div>
            </div>

            <footer className="modal-footer">
              <button className="btn-cancel" onClick={() => setCheckoutModal(false)} disabled={checkoutLoading}>
                CANCEL
              </button>
              <button className="btn-confirm" onClick={handleCheckout} disabled={checkoutLoading}>
                {checkoutLoading ? 'TRANSMITTING ORDER...' : 'FINALIZE WORKSHOP ORDER'}
              </button>
            </footer>
          </div>
        </div>
      )}

      <footer className="cart-footer">
        <div className="footer-logo">R<img src="/brand/O.png" alt="O" className="logo-o-char" />SEANN</div>
        <nav className="footer-links">
          <Link to="/heritage">HERITAGE</Link>
          <Link to="/privacy-policy">PRIVACY</Link>
          <Link to="/terms-of-service">TERMS</Link>
        </nav>
        <div className="footer-copy">
          © {new Date().getFullYear()} ROSEANN. ARCHITECTURAL PRECISION IN FINE JEWELRY.
        </div>
      </footer>

      <style>{`
        .cart-page {
          position: relative;
          min-height: 100vh;
          background-color: #fff;
          color: #1a1a1a;
          padding: 1.5rem 4rem 2rem;
          overflow-x: hidden;
        }

        .cart-grid-bg {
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
          background-size: 80px 80px;
        }

        .dot-pattern {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px);
          background-size: 80px 80px;
          background-position: -0.5px -0.5px;
        }

        .cart-header {
          text-align: left;
          margin-bottom: 4rem;
          position: relative;
          z-index: 1;
        }

        .header-overline {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.7rem;
          letter-spacing: 0.3em;
          color: #8c6239;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .header-overline .line {
          width: 30px;
          height: 1px;
          background-color: #8c6239;
        }

        .cart-title {
          font-size: 4.5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          margin: 0;
        }

        .cart-container {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 6rem;
          position: relative;
          z-index: 1;
        }

        .empty-cart-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          padding: 8rem 2rem;
          border: 1px dashed rgba(0,0,0,0.08);
          text-align: center;
          color: #666;
        }

        .empty-cart-view i {
          font-size: 4rem;
          color: #8c6239;
        }

        .empty-cart-view h2 {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          color: #1a1a1a;
        }

        .empty-cart-view p {
          max-width: 400px;
          margin-bottom: 1rem;
          font-size: 0.95rem;
        }

        .cart-item-card {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 3rem;
          margin-bottom: 3rem;
          background: #ffffff;
          border: 1px solid rgba(0, 0, 0, 0.06);
          padding: 2.5rem;
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.05);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .cart-item-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.08);
        }

        .item-image-box {
          position: relative;
          background: #fdfdfd;
          padding: 1rem;
          border: 1px solid rgba(0,0,0,0.03);
          aspect-ratio: 1;
        }

        .item-fig {
          position: absolute;
          top: 1.5rem;
          left: 1.5rem;
          background: rgba(255,255,255,0.9);
          padding: 0.4rem 0.8rem;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          border: 1px solid rgba(0,0,0,0.05);
          z-index: 2;
        }

        .item-image-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .item-details-box {
          display: flex;
          flex-direction: column;
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 2.5rem;
        }

        .item-name {
          font-size: 2.2rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .item-price {
          font-size: 1.8rem;
          font-family: var(--font-serif);
          color: #8c6239;
        }

        .item-specs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .spec-label {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .spec-value {
          font-size: 0.95rem;
          color: #444;
          font-weight: 500;
        }

        .item-controls {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }

        .quantity-selector {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .control-label {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #999;
        }

        .quantity-selector select {
          border: none;
          background: none;
          font-size: 1rem;
          font-weight: 600;
          padding: 0.2rem 0;
          border-bottom: 1px solid #1a1a1a;
          outline: none;
          cursor: pointer;
          width: 60px;
        }

        .action-links {
          display: flex;
          gap: 2rem;
        }

        .action-btn {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #1a1a1a;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          transition: opacity 0.2s;
        }

        .action-btn i {
          font-size: 1rem;
        }

        .action-btn.remove {
          color: #d9534f;
        }

        .action-btn:hover {
          opacity: 0.7;
        }

        .concierge-services {
          margin-top: 4rem;
          padding-top: 4rem;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .services-title {
          font-size: 2.5rem;
          font-family: var(--font-serif);
          margin-bottom: 3rem;
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .service-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.05);
          padding: 2.5rem;
          transition: transform 0.3s ease;
        }

        .service-card:hover {
          transform: translateY(-5px);
        }

        .service-icon {
          width: 50px;
          height: 50px;
          margin-bottom: 1.5rem;
          opacity: 0.8;
        }

        .service-id {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #8c6239;
          margin-bottom: 0.8rem;
        }

        .service-name {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          line-height: 1.4;
        }

        .service-desc {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.6;
        }

        .summary-box {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 3rem;
          position: sticky;
          top: 6rem;
        }

        .summary-title {
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 3rem;
          text-align: center;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
        }

        .summary-label {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #1a1a1a;
        }

        .summary-value {
          font-size: 0.95rem;
          font-weight: 600;
          color: #444;
        }

        .shipping-strategy {
          margin: 2rem 0;
        }

        .strategy-title {
          display: block;
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #999;
          margin-bottom: 1.5rem;
        }

        .strategy-options {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .strategy-option {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          border: 1px solid rgba(0,0,0,0.05);
          cursor: pointer;
          transition: all 0.3s;
        }

        .strategy-option:has(input:checked) {
          border-color: #8c6239;
          background: #fdfaf7;
        }

        .strategy-option input {
          display: none;
        }

        .radio-custom {
          width: 16px;
          height: 16px;
          border: 1px solid #8c6239;
          border-radius: 50%;
          position: relative;
        }

        .strategy-option input:checked + .radio-custom::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 8px;
          height: 8px;
          background: #8c6239;
          border-radius: 50%;
        }

        .strategy-info {
          display: flex;
          justify-content: space-between;
          width: 100%;
          align-items: center;
        }

        .strategy-name {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .strategy-price {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .total-investment {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin: 3rem 0;
          padding-top: 2rem;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .total-label {
          font-size: 1.1rem;
          font-weight: 600;
          line-height: 1;
        }

        .total-overline {
          display: block;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          color: #999;
          margin-bottom: 0.3rem;
        }

        .total-amount {
          font-size: 2.8rem;
          font-family: var(--font-serif);
          color: #8c6239;
          line-height: 1;
        }

        .btn-checkout {
          width: 100%;
          background: #1a1a1a;
          color: #fff;
          padding: 1.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          margin-bottom: 2rem;
          transition: all 0.3s;
        }

        .btn-checkout:hover {
          background: #333;
          transform: translateY(-2px);
        }

        .trust-badges {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .trust-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          font-size: 0.65rem;
          letter-spacing: 0.05em;
          color: #999;
          font-weight: 600;
        }

        .trust-item i {
          font-size: 1rem;
          color: #666;
        }

        /* Checkout Modal */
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
          width: 90%;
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
          font-size: 1.25rem;
          color: #999;
          transition: color 0.3s;
        }

        .close-btn:hover {
          color: #1a1a1a;
        }

        .modal-body textarea {
          width: 100%;
          min-height: 100px;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 1rem;
          font-family: inherit;
          font-size: 0.9rem;
          resize: none;
          outline: none;
          margin-top: 0.5rem;
        }

        .order-receipt-summary {
          margin-top: 2rem;
          background: #fbfbf9;
          padding: 1.5rem;
          border-left: 2px solid #8c6239;
        }

        .summary-line {
          display: flex;
          justify-content: space-between;
          font-size: 1rem;
          margin-bottom: 1rem;
        }

        .summary-line strong {
          color: #8c6239;
          font-size: 1.2rem;
        }

        .notice {
          font-size: 0.75rem;
          line-height: 1.5;
          color: #777;
          font-style: italic;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 1.5rem;
          border-top: 1px solid rgba(0,0,0,0.05);
          padding-top: 1.5rem;
        }

        .btn-cancel {
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: #666;
          font-weight: 700;
        }

        .btn-confirm {
          background: #8c6239;
          color: #fff;
          padding: 1rem 2rem;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          transition: all 0.3s;
        }

        .btn-confirm:hover {
          background: #734d2b;
        }

        .btn-confirm:disabled, .btn-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .cart-footer {
          margin-top: 8rem;
          padding: 6rem 0 4rem;
          text-align: center;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .footer-logo {
          font-family: var(--font-serif);
          font-size: 2.5rem;
          letter-spacing: 0.3em;
          margin-bottom: 3rem;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        .footer-links a {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #666;
        }

        .footer-copy {
          font-size: 0.7rem;
          color: #999;
          letter-spacing: 0.1em;
          line-height: 2;
        }

        @media (max-width: 1200px) {
          .cart-container {
            grid-template-columns: 1fr;
          }
          .cart-summary-sidebar {
            order: -1;
          }
          .summary-box {
            position: static;
          }
        }

        @media (max-width: 768px) {
          .cart-page {
            padding: 4rem 2rem;
          }
          .cart-title {
            font-size: 3rem;
          }
          .cart-item-card {
            grid-template-columns: 160px 1fr;
            padding: 1.5rem;
            gap: 1.5rem;
          }
          .item-specs-grid {
            grid-template-columns: 1fr 1fr;
          }
          .services-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
