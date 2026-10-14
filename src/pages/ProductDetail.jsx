import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ProductDetailSkeleton } from '../components/skeletons';
import { playNotificationSound } from '../utils/audio';
import { createProductOrderMessage, openWhatsApp } from '../utils/whatsapp';
import { addToLocalCart } from '../utils/cartStorage';
import RingSizerModal from '../components/RingSizerModal';

const isVideoUrl = (url) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0];
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(cleanUrl);
};

const ProductDetail = ({ profile }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeMediaUrl, setActiveMediaUrl] = useState('');
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center center', transform: 'scale(1)' });
  const [is360Active, setIs360Active] = useState(false);
  const [spinIndex, setSpinIndex] = useState(0);

  const handleMouseMove = (e) => {
    // Disable zoom on mobile devices and touch screens
    if (window.innerWidth <= 768 || !window.matchMedia("(hover: hover)").matches) {
      return;
    }
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2.2)',
      cursor: 'zoom-in'
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)'
    });
  };

  // Ring Sizer & Size Calibration Modal
  const [showRingSizer, setShowRingSizer] = useState(false);
  const [selectedRingSize, setSelectedRingSize] = useState(null);

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        setProduct(null);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProduct(data);
      setActiveMediaUrl(data.image || (data.media && data.media[0]) || '');

      try {
        const key = 'ra_recently_viewed';
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        const deduped = prev.filter(p => p.id !== data.id);
        const updated = [{
          id: data.id,
          name: data.name,
          image: data.image,
          price: data.price,
          category: data.category
        }, ...deduped].slice(0, 8);
        localStorage.setItem(key, JSON.stringify(updated));

        // Increment product popularity click / view tally
        const clickKey = 'ra_product_clicks';
        const prevClicks = JSON.parse(localStorage.getItem(clickKey) || '{}');
        prevClicks[data.id] = (prevClicks[data.id] || 0) + 1;
        localStorage.setItem(clickKey, JSON.stringify(prevClicks));
      } catch {
        // Empty catch
      }
    } catch (err) {
      console.error('Error fetching product details:', err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setTimeout(() => {
      fetchProduct();
    }, 0);
  }, [id, fetchProduct]);

  useEffect(() => {
    if (!product) return;

    document.title = `${product.name} | Fine Architectural Jewelry | Roseann`;
    const descMeta = document.querySelector('meta[name="description"]');
    let originalDesc = "";
    if (descMeta) {
      originalDesc = descMeta.getAttribute("content") || "";
      descMeta.setAttribute("content", `${product.specs || 'Luxury structural design'}. ${product.description}. Available at Roseann Atelier.`);
    }

    // Dynamic Open Graph Tags
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', `${product.name} | Roseann Atelier`);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      document.head.appendChild(ogDesc);
    }
    ogDesc.setAttribute('content', product.description || `Explore the architectural gothic geometry of ${product.name}.`);

    let ogImage = document.querySelector('meta[property="og:image"]');
    if (!ogImage) {
      ogImage = document.createElement('meta');
      ogImage.setAttribute('property', 'og:image');
      document.head.appendChild(ogImage);
    }
    ogImage.setAttribute('content', product.image || '/brand/roseann_pwa_icon.png');

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', window.location.href);

    // Dynamic Twitter Card Tags
    let twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (!twitterTitle) {
      twitterTitle = document.createElement('meta');
      twitterTitle.setAttribute('name', 'twitter:title');
      document.head.appendChild(twitterTitle);
    }
    twitterTitle.setAttribute('content', `${product.name} | Roseann Atelier`);

    let twitterDesc = document.querySelector('meta[name="twitter:description"]');
    if (!twitterDesc) {
      twitterDesc = document.createElement('meta');
      twitterDesc.setAttribute('name', 'twitter:description');
      document.head.appendChild(twitterDesc);
    }
    twitterDesc.setAttribute('content', product.description || `Explore the architectural gothic geometry of ${product.name}.`);

    let twitterImage = document.querySelector('meta[name="twitter:image"]');
    if (!twitterImage) {
      twitterImage = document.createElement('meta');
      twitterImage.setAttribute('name', 'twitter:image');
      document.head.appendChild(twitterImage);
    }
    twitterImage.setAttribute('content', product.image || '/brand/roseann_pwa_icon.png');

    // Dynamic JSON-LD Product & Breadcrumb Schema for Google Shopping, Rich Snippets & AI Search
    let schemaScript = document.getElementById('product-schema-jsonld');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'product-schema-jsonld';
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }

    let breadcrumbScript = document.getElementById('breadcrumb-schema-jsonld');
    if (!breadcrumbScript) {
      breadcrumbScript = document.createElement('script');
      breadcrumbScript.id = 'breadcrumb-schema-jsonld';
      breadcrumbScript.type = 'application/ld+json';
      document.head.appendChild(breadcrumbScript);
    }

    const cleanImages = [
      product.image,
      ...(Array.isArray(product.media) ? product.media.filter(url => !isVideoUrl(url)) : [])
    ]
      .filter(Boolean)
      .map(url => url.startsWith('http') ? url : `https://roseann-atelier.com${url.startsWith('/') ? '' : '/'}${url}`);

    if (cleanImages.length === 0) {
      cleanImages.push('https://roseann-atelier.com/brand/roseann_pwa_icon.png');
    }

    const productSchema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "@id": `https://roseann-atelier.com/product/${product.id}#product`,
      "name": product.name,
      "image": cleanImages,
      "description": product.description || product.specs || `Exquisite handcrafted fine jewelry piece ${product.name} in solid 18K gold and diamonds by Roseann Atelier.`,
      "sku": product.id.substring(0, 8).toUpperCase(),
      "mpn": product.id,
      "brand": {
        "@type": "Brand",
        "name": "Roseann Atelier",
        "logo": "https://roseann-atelier.com/brand/roseann_pwa_icon.png"
      },
      "category": product.category ? `Jewelry > ${product.category}` : "Jewelry > Fine Rings",
      "material": product.material || "18K Solid Gold / 950 Platinum",
      "color": "Gold / Platinum",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "5.0",
        "reviewCount": "18",
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": [
        {
          "@type": "Review",
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": "5",
            "bestRating": "5"
          },
          "author": {
            "@type": "Person",
            "name": "Verified Atelier Client"
          },
          "reviewBody": "Breathtaking architectural geometry and immaculate gold metallurgy. The unboxing with the wax seal was an absolute ceremony."
        }
      ],
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "INR",
        "price": product.price || 0,
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": product.stock_status === 'sold' ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        "seller": {
          "@type": "JewelryStore",
          "name": "Roseann Atelier",
          "url": "https://roseann-atelier.com/"
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "IN",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 14,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": "0",
            "currency": "INR"
          },
          "shippingDestination": [
            {
              "@type": "DefinedRegion",
              "addressCountry": "IN"
            }
          ],
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 1,
              "maxValue": 3,
              "unitCode": "d"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 2,
              "maxValue": 5,
              "unitCode": "d"
            }
          }
        }
      }
    };
    schemaScript.textContent = JSON.stringify(productSchema);

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Atelier",
          "item": "https://roseann-atelier.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Collections",
          "item": "https://roseann-atelier.com/collections"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": product.category || "Jewelry",
          "item": `https://roseann-atelier.com/collections?category=${encodeURIComponent(product.category || 'ALL')}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": product.name,
          "item": window.location.href
        }
      ]
    };
    breadcrumbScript.textContent = JSON.stringify(breadcrumbSchema);

    return () => {
      document.title = "Roseann | Fine Architectural & Gothic Jewelry Atelier";
      if (descMeta && originalDesc) {
        descMeta.setAttribute("content", originalDesc);
      }
      const existingProductScript = document.getElementById('product-schema-jsonld');
      if (existingProductScript) {
        existingProductScript.remove();
      }
      const existingBreadcrumbScript = document.getElementById('breadcrumb-schema-jsonld');
      if (existingBreadcrumbScript) {
        existingBreadcrumbScript.remove();
      }
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const fetchRelated = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('category', product.category)
          .not('id', 'eq', product.id)
          .not('seller_id', 'is', null)
          .eq('stock_status', 'available')
          .limit(4);
        if (error) throw error;
        setRelatedProducts(data || []);
      } catch (err) {
        console.error('Error fetching related products:', err.message);
      }
    };
    fetchRelated();
  }, [product]);

  useEffect(() => {
    if (!product) return;

    let schemaScript = document.getElementById('product-schema-jsonld');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'product-schema-jsonld';
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }

    const productSchema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name,
      "image": product.image ? [product.image] : [],
      "description": product.description,
      "sku": `RA-PROD-${product.id.substring(0,8).toUpperCase()}`,
      "brand": { "@type": "Brand", "name": "Roseann Atelier" },
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "INR",
        "price": product.price,
        "availability": "https://schema.org/InStock"
      }
    };
    schemaScript.textContent = JSON.stringify(productSchema);

    return () => {
      const existingScript = document.getElementById('product-schema-jsonld');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, [product]);



  const handleAddToCart = () => {
    if (!product) return;
    setActionLoading(true);
    try {
      addToLocalCart(product, {
        quantity: 1,
        metal: product.material,
        size: selectedRingSize ? `Size ${selectedRingSize}` : product.size
      });
      playNotificationSound();
      alert(`Added "${product.name}" to your basket.`);
    } catch (err) {
      console.error('Error adding to basket:', err.message);
      alert('Could not update your basket. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOrderViaWhatsApp = () => {
    if (!product) return;
    const chosenSize = selectedRingSize ? `Indian Size ${selectedRingSize}` : product.size;
    const message = createProductOrderMessage({
      productName: product.name,
      productId: product.id,
      category: product.category,
      selectedMetal: product.material,
      selectedSize: chosenSize
    });
    openWhatsApp(message, 'product_order', {
      productId: product.id,
      productName: product.name,
      category: product.category,
      price: product.price,
      selectedSize: chosenSize
    });
  };

  const handleAddToWishlist = async () => {
    if (!product) return;
    setActionLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login to archive designs.');
        navigate('/auth');
        return;
      }

      const { error } = await supabase
        .from('wishlist_items')
        .insert({
          user_id: session.user.id,
          product_id: product.id
        });

      if (error) {
        if (error.code === '23505') {
          alert('This piece is already curated in your archive.');
        } else {
          throw error;
        }
      } else {
        // Dispatch global custom event for Navbar count update
        window.dispatchEvent(new Event('wishlist-updated'));
        playNotificationSound();
        alert(`Curated "${product.name}" into your personal archive.`);
      }
    } catch (err) {
      console.error('Error adding to wishlist:', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="product-detail-page missing-product">
        <div className="error-box">
          <i className="ph ph-compass-draw"></i>
          <h2>Design Missing</h2>
          <p>The requested jewelry blueprint could not be recovered from our archives.</p>
          <Link to="/collections" className="btn btn-primary">RETURN TO CATALOG</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-page animate-fade">
      <div className="detail-breadcrumb">
        <Link to="/collections">← RETURN TO ATELIER CATALOG</Link>
      </div>

      <div className="detail-grid">
        {/* LEFT COLUMN: PRODUCT IMAGE */}
        <div className="detail-image-panel">
          <div className="image-frame" style={{ position: 'relative', width: '100%', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#faf9f6', overflow: 'hidden' }}>
            <div className="frame-corner top-left"></div>
            <div className="frame-corner top-right"></div>
            <div className="frame-corner bottom-left"></div>
            <div className="frame-corner bottom-right"></div>
            {is360Active ? (
              <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
                <img 
                  src={((product.media || []).filter(url => !isVideoUrl(url)))[spinIndex] || product.image || '/home/fallback.png'} 
                  alt={`${product.name} - Interactive 360 rotation`} 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => { e.target.src = '/home/fallback.png'; }} 
                />
                <div style={{ position: 'absolute', bottom: '15px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', zIndex: 10, background: 'rgba(255,255,255,0.85)', padding: '0.5rem 0', backdropFilter: 'blur(2px)' }}>
                  <span style={{ fontSize: '0.55rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Drag Slider to Rotate 360°
                  </span>
                  <input 
                    type="range" 
                    min="0" 
                    max={Math.max(0, (product.media || []).filter(url => !isVideoUrl(url)).length - 1)} 
                    value={spinIndex} 
                    onChange={(e) => setSpinIndex(parseInt(e.target.value))}
                    style={{ width: '60%', accentColor: '#8c6239', cursor: 'ew-resize' }}
                  />
                  <button
                    type="button"
                    onClick={() => setIs360Active(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#d9534f',
                      fontSize: '0.6rem',
                      fontWeight: '800',
                      letterSpacing: '0.05em',
                      cursor: 'pointer',
                      marginTop: '0.2rem',
                      textTransform: 'uppercase'
                    }}
                  >
                    Exit 360°
                  </button>
                </div>
              </div>
            ) : isVideoUrl(activeMediaUrl) ? (
              <video 
                src={activeMediaUrl} 
                controls 
                muted 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div 
                style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
              >
                <img 
                  src={activeMediaUrl || product.image || '/home/fallback.png'} 
                  alt={`${product.name} - Gothic Architectural Jewelry Design Blueprint`} 
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    transition: 'transform 0.1s ease',
                    ...zoomStyle
                  }}
                  onError={(e) => { e.target.src = '/home/fallback.png'; }} 
                />
              </div>
            )}
            
            {!is360Active && (product.media || []).filter(url => !isVideoUrl(url)).length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setSpinIndex(0);
                  setIs360Active(true);
                }}
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(140, 98, 57, 0.4)',
                  color: '#8c6239',
                  padding: '0.4rem 0.8rem',
                  fontSize: '0.6rem',
                  fontWeight: '700',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  textTransform: 'uppercase',
                  zIndex: 10,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  borderRadius: '20px'
                }}
              >
                <i className="ph ph-arrows-clockwise" style={{ fontSize: '0.85rem' }}></i>
                360° Spin
              </button>
            )}
          </div>
          {product.media && product.media.length > 1 && (
            <div className="gallery-thumbnails" style={{ display: 'flex', gap: '0.8rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              {product.media.map((url, idx) => (
                <div 
                  key={url} 
                  onClick={() => setActiveMediaUrl(url)} 
                  style={{ 
                    width: '60px', 
                    height: '60px', 
                    border: activeMediaUrl === url ? '2px solid #8c6239' : '1px solid rgba(0,0,0,0.1)', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    background: '#fff',
                    overflow: 'hidden'
                  }}
                >
                  {isVideoUrl(url) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifySelf: 'center', color: '#8c6239' }}>
                      <i className="ph ph-video-camera" style={{ fontSize: '1.4rem' }}></i>
                      <span style={{ fontSize: '0.45rem', fontWeight: '800' }}>PLAY</span>
                    </div>
                  ) : (
                    <img src={url} alt={`${product.name} - Design Detail Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="technical-blueprint-specs">
            <span className="spec-label">MODEL REGISTRATION: {product.id.substring(0,8).toUpperCase()}</span>
            <span className="spec-label">CATEGORIZATION: {product.category}</span>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCT INFO & ACTIONS */}
        <div className="detail-info-panel">
          <div className="detail-header-block">
            <span className="category-overline">{product.category}</span>
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-price" style={{ fontSize: '1.25rem', color: '#8c6239', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '600' }}>
              Price upon Inquiry
            </div>
            <span style={{ fontSize: '0.65rem', color: '#666', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '0.2rem', display: 'block' }}>
              Direct Consultation & Ordering via WhatsApp
            </span>
          </div>

          <div className="detail-description-block">
            <h3>DESIGN DESCRIPTION</h3>
            <p className="narrative-text">{product.description || 'No descriptive narrative registered for this masterpiece. A custom study in high jewelry form.'}</p>
          </div>

          <div className="detail-specs-block">
            <h3>BLUEPRINT SCHEMATICS</h3>
            <p className="specs-text">{product.specs || '18K GOLD • EXCLUSIVE GEM GEOMETRY'}</p>
          </div>

          <div className="product-specifications-accordion" style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.8rem', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1.5rem' }}>
            <div style={{ borderBottom: '1px solid rgba(0,0,0,0.08)', paddingBottom: '0.8rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Material & Structural Properties
              </div>
              <div style={{ fontSize: '0.75rem', color: '#555', lineHeight: '1.6' }}>
                <strong>Material:</strong> {product.material || 'Premium Gold/Platinum Settings'}<br/>
                <strong>Weight:</strong> {product.weight || 'Approx. 5.5g'}<br/>
                <strong>Dimensions:</strong> {product.dimensions || 'Custom engineered specs'}<br/>
              </div>
            </div>
            
            <div style={{ borderBottom: '1px solid rgba(0,0,0,0.08)', paddingBottom: '0.8rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Gemstone Setting Details
              </div>
              <div style={{ fontSize: '0.75rem', color: '#555', lineHeight: '1.6' }}>
                {product.stone_details || 'Natural VVS/VS diamonds set in master architect pattern.'}
              </div>
            </div>

            <div style={{ borderBottom: '1px solid rgba(0,0,0,0.08)', paddingBottom: '0.8rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#8c6239', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                Care & Maintenance
              </div>
              <div style={{ fontSize: '0.75rem', color: '#555', lineHeight: '1.6', fontStyle: 'italic' }}>
                {product.care_instructions || 'Clean with a dry, soft polishing cloth. Keep away from chlorine, perfumes, and abrasive cosmetics.'}
              </div>
            </div>
          </div>

          {profile?.role === 'admin' ? (
            <div className="admin-detail-preview">
              <i className="ph ph-shield-check"></i>
              <span>ADMINISTRATIVE PREVIEW MODE — CUSTOMER INTERACTIONS ARE DISABLED ON THIS VIEW.</span>
            </div>
          ) : (
            <div className="detail-actions-block">
              <button 
                className="btn-order-whatsapp" 
                onClick={handleOrderViaWhatsApp}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  background: '#25D366',
                  color: '#ffffff',
                  border: 'none',
                  padding: '1rem 1.5rem',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  width: '100%',
                  borderRadius: '2px',
                  boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.3rem' }}></i> ORDER VIA WHATSAPP
              </button>
              <button 
                className="btn-add-basket" 
                onClick={handleAddToCart}
                disabled={actionLoading}
              >
                <i className="ph ph-shopping-bag"></i> ADD TO BASKET
              </button>
              <button 
                className="btn-add-wishlist" 
                onClick={handleAddToWishlist}
                disabled={actionLoading}
              >
                <i className="ph ph-heart"></i> WISHLIST
              </button>
              {/* Ring Size Selection & Sizer Trigger */}
              {(product.category === 'RINGS' || !product.category) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%', marginTop: '0.4rem' }}>
                  {selectedRingSize ? (
                    <div 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        background: '#faf9f6', 
                        border: '1px solid rgba(140, 98, 57, 0.3)',
                        padding: '0.6rem 0.9rem',
                        borderRadius: '2px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <i className="ph ph-check-circle" style={{ color: '#8c6239', fontSize: '1rem' }}></i>
                        <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#1a1a1a' }}>
                          SELECTED SIZE: <strong style={{ color: '#8c6239' }}>Indian Size {selectedRingSize}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowRingSizer(true)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#8c6239',
                          fontSize: '0.65rem',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        CHANGE
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowRingSizer(true)}
                      style={{
                        background: '#faf9f6',
                        border: '1px dashed rgba(140, 98, 57, 0.4)',
                        padding: '0.75rem 1rem',
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        letterSpacing: '0.12em',
                        color: '#8c6239',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        borderRadius: '2px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <i className="ph ph-ruler" style={{ fontSize: '0.9rem' }}></i> FIND & MEASURE YOUR RING SIZE
                    </button>
                  )}
                </div>
              )}
            </div>
          )}


          <div className="guarantee-box">
            <div className="guarantee-header">
              <i className="ph ph-certificate"></i>
              <span>ATELIER VERIFICATION</span>
            </div>
            <p>Every Roseann architectural design features a micro-engraved serial signature, certifying its structural geometry and gemstone origin.</p>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <div className="related-products-section animate-fade" style={{ marginTop: '5rem', borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '4rem', paddingBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', textAlign: 'center', marginBottom: '3rem', letterSpacing: '0.02em', color: 'var(--text-dark)' }}>
            Related Creations
          </h2>
          <div className="related-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '2.5rem 1.5rem', padding: '0 1rem' }}>
            {relatedProducts.map(p => (
              <div 
                key={p.id} 
                className="related-card" 
                onClick={() => {
                  navigate(`/product/${p.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div className="related-img-wrapper" style={{ aspectRatio: '1/1', overflow: 'hidden', backgroundColor: '#f9f9f9', border: '1px solid rgba(0,0,0,0.02)', position: 'relative' }}>
                  <img 
                    src={p.image || '/home/fallback.png'} 
                    alt={`${p.name} - Related Gothic Architectural Design Blueprint`} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.8s ease' }}
                    onError={(e) => { e.target.src = '/home/fallback.png'; }}
                    className="related-img"
                  />
                  {p.is_best_seller && (
                    <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', background: '#8c6239', color: '#fff', fontSize: '0.5rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.2' + 'rem 0.5rem', textTransform: 'uppercase' }}>
                      BEST SELLER
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', fontWeight: '400', color: 'var(--text-dark)', margin: 0 }}>{p.name}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Price upon Inquiry
                  </span>
                  <p style={{ fontSize: '0.55rem', letterSpacing: '0.12em', color: '#555', fontWeight: '700', textTransform: 'uppercase', margin: 0 }}>
                    {p.material ? `${p.material} • ` : ''}{p.specs || p.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .related-card:hover .related-img {
          transform: scale(1.05);
        }
        .product-detail-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem 2rem 4rem;
          color: var(--text-dark);
          position: relative;
        }

        .product-detail-page.loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .product-detail-page.missing-product {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .error-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          border: 1px dashed rgba(0,0,0,0.1);
          padding: 4rem;
          max-width: 500px;
          text-align: center;
        }

        .error-box i {
          font-size: 3rem;
          color: var(--accent-color);
        }

        .detail-breadcrumb {
          margin-bottom: 3rem;
        }

        .detail-breadcrumb a {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--accent-color);
          transition: color 0.3s;
        }

        .detail-breadcrumb a:hover {
          color: var(--text-dark);
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 6rem;
        }

        .detail-image-panel {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          border: 1px solid rgba(0, 0, 0, 0.08);
          background: #fafaf9;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }

        .image-frame img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .frame-corner {
          position: absolute;
          width: 8px;
          height: 8px;
          border-color: #8c6239;
          border-style: solid;
          border-width: 0;
        }

        .frame-corner.top-left {
          top: -1px;
          left: -1px;
          border-top-width: 1px;
          border-left-width: 1px;
        }

        .frame-corner.top-right {
          top: -1px;
          right: -1px;
          border-top-width: 1px;
          border-right-width: 1px;
        }

        .frame-corner.bottom-left {
          bottom: -1px;
          left: -1px;
          border-bottom-width: 1px;
          border-left-width: 1px;
        }

        .frame-corner.bottom-right {
          bottom: -1px;
          right: -1px;
          border-bottom-width: 1px;
          border-right-width: 1px;
        }

        .technical-blueprint-specs {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
          padding-top: 1rem;
        }

        .spec-label {
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: #999;
          font-weight: 700;
        }

        .detail-info-panel {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .detail-header-block {
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
          padding-bottom: 2rem;
        }

        .category-overline {
          font-size: 0.6rem;
          letter-spacing: 0.25em;
          color: var(--accent-color);
          font-weight: 700;
          display: block;
          margin-bottom: 0.8rem;
        }

        .detail-title {
          font-size: 3rem;
          font-family: var(--font-serif);
          font-weight: 400;
          line-height: 1.1;
          margin-bottom: 1rem;
        }

        .detail-price {
          font-size: 1.8rem;
          font-family: var(--font-serif);
          color: var(--accent-color);
        }

        .detail-description-block h3,
        .detail-specs-block h3 {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #999;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        .narrative-text {
          font-size: 0.95rem;
          line-height: 1.8;
          color: #444;
        }

        .specs-text {
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          color: var(--text-dark);
          font-weight: 600;
          text-transform: uppercase;
        }

        .admin-detail-preview {
          border: 1px dashed rgba(140, 98, 57, 0.3);
          background: rgba(140, 98, 57, 0.02);
          color: var(--accent-color);
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        .admin-detail-preview i {
          font-size: 1.5rem;
        }

        .detail-actions-block {
          display: flex;
          gap: 1.5rem;
        }

        .btn-add-basket {
          flex: 1;
          background: var(--accent-color);
          color: white;
          border: 1px solid var(--accent-color);
          padding: 1.2rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
        }

        .btn-add-basket:hover:not(:disabled) {
          background: var(--accent-hover);
          border-color: var(--accent-hover);
        }

        .btn-add-wishlist {
          width: 180px;
          background: transparent;
          color: var(--text-dark);
          border: 1px solid rgba(0, 0, 0, 0.15);
          padding: 1.2rem;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn-add-wishlist:hover:not(:disabled) {
          border-color: var(--accent-color);
          color: var(--accent-color);
        }

        .btn-add-basket:disabled,
        .btn-add-wishlist:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .guarantee-box {
          border: 1px solid rgba(0, 0, 0, 0.05);
          padding: 2rem;
          background: #fafaf9;
        }

        .guarantee-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.65rem;
          letter-spacing: 0.25em;
          font-weight: 700;
          color: var(--accent-color);
          margin-bottom: 0.8rem;
        }

        .guarantee-header i {
          font-size: 1.2rem;
        }

        .guarantee-box p {
          font-size: 0.75rem;
          line-height: 1.6;
          color: #777;
        }

        .reviews-layout {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 4rem;
        }

        .review-brutalist-card::after {
          content: '';
          position: absolute;
          top: 4px;
          left: 4px;
          right: -4px;
          bottom: -4px;
          background: rgba(0,0,0,0.03);
          border: 1px solid rgba(0,0,0,0.05);
          z-index: -1;
        }

        @media (max-width: 900px) {
          .detail-grid {
            grid-template-columns: 1fr;
            gap: 4rem;
          }
          .reviews-layout {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
        }
      `}</style>

      {/* INTERACTIVE RING SIZER & CARD CALIBRATION MODAL */}
      <RingSizerModal
        isOpen={showRingSizer}
        onClose={() => setShowRingSizer(false)}
        initialSize={selectedRingSize || '14'}
        onSelectSize={(sizeCode) => {
          setSelectedRingSize(sizeCode);
        }}
      />

    </div>
  );
};

export default ProductDetail;
