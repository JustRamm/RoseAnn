import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase, getStorageMediaUrl } from '../supabaseClient';
import { ArticleSkeleton } from '../components/skeletons';
import Footer from '../components/Footer';

const isVideoUrl = (url) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0];
  return /\.(mp4|webm|ogg|mov|avi|m4v)$/i.test(cleanUrl);
};

// Robust, responsive markdown parser for luxury editorial typography
const renderFormattedContent = (rawText) => {
  if (!rawText) return null;

  // 1. Normalize line endings (CRLF \r\n to \n)
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 2. Helper to parse inline markdown: **bold**, *italic*, `code`
  const parseInline = (text) => {
    if (!text) return null;
    const parts = [];
    const boldRegex = /\*\*(.*?)\*\*/g;
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(
        <strong key={`bold-${match.index}`} style={{ fontWeight: '600', color: '#111' }}>
          {match[1]}
        </strong>
      );
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }
    return parts.length > 0 ? parts : text;
  };

  // 3. Break into blocks by double newlines (\n\s*\n)
  const blocks = normalized.split(/\n\s*\n/);

  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    // Horizontal Rule
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      return <hr key={`hr-${idx}`} className="article-content-hr" />;
    }

    // Heading 2 (### in markdown)
    if (trimmed.startsWith('### ')) {
      return (
        <h2 key={`h2-${idx}`} className="article-content-h2">
          {parseInline(trimmed.replace('### ', ''))}
        </h2>
      );
    }

    // Heading 3 (#### in markdown)
    if (trimmed.startsWith('#### ')) {
      return (
        <h3 key={`h3-${idx}`} className="article-content-h3">
          {parseInline(trimmed.replace('#### ', ''))}
        </h3>
      );
    }

    // Blockquote (> in markdown)
    if (trimmed.startsWith('> ')) {
      const cleanQuote = trimmed.replace(/^>\s*/gm, '');
      return (
        <blockquote key={`quote-${idx}`} className="article-content-quote">
          {parseInline(cleanQuote)}
        </blockquote>
      );
    }

    // Multi-line content within a block (lists, bullet points)
    const lines = trimmed.split('\n');

    // Numbered List
    if (lines.length > 1 && lines.every(l => /^\s*\d+\.\s/.test(l))) {
      return (
        <ol key={`ol-${idx}`} className="article-content-ol">
          {lines.map((l, lIdx) => (
            <li key={`ol-item-${lIdx}`} className="article-content-li">
              {parseInline(l.replace(/^\s*\d+\.\s*/, ''))}
            </li>
          ))}
        </ol>
      );
    }

    // Bullet List
    if (lines.length > 1 && lines.every(l => /^\s*[*•-]\s/.test(l))) {
      return (
        <ul key={`ul-${idx}`} className="article-content-ul">
          {lines.map((l, lIdx) => (
            <li key={`ul-item-${lIdx}`} className="article-content-li">
              {parseInline(l.replace(/^\s*[*•-]\s*/, ''))}
            </li>
          ))}
        </ul>
      );
    }

    // Mixed list items (numbers + bullets)
    if (lines.length > 1 && lines.some(l => /^\s*(\d+\.|[*•-])\s/.test(l))) {
      return (
        <div key={`mixed-${idx}`} style={{ marginBottom: '1.4rem' }}>
          {lines.map((line, lineIdx) => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return null;
            if (/^\d+\.\s/.test(trimmedLine)) {
              return (
                <div key={`m-line-${lineIdx}`} style={{ marginBottom: '0.6rem', fontSize: '0.96rem', lineHeight: '1.65', paddingLeft: '0.4rem' }}>
                  {parseInline(trimmedLine)}
                </div>
              );
            }
            if (/^[*•-]\s/.test(trimmedLine)) {
              return (
                <div key={`m-line-${lineIdx}`} style={{ marginBottom: '0.45rem', fontSize: '0.94rem', lineHeight: '1.6', paddingLeft: '1.4rem', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '0.4rem', color: '#8c6239' }}>•</span>
                  {parseInline(trimmedLine.replace(/^[*•-]\s*/, ''))}
                </div>
              );
            }
            return (
              <p key={`m-line-${lineIdx}`} className="article-content-p" style={{ margin: '0 0 0.8rem' }}>
                {parseInline(trimmedLine)}
              </p>
            );
          })}
        </div>
      );
    }

    // Standard Paragraph
    return (
      <p key={`p-${idx}`} className="article-content-p">
        {parseInline(trimmed)}
      </p>
    );
  });
};

