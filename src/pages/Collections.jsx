import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import Footer from '../components/Footer';
import { ProductCardSkeleton } from '../components/skeletons';
import { playNotificationSound } from '../utils/audio';
import { addToLocalCart } from '../utils/cartStorage';

const isVideoUrl = (url) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0];
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(cleanUrl);
};

const Collections = ({ profile }) => {
  const navigate = useNavigate();
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [materialFilter, setMaterialFilter] = useState('ALL');
  const [priceFilter, setPriceFilter] = useState(150000);
  const [maxPriceLimit, setMaxPriceLimit] = useState(150000);
  const [sortBy, setSortBy] = useState('popularity');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [tempCategories, setTempCategories] = useState([]);
  const [tempMaterial, setTempMaterial] = useState('ALL');
  const [tempPrice, setTempPrice] = useState(150000);
  const [tempSort, setTempSort] = useState('popularity');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 10;

  // Track product clicks in localStorage for organic Popularity ranking
  const [productClicks, setProductClicks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ra_product_clicks') || '{}');
    } catch {
      return {};
    }
  });

  const handleProductClick = (productId) => {
    try {
      const stored = JSON.parse(localStorage.getItem('ra_product_clicks') || '{}');
      const updated = {
        ...stored,
        [productId]: (stored[productId] || 0) + 1
      };
      localStorage.setItem('ra_product_clicks', JSON.stringify(updated));
      setProductClicks(updated);
    } catch (e) {
      console.error('Error recording product click:', e);
    }
    navigate(`/product/${productId}`);
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .not('seller_id', 'is', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);

      // Compute dynamic max price from catalog
      if (data && data.length > 0) {
        const maxP = Math.max(...data.map(p => p.price || 0));
        setPriceFilter(maxP);
        setMaxPriceLimit(maxP);
        setTempPrice(maxP);
      }
    } catch (err) {
      console.error('Error fetching catalog products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset page to 1 whenever any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategories, materialFilter, priceFilter, sortBy]);

  // Prevent background scrolling when filter modal is open
  useEffect(() => {
    if (isFilterModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFilterModalOpen]);

  useEffect(() => {
    setTimeout(() => {
      fetchProducts();
    }, 0);
  }, []);

  useEffect(() => {
    document.title = "Architectural Collections | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Browse the Roseann architectural collections. Filter by rings, pendants, bracelets, and earrings structured on gothic drawing principles.");
    }
  }, []);

  // Compute available categories and per-category product counts dynamically
  const availableCategories = useMemo(() => {
    const predefined = ['RINGS', 'PENDANTS', 'EARRINGS', 'BRACELETS', 'NECKLACES', 'SOLITAIRES'];
    const fromProducts = products.map(p => (p.category || '').toUpperCase()).filter(Boolean);
    return Array.from(new Set([...predefined, ...fromProducts]));
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach(p => {
      if (p.stock_status !== 'sold') {
        const cat = (p.category || '').toUpperCase();
        if (cat) counts[cat] = (counts[cat] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  const activeFilterCount = selectedCategories.length + (materialFilter !== 'ALL' ? 1 : 0);

  // Popularity metric: local card clicks + database views + editorial best-seller weights
  const getProductPopularity = (p) => {
    const clicks = productClicks[p.id] || 0;
    const dbViews = p.views_count || p.clicks_count || 0;
    const editorialWeight = (p.is_best_seller ? 25 : 0) + (p.is_new_arrival ? 10 : 0);
    return (clicks * 8) + dbViews + editorialWeight;
  };

  // Filter and sort products dynamically
  const filteredProducts = products
    .filter(
      (p) => {
        const matchCat =
          selectedCategories.length === 0 ||
          selectedCategories.includes((p.category || '').toUpperCase());
        const matchMat =
          materialFilter === 'ALL' ||
          (p.material && p.material.toLowerCase() === materialFilter.toLowerCase());
        const matchPrice = p.price <= priceFilter;
        const notSold = p.stock_status !== 'sold';
        return matchCat && matchMat && matchPrice && notSold;
      }
    )
    .sort((a, b) => {
      if (sortBy === 'popularity') {
        const popA = getProductPopularity(a);
        const popB = getProductPopularity(b);
        if (popB !== popA) return popB - popA;
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'newest') {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === 'price_asc') {
        return a.price - b.price;
      } else if (sortBy === 'price_desc') {
        return b.price - a.price;
      }
      return 0;
    });

  const indexOfLastProduct = currentPage * cardsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - cardsPerPage;
  const paginatedProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / cardsPerPage);

  const handleAddToCart = (product) => {
    try {
      addToLocalCart(product, {
        quantity: 1,
        metal: product.material,
        size: product.size
      });
      playNotificationSound();
      alert(`Added "${product.name}" to your basket.`);
    } catch (err) {
      console.error('Error adding to cart:', err.message);
      alert('Could not update your basket. Please try again.');
    }
  };

  const handleAddToWishlist = async (product) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login to archive designs.');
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
        window.dispatchEvent(new Event('wishlist-updated'));
        playNotificationSound();
        alert(`Curated "${product.name}" into your personal archive.`);
      }
    } catch (err) {
      console.error('Error adding to wishlist:', err.message);
    }
  };

  return (
    <div className="collections-page animate-fade">
      {/* Refined Architectural Collections Toolbar */}
      <div className="collections-toolbar">
        {/* Left: Collections Header & Live Count */}
        <div className="collections-header-block">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.22em', color: '#8c6239', textTransform: 'uppercase' }}>
              ATELIER CATALOGUE
            </span>
          </div>
          <h1 style={{
            fontFamily: 'var(--font-serif, "Playfair Display", serif)',
            fontSize: 'clamp(1.4rem, 2.2vw, 2rem)',
            fontWeight: '400',
            letterSpacing: '0.03em',
            margin: '0.2rem 0 0.3rem',
            color: 'var(--text-dark, #1a1a1a)'
          }}>
            Architectural Collections
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.74rem',
            color: '#666',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontWeight: '500'
          }}>
            Showing <strong style={{ color: '#8c6239' }}>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'Design Blueprint' : 'Design Blueprints'}
            {selectedCategories.length > 0 && (
              <span style={{ color: '#444', textTransform: 'none' }}>
                {' '}• {selectedCategories.join(', ')}
              </span>
            )}
            {materialFilter !== 'ALL' && (
              <span style={{ color: '#444', textTransform: 'none' }}>
                {' '}• {materialFilter}
              </span>
            )}
            {sortBy === 'popularity' && (
              <span style={{ color: '#8c6239', textTransform: 'none', marginLeft: '0.4rem', fontWeight: '700' }}>
                ★ Ranked by Popularity
              </span>
            )}
          </p>
        </div>

        {/* Right: Properly Positioned Filter & Sort Button */}
        <div className="collections-actions-block">
          <button 
            onClick={() => {
              setTempCategories(selectedCategories);
              setTempMaterial(materialFilter);
              setTempPrice(priceFilter);
              setTempSort(sortBy);
              setIsFilterModalOpen(true);
            }}
            className="filter-toggle-modal-btn"
            aria-label="Filter and Sort Blueprints"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.72rem',
              fontWeight: '700',
              letterSpacing: '0.14em',
              color: activeFilterCount > 0 ? '#fff' : '#1a1a1a',
              background: activeFilterCount > 0 ? '#1a1a1a' : '#fff',
              border: `1px solid ${activeFilterCount > 0 ? '#1a1a1a' : 'rgba(140, 98, 57, 0.35)'}`,
              padding: '0.75rem 1.4rem',
              cursor: 'pointer',
              textTransform: 'uppercase',
              transition: 'all 0.25s ease',
              borderRadius: '2px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#8c6239';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(140, 98, 57, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = activeFilterCount > 0 ? '#1a1a1a' : 'rgba(140, 98, 57, 0.35)';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.03)';
            }}
          >
            <i className="ph ph-sliders" style={{ fontSize: '1.05rem', color: '#8c6239' }}></i>
            <span>FILTER &amp; SORT</span>
            {activeFilterCount > 0 && (
              <span style={{
                background: '#8c6239',
                color: '#fff',
                fontSize: '0.62rem',
                fontWeight: '800',
                padding: '0.15rem 0.5rem',
                borderRadius: '10px',
                lineHeight: '1.2'
              }}>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="active-filter-chips-container" style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          padding: '0 3rem',
          marginTop: '-1rem'
        }}>
          <span style={{ fontSize: '0.68rem', letterSpacing: '0.1em', color: '#888', textTransform: 'uppercase', fontWeight: '700' }}>
            Active Filters:
          </span>
          {selectedCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategories((prev) => prev.filter((c) => c !== cat))}
              style={{
                background: '#faf8f5',
                border: '1px solid #8c6239',
                color: '#1a1a1a',
                fontSize: '0.68rem',
                fontWeight: '600',
                letterSpacing: '0.06em',
                padding: '0.25rem 0.65rem',
                borderRadius: '2px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer'
              }}
              title={`Remove ${cat} filter`}
            >
              <span>{cat}</span>
              <i className="ph ph-x" style={{ fontSize: '0.75rem', color: '#8c6239' }}></i>
            </button>
          ))}
          {materialFilter !== 'ALL' && (
            <button
              onClick={() => setMaterialFilter('ALL')}
              style={{
                background: '#faf8f5',
                border: '1px solid #8c6239',
                color: '#1a1a1a',
                fontSize: '0.68rem',
                fontWeight: '600',
                letterSpacing: '0.06em',
                padding: '0.25rem 0.65rem',
                borderRadius: '2px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer'
              }}
              title={`Remove ${materialFilter} filter`}
            >
              <span>{materialFilter}</span>
              <i className="ph ph-x" style={{ fontSize: '0.75rem', color: '#8c6239' }}></i>
            </button>
          )}
          <button
            onClick={() => {
              setSelectedCategories([]);
              setMaterialFilter('ALL');
              setSortBy('popularity');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#8c6239',
              fontSize: '0.68rem',
              fontWeight: '700',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              textDecoration: 'underline',
              cursor: 'pointer',
              marginLeft: '0.4rem'
            }}
          >
            Clear All
          </button>
        </div>
      )}

      {/* FILTER & SORT MODAL POPUP */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isFilterModalOpen && (
            <motion.div 
              className="filter-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: 'rgba(0, 0, 0, 0.55)',
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                zIndex: 999999,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '1rem',
                boxSizing: 'border-box'
              }}
              onClick={() => setIsFilterModalOpen(false)}
            >
              <motion.div
                className="filter-modal-content"
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                style={{
                  width: '100%',
                  maxWidth: '480px',
                  maxHeight: 'min(90vh, 620px)',
                  background: '#ffffff',
                  borderRadius: '3px',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  boxSizing: 'border-box'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header - Fixed at Top */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1.2rem 1.6rem',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  flexShrink: 0
                }}>
                  <h3 style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.35rem',
                    fontWeight: '400',
                    margin: 0,
                    letterSpacing: '0.04em',
                    color: 'var(--text-dark)'
                  }}>
                    Filter &amp; Sort Blueprints
                  </h3>
                  <button 
                    onClick={() => setIsFilterModalOpen(false)}
                    style={{
                      fontSize: '1.25rem',
                      color: '#888',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      background: 'none',
                      border: 'none',
                      padding: '0.2rem',
                      transition: 'color 0.2s'
                    }}
                    aria-label="Close filters"
                  >
                    <i className="ph ph-x"></i>
                  </button>
                </div>

                {/* Form Body - Scrollable Area */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.3rem',
                  padding: '1.4rem 1.6rem',
                  overflowY: 'auto',
                  flex: 1
                }}>
                  {/* Category Selection (Checkboxes) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                        Categories {tempCategories.length > 0 && <span style={{ color: '#8c6239' }}>({tempCategories.length} Selected)</span>}
                      </label>
                      {tempCategories.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setTempCategories([])}
                          style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '0.62rem',
                            color: '#8c6239',
                            fontWeight: '700',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            cursor: 'pointer',
                            padding: 0
                          }}
                        >
                          Clear Selection
                        </button>
                      )}
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '0.55rem',
                      maxHeight: '190px',
                      overflowY: 'auto',
                      paddingRight: '0.2rem'
                    }}>
                      {availableCategories.map((cat) => {
                        const isChecked = tempCategories.includes(cat);
                        const count = categoryCounts[cat] || 0;
                        return (
                          <label
                            key={cat}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.6rem',
                              padding: '0.6rem 0.75rem',
                              background: isChecked ? 'rgba(140, 98, 57, 0.08)' : '#faf8f5',
                              border: `1px solid ${isChecked ? '#8c6239' : 'rgba(0,0,0,0.08)'}`,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              userSelect: 'none'
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                setTempCategories((prev) =>
                                  prev.includes(cat)
                                    ? prev.filter((c) => c !== cat)
                                    : [...prev, cat]
                                );
                              }}
                              style={{
                                accentColor: '#8c6239',
                                width: '15px',
                                height: '15px',
                                cursor: 'pointer'
                              }}
                            />
                            <span style={{
                              fontSize: '0.72rem',
                              fontWeight: isChecked ? '700' : '500',
                              letterSpacing: '0.06em',
                              color: isChecked ? '#1a1a1a' : '#555',
                              textTransform: 'uppercase'
                            }}>
                              {cat}
                            </span>
                            <span style={{ marginLeft: 'auto', fontSize: '0.62rem', color: '#999', fontWeight: '500' }}>
                              ({count})
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Predefined Material Selector */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                      Material Selection
                    </label>
                    <select 
                      value={tempMaterial} 
                      onChange={(e) => setTempMaterial(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.8rem 1rem',
                        fontSize: '0.8rem',
                        fontFamily: 'var(--font-sans)',
                        border: '1px solid rgba(0,0,0,0.15)',
                        background: '#fff',
                        outline: 'none',
                        fontWeight: '600',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="ALL">All Materials</option>
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                      <option value="Platinum">Platinum</option>
                      <option value="Rose Gold">Rose Gold</option>
                    </select>
                  </div>

                  {/* Atelier Inquiry Note */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.8rem', background: '#faf8f5', border: '1px solid #e8decb', borderRadius: '2px' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase' }}>
                      <i className="ph ph-whatsapp-logo" style={{ color: '#25D366', marginRight: '0.3rem', fontSize: '0.9rem', verticalAlign: 'middle' }}></i> Atelier Valuation
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#666', lineHeight: '1.4' }}>
                      All creations are quoted individually based on live bullion index &amp; bespoke choices.
                    </span>
                  </div>

                  {/* Sorting options with Arrows & Popularity */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <label style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.12em', color: '#999', textTransform: 'uppercase', textAlign: 'left' }}>
                      Sort Criteria
                    </label>
                    <select 
                      value={tempSort} 
                      onChange={(e) => setTempSort(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.8rem 1rem',
                        fontSize: '0.8rem',
                        fontFamily: 'var(--font-sans)',
                        border: '1px solid rgba(0,0,0,0.15)',
                        background: '#fff',
                        outline: 'none',
                        fontWeight: '600',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="popularity">Popularity / Highly Viewed ★</option>
                      <option value="newest">Newest Arrivals</option>
                      <option value="price_asc">Price: Low to High ↑</option>
                      <option value="price_desc">Price: High to Low ↓</option>
                    </select>
                  </div>

                </div>

                {/* Action Buttons - Pinned at Bottom */}
                <div style={{
                  display: 'flex',
                  gap: '0.8rem',
                  padding: '1.1rem 1.6rem',
                  borderTop: '1px solid rgba(0,0,0,0.06)',
                  background: '#ffffff',
                  flexShrink: 0
                }}>
                  <button 
                    onClick={() => {
                      setTempCategories([]);
                      setTempMaterial('ALL');
                      setTempPrice(maxPriceLimit);
                      setTempSort('popularity');
                    }}
                    style={{
                      flex: 1,
                      padding: '0.85rem',
                      border: '1px solid rgba(0,0,0,0.15)',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      background: '#fff',
                      color: '#1a1a1a'
                    }}
                    onMouseEnter={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.4)'}
                    onMouseLeave={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.15)'}
                  >
                    Reset
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedCategories(tempCategories);
                      setMaterialFilter(tempMaterial);
                      setPriceFilter(tempPrice);
                      setSortBy(tempSort);
                      setIsFilterModalOpen(false);
                    }}
                    style={{
                      flex: 2,
                      padding: '0.85rem',
                      background: 'var(--text-dark)',
                      color: '#fff',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      border: '1px solid var(--text-dark)'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'var(--accent-color)'}
                    onMouseLeave={(e) => e.target.style.background = 'var(--text-dark)'}
                  >
                    Apply Filters
                  </button>
                </div>

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {loading ? (
        <div className="product-grid animate-fade" style={{ marginTop: '1rem' }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="product-grid">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image-wrapper" onClick={() => handleProductClick(product.id)} style={{ cursor: 'pointer', position: 'relative' }}>
                  <img src={product.image || '/home/fallback.png'} alt={`${product.name} - Gothic Architectural Jewelry Design Blueprint`} onError={(e) => { e.target.src = '/home/fallback.png'; }} />
                  
                  {/* Promotional Badges (Top-Left) */}
                  <div style={{ position: 'absolute', top: '0.6rem', left: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', zIndex: 10 }}>
                    {product.is_best_seller && (
                      <div style={{ background: '#8c6239', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        BEST SELLER
                      </div>
                    )}
                    {product.is_new_arrival && (
                      <div style={{ background: '#1a1a1a', color: '#fff', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                        NEW ARRIVAL
                      </div>
                    )}
                    {((productClicks[product.id] || 0) >= 3 && !product.is_best_seller) && (
                      <div style={{ background: 'rgba(26,26,26,0.85)', color: '#d4af37', fontSize: '0.55rem', fontWeight: '700', letterSpacing: '0.08em', padding: '0.25rem 0.6rem', textTransform: 'uppercase', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', backdropFilter: 'blur(4px)' }}>
                        ★ HIGH DEMAND
                      </div>
                    )}
                  </div>

                </div>
                <div className="product-info">
                  <div className="product-header">
                    <h3 onClick={() => handleProductClick(product.id)} style={{ cursor: 'pointer' }}>{product.name}</h3>
                    <span className="price-label">Price upon Inquiry</span>
                  </div>
                  <p className="product-specs">
                    {product.material ? `${product.material} • ` : ''}{product.specs || product.description}
                  </p>

                  {profile?.role === 'admin' ? (
                    <div className="admin-pdt-preview-badge" style={{ fontSize: '0.7rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em', marginTop: '1rem', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '0.8rem', textAlign: 'center' }}>
                      ADMIN BLUEPRINT PREVIEW
                    </div>
                  ) : (
                    <div className="product-actions-btn-group">
                      <button className="add-cart-btn" onClick={() => handleAddToCart(product)}>
                        <i className="ph ph-shopping-bag"></i> ADD TO BASKET
                      </button>
                      <button className="add-wishlist-btn" onClick={() => handleAddToWishlist(product)}>
                        <i className="ph ph-heart"></i>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            ))
          ) : (
            <div className="no-products-dossier" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 2rem' }}>
              <i className="ph ph-compass-draw" style={{ fontSize: '2.5rem', color: '#8c6239', marginBottom: '1rem', display: 'inline-block' }}></i>
              <p style={{ fontSize: '1rem', color: '#666', margin: '0 0 1.5rem' }}>No available blueprints found matching the selected filter criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategories([]);
                  setMaterialFilter('ALL');
                  setSortBy('popularity');
                }}
                style={{
                  background: '#1a1a1a',
                  color: '#fff',
                  border: 'none',
                  padding: '0.75rem 1.6rem',
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  letterSpacing: '0.12em',
                  cursor: 'pointer',
                  borderRadius: '2px',
                  textTransform: 'uppercase'
                }}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination-container">
          <button 
            className="pagination-btn prev" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          >
            ← PREVIOUS
          </button>
          
          <div className="pagination-numbers">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                className={`pagination-number-btn ${currentPage === num ? 'active' : ''}`}
                onClick={() => setCurrentPage(num)}
              >
                {num}
              </button>
            ))}
          </div>

          <button 
            className="pagination-btn next" 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          >
            NEXT →
          </button>
        </div>
      )}



      <Footer />

      <style>{`
        .collections-page {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding-top: 0;
          padding-bottom: 1rem;
          width: 100%;
          box-sizing: border-box;
        }

        .collections-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 3rem 1.25rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.12);
          width: 100%;
          box-sizing: border-box;
          gap: 1.5rem;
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

        .product-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2.2rem 1.4rem;
          padding: 0 3rem;
          width: 100%;
          box-sizing: border-box;
        }

        .product-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .product-image-wrapper {
          aspect-ratio: 1 / 1;
          background-color: #f9f9f9;
          overflow: hidden;
          border: 1px solid rgba(0,0,0,0.02);
        }

        .product-image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s ease;
        }

        .product-card:hover .product-image-wrapper img {
          transform: scale(1.05);
        }

        .product-header {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          margin-bottom: 0.3rem;
        }

        .product-header h3 {
          font-size: 1.15rem;
          font-family: var(--font-serif);
          font-weight: 400;
        }

        .price-label {
          font-size: 0.8rem;
          color: var(--accent-color);
          font-weight: 600;
        }

        .product-specs {
          font-size: 0.55rem;
          letter-spacing: 0.12em;
          color: #555;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }

        .product-actions-btn-group {
          display: flex;
          gap: 0.8rem;
        }

        .add-cart-btn {
          flex: 1;
          background: #1a1a1a;
          color: #fff;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          transition: all 0.3s;
        }

        .add-cart-btn:hover {
          background: #333;
        }

        .add-wishlist-btn {
          width: 44px;
          border: 1px solid rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          color: #666;
          transition: all 0.3s;
        }

        .add-wishlist-btn:hover {
          border-color: #8c6239;
          color: #8c6239;
        }

        .no-products-dossier {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          padding: 6rem 0;
          border: 1px dashed rgba(0,0,0,0.1);
          color: #999;
          font-size: 0.9rem;
        }

        .no-products-dossier i {
          font-size: 3rem;
          color: #8c6239;
          opacity: 0.5;
        }



        .pagination-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          margin-top: 2rem;
          padding: 1.5rem 0;
          border-top: 1px solid rgba(0,0,0,0.05);
        }

        .pagination-btn {
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          color: #1a1a1a;
          background: transparent;
          border: 1px solid rgba(0,0,0,0.15);
          padding: 0.8rem 1.8rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .pagination-btn:hover:not(:disabled) {
          border-color: #8c6239;
          color: #8c6239;
          transform: translateY(-1px);
        }

        .pagination-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .pagination-numbers {
          display: flex;
          gap: 0.5rem;
        }

        .pagination-number-btn {
          font-size: 0.75rem;
          font-weight: 600;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          background: transparent;
          color: #777;
          cursor: pointer;
          transition: all 0.3s;
        }

        .pagination-number-btn:hover {
          color: #1a1a1a;
        }

        .pagination-number-btn.active {
          color: #fff;
          background: #8c6239;
          border-color: #8c6239;
        }

        @media (max-width: 1200px) {
          .product-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }

        @media (max-width: 1024px) {
          .product-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 768px) {
          .collections-toolbar {
            padding: 1.2rem 1.5rem 1rem !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 1rem !important;
          }
          .collections-actions-block {
            width: 100% !important;
          }
          .filter-toggle-modal-btn {
            width: 100% !important;
            justify-content: center !important;
          }
          .active-filter-chips-container {
            padding: 0 1.5rem !important;
          }
          .product-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            padding: 0 1.5rem !important;
            gap: 1.5rem 1rem !important;
          }
        }

        @media (max-width: 480px) {
          .product-grid {
            grid-template-columns: 1fr !important;
            padding: 0 1rem !important;
          }
          .collections-toolbar {
            padding: 1rem 1rem !important;
          }
          .active-filter-chips-container {
            padding: 0 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Collections;