const ArticleDetail = ({ profile }) => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [copiedToast, setCopiedToast] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const videoRef = useRef(null);

  // Track reading scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setReadingProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch article strictly from Supabase backend
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('slug', slug)
          .single();

        if (error || !data) {
          setArticle(null);
        } else {
          setArticle(data);

          // Fetch embedded featured products if defined
          if (Array.isArray(data.featured_product_ids) && data.featured_product_ids.length > 0) {
            const { data: pData } = await supabase
              .from('products')
              .select('*')
              .in('id', data.featured_product_ids);
            if (pData) setFeaturedProducts(pData);
          } else {
            // Default: pull 2 available products for the side vitrine
            const { data: pDefault } = await supabase
              .from('products')
              .select('*')
              .eq('stock_status', 'available')
              .limit(2);
            if (pDefault) setFeaturedProducts(pDefault);
          }
        }
      } catch (err) {
        console.error('Error fetching article by slug from Supabase:', err);
        setArticle(null);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  // SEO: Update Title, Meta Description, Open Graph & JSON-LD Article Schema
  useEffect(() => {
    if (!article) return;

    document.title = `${article.title} | The Atelier Journal | Roseann`;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", article.excerpt || article.title);
    }

    // Dynamic OpenGraph Image & Title
    let ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) {
      const coverUrl = getStorageMediaUrl(article.cover_image || (article.media && article.media[0]?.url)) || '';
      const absUrl = coverUrl.startsWith('http') ? coverUrl : `https://roseann-atelier.com${coverUrl.startsWith('/') ? '' : '/'}${coverUrl}`;
      ogImage.setAttribute('content', absUrl);
    }

    // Inject JSON-LD Article Schema
    let articleScript = document.getElementById('journal-article-schema-jsonld');
    if (!articleScript) {
      articleScript = document.createElement('script');
      articleScript.id = 'journal-article-schema-jsonld';
      articleScript.type = 'application/ld+json';
      document.head.appendChild(articleScript);
    }

    const coverUrl = getStorageMediaUrl(article.cover_image || (article.media && article.media[0]?.url)) || '';
    const absCover = coverUrl.startsWith('http') ? coverUrl : `https://roseann-atelier.com${coverUrl.startsWith('/') ? '' : '/'}${coverUrl}`;

    const schemaObj = {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": window.location.href,
      "headline": article.title,
      "description": article.excerpt,
      "image": [absCover],
      "datePublished": article.published_at || new Date().toISOString(),
      "dateModified": article.updated_at || article.published_at || new Date().toISOString(),
      "author": {
        "@type": "Person",
        "name": article.author_name || "Irine Rose",
        "jobTitle": article.author_role || "Founder & Creative Director",
        "url": "https://roseann-atelier.com/#founder"
      },
      "publisher": {
        "@type": "JewelryStore",
        "name": "Roseann Atelier",
        "url": "https://roseann-atelier.com/",
        "logo": "https://roseann-atelier.com/brand/roseann_pwa_icon.png"
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": window.location.href
      }
    };
    articleScript.textContent = JSON.stringify(schemaObj);

    return () => {
      const existing = document.getElementById('journal-article-schema-jsonld');
      if (existing) existing.remove();
    };
  }, [article]);

  // Social Sharing Handlers
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${article.title} • Roseann Atelier`,
          text: article.excerpt || `Read '${article.title}' by Irine Rose on The Atelier Journal.`,
          url: window.location.href
        });
      } catch (err) {
        // User cancelled or unsupported
      }
    } else {
      copyArticleLink();
    }
  };

  const copyArticleLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 3500);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`*${article.title}*\n\nRead this architectural jewellery dispatch on The Atelier Journal:\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handlePinterestShare = () => {
    const coverUrl = getStorageMediaUrl(article.cover_image || (article.media && article.media[0]?.url)) || '';
    const pinUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(coverUrl)}&description=${encodeURIComponent(article.title)}`;
    window.open(pinUrl, '_blank');
  };

  // Carousel Helpers
  const mediaItems = Array.isArray(article?.media) && article.media.length > 0 
    ? article.media.map(m => ({ ...m, url: getStorageMediaUrl(m.url) }))
    : (article?.cover_image ? [{ url: getStorageMediaUrl(article.cover_image), type: 'image', caption: article?.title }] : []);

  const nextSlide = () => {
    setActiveMediaIndex((prev) => (prev + 1) % mediaItems.length);
    setIsVideoPlaying(false);
  };

  const prevSlide = () => {
    setActiveMediaIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
    setIsVideoPlaying(false);
  };

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsVideoPlaying(true);
      } else {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  if (loading) {
    return (
      <div style={{ background: '#faf9f6', minHeight: '100vh', width: '100%' }}>
        <ArticleSkeleton />
      </div>
    );
  }

  if (!article) {
    return (
      <div style={{ background: '#faf9f6', minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', width: '100%', boxSizing: 'border-box' }}>
        <i className="ph ph-warning-circle" style={{ fontSize: '3rem', color: '#8c6239', marginBottom: '1rem' }}></i>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', margin: '0 0 1rem' }}>Dispatch Not Found</h2>
        <p style={{ color: '#666', marginBottom: '2rem', textAlign: 'center', maxWidth: '500px' }}>
          This article has not yet been published to the database or the permalink is invalid.
        </p>
        <button 
          onClick={() => navigate('/journal')}
          style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.8rem 1.8rem', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer', borderRadius: '2px' }}
        >
          RETURN TO JOURNAL
        </button>
      </div>
    );
  }

  const currentMedia = mediaItems[activeMediaIndex];
  const isCurrentMediaVideo = currentMedia.type === 'video' || isVideoUrl(currentMedia.url);

  return (
    <div className="article-page-container" style={{ background: '#faf9f6', color: '#1a1a1a', minHeight: '100vh', width: '100%', position: 'relative' }}>
      
      {/* Sticky Gold Reading Progress Bar */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: `${readingProgress}%`,
          height: '3px',
          background: 'linear-gradient(90deg, #8c6239, #d4af37)',
          zIndex: 9999,
          transition: 'width 0.1s ease-out'
        }}
      />

      {/* Floating Copy Toast Notification */}
      {copiedToast && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: '#1a1a1a',
          color: '#fff',
          padding: '0.9rem 1.5rem',
          borderRadius: '4px',
          fontSize: '0.8rem',
          fontWeight: '600',
          letterSpacing: '0.05em',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          zIndex: 10000,
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          border: '1px solid #8c6239'
        }}>
          <i className="ph ph-check-circle" style={{ color: '#d4af37', fontSize: '1.2rem' }}></i>
          <span>Link copied! Ready to share into your Instagram Story link sticker.</span>
        </div>
      )}

      {/* Responsive Editorial Container */}
      <div className="article-detail-page">
        
        {/* Breadcrumb / Back Link */}
        <div style={{ marginBottom: '1.5rem' }}>
          <Link 
            to="/journal" 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none' }}
          >
            <i className="ph ph-arrow-left"></i> THE ATELIER JOURNAL
          </Link>
        </div>

        {/* Editorial Header */}
        <header className="article-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#8c6239', marginBottom: '0.75rem' }}>
            <span>{article.category}</span>
            <span>•</span>
            <span style={{ color: '#777' }}>{article.read_time || '5 Min Read'}</span>
          </div>

          <h1 className="article-title-main">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="article-excerpt-main">
              "{article.excerpt}"
            </p>
          )}

          <div className="article-meta-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <i className="ph ph-user-circle" style={{ fontSize: '1.15rem', color: '#8c6239' }}></i>
              <span style={{ fontWeight: '700', color: '#1a1a1a' }}>{article.author_name || 'Irine Rose'}</span>
              <span style={{ color: '#888' }}>— {article.author_role || 'Founder & Creative Director'}</span>
            </div>
            <div>
              Published {new Date(article.published_at || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Responsive Multi-Media Carousel */}
        <section style={{ width: '100%', marginBottom: '2.5rem' }}>
          <div className="article-carousel-frame">
            
            {isCurrentMediaVideo ? (
              <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <video
                  ref={videoRef}
                  src={currentMedia.url}
                  loop
                  muted={isVideoMuted}
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <div style={{ position: 'absolute', bottom: '1.2rem', left: '1.2rem', display: 'flex', gap: '0.6rem', zIndex: 10 }}>
                  <button
                    onClick={toggleVideoPlayback}
                    style={{ background: 'rgba(26,26,26,0.85)', color: '#fff', border: 'none', padding: '0.5rem 0.9rem', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', fontWeight: '700' }}
                  >
                    <i className={`ph ${isVideoPlaying ? 'ph-pause' : 'ph-play'}`}></i>
                    {isVideoPlaying ? 'PAUSE' : 'PLAY'}
                  </button>
                  <button
                    onClick={() => setIsVideoMuted(!isVideoMuted)}
                    style={{ background: 'rgba(26,26,26,0.85)', color: '#fff', border: 'none', padding: '0.5rem 0.9rem', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}
                  >
                    <i className={`ph ${isVideoMuted ? 'ph-speaker-slash' : 'ph-speaker-high'}`}></i>
                    {isVideoMuted ? 'UNMUTE' : 'MUTED'}
                  </button>
                </div>
              </div>
            ) : (
              <img 
                src={currentMedia.url} 
                alt={currentMedia.caption || article.title}
                onError={(e) => {
                  const currentSrc = e.currentTarget.src || '';
                  const fileName = currentSrc.split('/').pop()?.split('?')[0];
                  if (fileName && !currentSrc.includes('/article/') && !e.currentTarget.dataset.retried) {
                    e.currentTarget.dataset.retried = 'true';
                    e.currentTarget.src = `/article/${fileName}`;
                    return;
                  }
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/brand/roseann_pwa_icon.png';
                }}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}

            {/* Carousel Navigation */}
            {mediaItems.length > 1 && (
              <>
                <button 
                  onClick={prevSlide}
                  className="carousel-nav-btn prev-btn"
                  title="Previous Media"
                >
                  <i className="ph ph-caret-left"></i>
                </button>
                <button 
                  onClick={nextSlide}
                  className="carousel-nav-btn next-btn"
                  title="Next Media"
                >
                  <i className="ph ph-caret-right"></i>
                </button>

                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(26,26,26,0.8)', color: '#fff', fontSize: '0.7rem', fontWeight: '700', padding: '0.35rem 0.7rem', borderRadius: '20px', letterSpacing: '0.1em' }}>
                  {activeMediaIndex + 1} / {mediaItems.length}
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.8rem', flexWrap: 'wrap', gap: '0.6rem' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>
              {currentMedia.caption || article.title}
            </p>
            {mediaItems.length > 1 && (
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {mediaItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setActiveMediaIndex(idx); setIsVideoPlaying(false); }}
                    style={{
                      width: idx === activeMediaIndex ? '24px' : '8px',
                      height: '8px',
                      borderRadius: '4px',
                      background: idx === activeMediaIndex ? '#8c6239' : '#d8d4c8',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.25s'
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Responsive Dual-Column Layout (Desktop: 2 Columns, Tablet & Mobile: 1 Column Stack) */}
        <div className="article-detail-grid">
          
          {/* Main Reading Column */}
          <main style={{ minWidth: 0, width: '100%' }}>
            
            {/* Share Action Bar */}
            <div className="article-share-bar">
              <span style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '0.12em', color: '#8c6239', textTransform: 'uppercase' }}>
                Share this Dispatch
              </span>
              <div className="article-share-btns">
                <button
                  onClick={handleNativeShare}
                  style={{ background: '#8c6239', color: '#fff', border: 'none', padding: '0.5rem 0.85rem', fontSize: '0.68rem', fontWeight: '700', letterSpacing: '0.06em', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  title="Share to Instagram Stories / Device"
                >
                  <i className="ph ph-instagram-logo" style={{ fontSize: '1rem' }}></i>
                  <span>INSTAGRAM & SHARE</span>
                </button>

                <button
                  onClick={handleWhatsAppShare}
                  style={{ background: '#25D366', color: '#fff', border: 'none', padding: '0.5rem 0.85rem', fontSize: '0.68rem', fontWeight: '700', letterSpacing: '0.06em', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <i className="ph ph-whatsapp-logo" style={{ fontSize: '1rem' }}></i>
                  <span>WHATSAPP</span>
                </button>

                <button
                  onClick={handlePinterestShare}
                  style={{ background: '#E60023', color: '#fff', border: 'none', padding: '0.5rem 0.85rem', fontSize: '0.68rem', fontWeight: '700', letterSpacing: '0.06em', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <i className="ph ph-pinterest-logo" style={{ fontSize: '1rem' }}></i>
                  <span>PIN</span>
                </button>

                <button
                  onClick={copyArticleLink}
                  style={{ background: '#fff', color: '#1a1a1a', border: '1px solid #1a1a1a', padding: '0.5rem 0.85rem', fontSize: '0.68rem', fontWeight: '700', letterSpacing: '0.06em', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  title="Copy direct permalink"
                >
                  <i className="ph ph-link-simple" style={{ fontSize: '1rem' }}></i>
                  <span>COPY LINK</span>
                </button>
              </div>
            </div>

            {/* Rich Article Text Body (Beautiful, luxury typography) */}
            <div className="article-rich-content">
              {renderFormattedContent(article.content)}
            </div>

          </main>

          {/* Side Rail (Sticky on desktop, stacks below on tablet/mobile) */}
          <aside className="article-sidebar-rail">
            <div className="article-sidebar-inner">
              
              {/* Author & Atelier Credential Card */}
              <div style={{ background: '#fff', border: '1px solid #eae7df', padding: '1.5rem', borderRadius: '3px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '0.8rem' }}>
                  <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', fontFamily: 'var(--font-serif)', fontWeight: '700', flexShrink: 0 }}>
                    IR
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: '#1a1a1a' }}>
                      {article.author_name || 'Irine Rose'}
                    </h4>
                    <span style={{ fontSize: '0.68rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Founder & Creative Director
                    </span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.78rem', color: '#666', lineHeight: '1.6' }}>
                  Designing wearable architecture rooted in gothic geometry, familial encouragement, and fine solid goldsmithing.
                </p>
              </div>

              {/* Featured Jewelry Vitrines (Linked Creations) */}
              {featuredProducts.length > 0 && (
                <div style={{ background: '#fff', border: '1px solid rgba(140, 98, 57, 0.25)', padding: '1.5rem', borderRadius: '3px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #f4f2ec', paddingBottom: '0.6rem' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.12em', color: '#8c6239', textTransform: 'uppercase' }}>
                      FEATURED BLUEPRINTS
                    </span>
                    <Link to="/collections" style={{ fontSize: '0.68rem', fontWeight: '700', color: '#8c6239', textDecoration: 'none' }}>
                      SHOP ALL →
                    </Link>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {featuredProducts.map((p) => (
                      <div 
                        key={p.id}
                        onClick={() => navigate(`/product/${p.id}`)}
                        style={{ display: 'flex', gap: '0.9rem', background: '#faf9f6', padding: '0.75rem', borderRadius: '2px', cursor: 'pointer', border: '1px solid #eae7df', transition: 'border-color 0.2s' }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#8c6239'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = '#eae7df'}
                      >
                        <img src={p.image || '/home/fallback.png'} alt={p.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '2px', flexShrink: 0 }} />
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <h5 style={{ fontFamily: 'var(--font-serif)', fontSize: '0.9rem', margin: '0 0 0.2rem', color: '#1a1a1a' }}>{p.name}</h5>
                          <span style={{ fontSize: '0.72rem', color: '#8c6239', fontWeight: '700' }}>Price upon Inquiry</span>
                          <span style={{ fontSize: '0.65rem', color: '#777', marginTop: '0.2rem' }}>18K Solid Gold</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Atelier WhatsApp Concierge Box */}
              <div style={{ background: '#111', color: '#fff', padding: '1.5rem', borderRadius: '3px', textAlign: 'center', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
                <i className="ph ph-chat-circle-dots" style={{ fontSize: '1.8rem', color: '#c59d5f', marginBottom: '0.5rem', display: 'inline-block' }}></i>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', margin: '0 0 0.35rem', color: '#fff' }}>
                  Consult Irine Rose
                </h4>
                <p style={{ fontSize: '0.74rem', color: '#aaa', margin: '0 0 1.1rem', lineHeight: '1.5' }}>
                  Have an enquiry about this dispatch or seeking custom ring sizing? Connect directly on WhatsApp.
                </p>
                <button
                  onClick={() => {
                    const msg = encodeURIComponent(`Hello Irine, I am reading "${article.title}" on The Atelier Journal and would like to consult with you.`);
                    window.open(`https://api.whatsapp.com/send?phone=919876543210&text=${msg}`, '_blank');
                  }}
                  style={{
                    width: '100%',
                    background: '#25D366',
                    color: '#fff',
                    border: 'none',
                    padding: '0.65rem 1rem',
                    fontSize: '0.68rem',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                    borderRadius: '2px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <i className="ph ph-whatsapp-logo" style={{ fontSize: '1rem' }}></i>
                  <span>MESSAGE ATELIER</span>
                </button>
              </div>

            </div>
          </aside>

        </div>

      </div>

      <Footer />

      {/* Scoped Responsive Stylesheet */}
      <style>{`
        .article-detail-page {
          width: 100%;
          max-width: 100%;
          padding: 2.2rem 3rem 5rem;
          box-sizing: border-box;
        }

        .article-header {
          margin-bottom: 2rem;
          border-bottom: 1px solid #eae7df;
          padding-bottom: 1.5rem;
          width: 100%;
        }

        .article-title-main {
          font-family: var(--font-serif, "Playfair Display", serif);
          font-size: clamp(1.5rem, 3vw, 2.3rem);
          font-weight: 400;
          line-height: 1.25;
          margin: 0 0 1rem;
          color: #1a1a1a;
          word-break: break-word;
        }

        .article-excerpt-main {
          font-size: clamp(0.92rem, 1.2vw, 1.05rem);
          color: #555;
          line-height: 1.6;
          margin: 0 0 1.2rem;
          font-style: italic;
          font-weight: 300;
        }

        .article-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-top: 0.9rem;
          border-top: 1px solid #f4f2ec;
          font-size: 0.78rem;
          color: #777;
        }

        .article-carousel-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          max-height: 480px;
          min-height: 200px;
          background: #000;
          border-radius: 4px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.06);
        }

        .carousel-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(26,26,26,0.7);
          color: #fff;
          border: none;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(4px);
          z-index: 15;
          font-size: 1.4rem;
          transition: background 0.2s;
        }
        .carousel-nav-btn:hover {
          background: rgba(140, 98, 57, 0.9);
        }
        .carousel-nav-btn.prev-btn { left: 1rem; }
        .carousel-nav-btn.next-btn { right: 1rem; }

        .article-detail-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) clamp(300px, 24vw, 360px);
          gap: clamp(2rem, 3.5vw, 4rem);
          width: 100%;
          box-sizing: border-box;
          align-items: stretch;
        }

        .article-sidebar-rail {
          width: 100%;
          height: 100%;
          position: relative;
        }

        .article-sidebar-inner {
          position: sticky;
          top: 5.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.4rem;
        }

        .article-share-bar {
          background: #fff;
          border: 1px solid #eae7df;
          padding: 0.85rem 1.2rem;
          border-radius: 3px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .article-share-btns {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
        }

        .article-rich-content {
          font-family: var(--font-sans, "Inter", sans-serif);
          color: #2b2b2b;
          width: 100%;
        }

        .article-content-p {
          font-size: 0.98rem;
          line-height: 1.75;
          color: #2d2d2d;
          margin: 0 0 1.4rem;
          font-weight: 400;
          word-break: break-word;
        }

        .article-content-h2 {
          font-family: var(--font-serif, "Playfair Display", serif);
          font-size: clamp(1.25rem, 2vw, 1.55rem);
          font-weight: 500;
          color: #1a1a1a;
          margin: 2.2rem 0 0.8rem;
          line-height: 1.3;
          border-bottom: 1px solid rgba(140, 98, 57, 0.15);
          padding-bottom: 0.4rem;
        }

        .article-content-h3 {
          font-family: var(--font-serif, "Playfair Display", serif);
          font-size: clamp(1.05rem, 1.5vw, 1.25rem);
          font-weight: 600;
          color: #8c6239;
          margin: 1.8rem 0 0.6rem;
          line-height: 1.35;
        }

        .article-content-quote {
          margin: 1.6rem 0;
          padding: 1.1rem 1.5rem;
          background: #faf8f5;
          border-left: 3px solid var(--burgundy, #4a1525);
          font-style: italic;
          font-size: 0.96rem;
          line-height: 1.7;
          color: #2a2a2a;
          border-radius: 0 3px 3px 0;
        }

        .article-content-hr {
          border: none;
          border-top: 1px solid #e5e2d8;
          margin: 2.2rem 0;
        }

        .article-content-ol, .article-content-ul {
          margin: 0 0 1.4rem 1.4rem;
          padding-left: 0.5rem;
          color: #2d2d2d;
        }

        .article-content-li {
          margin-bottom: 0.55rem;
          font-size: 0.95rem;
          line-height: 1.65;
        }

        /* Responsiveness: Tablets and Small Laptops */
        @media (max-width: 1024px) {
          .article-detail-page {
            padding: 2rem 2.5vw 4rem;
          }
          .article-detail-grid {
            display: flex !important;
            flex-direction: column !important;
            gap: 2.5rem !important;
          }
          .article-sidebar-rail {
            width: 100% !important;
          }
          .article-sidebar-inner {
            position: static !important;
            display: grid !important;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)) !important;
            gap: 1.5rem !important;
          }
        }

        /* Responsiveness: Mobile Devices */
        @media (max-width: 640px) {
          .article-detail-page {
            padding: 1.25rem 1rem 3rem !important;
          }
          .article-title-main {
            font-size: 1.5rem !important;
            line-height: 1.25 !important;
          }
          .article-carousel-frame {
            border-radius: 2px !important;
          }
          .carousel-nav-btn {
            width: 34px !important;
            height: 34px !important;
            font-size: 1.1rem !important;
          }
          .carousel-nav-btn.prev-btn { left: 0.5rem !important; }
          .carousel-nav-btn.next-btn { right: 0.5rem !important; }
          .article-share-bar {
            flex-direction: column !important;
            align-items: stretch !important;
            padding: 0.75rem !important;
            gap: 0.6rem !important;
          }
          .article-share-btns {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 0.4rem !important;
            width: 100% !important;
          }
          .article-share-btns button {
            justify-content: center !important;
            padding: 0.55rem 0.4rem !important;
            font-size: 0.65rem !important;
          }
          .article-sidebar-inner {
            grid-template-columns: 1fr !important;
          }
        }

        /* Responsiveness: Ultra-Compact Mobile (e.g. 330px width) */
        @media (max-width: 380px) {
          .article-detail-page {
            padding: 1rem 0.75rem 2.5rem !important;
          }
          .article-title-main {
            font-size: 1.35rem !important;
          }
          .article-share-btns {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ArticleDetail;
