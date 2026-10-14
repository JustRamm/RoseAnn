import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, getStorageMediaUrl } from '../supabaseClient';
import { JournalSkeleton } from '../components/skeletons';
import Footer from '../components/Footer';

const Journal = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "The Atelier Journal • Fine Jewelry Architecture & Dispatches | Roseann";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        "content",
        "Explore The Atelier Journal by Roseann Haute Joaillerie. Architectural fine jewelry dispatches, goldsmith guides, and diamond metallurgy by founder Irine Rose."
      );
    }
  }, []);

  // Fetch articles exclusively from Supabase backend (No hardcoded frontend fallback)
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (error) {
          console.warn('Supabase articles table not found or empty:', error.message);
          setArticles([]);
        } else {
          // Guarantee strict ordering by latest upload timestamp
          const sorted = [...(data || [])].sort((a, b) => {
            const timeA = new Date(a.created_at || a.published_at || 0).getTime();
            const timeB = new Date(b.created_at || b.published_at || 0).getTime();
            return timeB - timeA;
          });
          setArticles(sorted);
        }
      } catch (err) {
        console.error('Error fetching articles from Supabase:', err);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  if (loading) {
    return (
      <div style={{ background: '#faf9f6', minHeight: '100vh', width: '100%' }}>
        <JournalSkeleton />
      </div>
    );
  }

  return (
    <div className="journal-page-wrapper" style={{ background: '#faf9f6', minHeight: '100vh', width: '100%', color: '#1a1a1a' }}>
      
      {/* Responsive Content Container */}
      <main className="journal-main-container">

        {articles.length === 0 ? (
          /* Empty State when Supabase table has not been populated yet */
          <div style={{ textAlign: 'center', padding: '6rem 1.5rem', background: '#fff', border: '1px solid #eae7df', borderRadius: '3px', width: '100%', boxSizing: 'border-box' }}>
            <i className="ph ph-newspaper" style={{ fontSize: '2.5rem', color: '#8c6239', marginBottom: '1rem', display: 'inline-block' }}></i>
            <h2 style={{ fontFamily: 'var(--font-serif, "Playfair Display", serif)', fontSize: '1.75rem', fontWeight: '400', margin: '0 0 0.6rem', color: '#1a1a1a' }}>
              The Atelier Journal Archives
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#777', maxWidth: '540px', margin: '0 auto 1.8rem', lineHeight: '1.65', fontWeight: '300' }}>
              The atelier dispatches and architectural guides are currently being transcribed from the workbench into the database. Check back shortly for published writings by Irine Rose.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button
                onClick={() => navigate('/collections')}
                style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.7rem 1.5rem', fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.12em', cursor: 'pointer', borderRadius: '2px' }}
              >
                EXPLORE COLLECTIONS
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Featured Lead Dispatch (Responsive Hero Card) */}
            {articles[0] && (
              <article
                onClick={() => navigate(`/journal/${articles[0].slug}`)}
                className="journal-lead-card"
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 15px 40px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = '#8c6239';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.04)';
                  e.currentTarget.style.borderColor = 'rgba(140, 98, 57, 0.22)';
                }}
              >
                <div className="journal-lead-img-box">
                  <img
                    src={getStorageMediaUrl(articles[0].cover_image || (articles[0].media && articles[0].media[0]?.url)) || '/brand/roseann_pwa_icon.png'}
                    alt={articles[0].title}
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
                  <span style={{ position: 'absolute', top: '1rem', left: '1rem', background: 'var(--burgundy, #4a1525)', color: '#fff', fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.14em', padding: '0.35rem 0.75rem', textTransform: 'uppercase', borderRadius: '2px', boxShadow: '0 4px 12px rgba(74,21,37,0.3)' }}>
                    LATEST DISPATCH
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0.2rem 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.7rem', color: '#8c6239', fontWeight: '800', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                    <span>{articles[0].category}</span>
                    <span>•</span>
                    <span style={{ color: '#777' }}>{articles[0].read_time || '6 Min Read'}</span>
                  </div>

                  <h2 className="journal-lead-title">
                    {articles[0].title}
                  </h2>

                  <p className="journal-lead-excerpt">
                    {articles[0].excerpt}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f0eee8', paddingTop: '1rem', marginTop: 'auto', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#888', fontStyle: 'italic' }}>
                      By {articles[0].author_name || 'Irine Rose'}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      READ FULL DISPATCH <i className="ph ph-arrow-right"></i>
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* Responsive Grid Utilizing All Screen Width */}
            <div className="journal-grid">
              {articles.slice(1).map((art) => {
                const cover = getStorageMediaUrl(art.cover_image || (art.media && art.media[0]?.url)) || '/brand/roseann_pwa_icon.png';
                return (
                  <article
                    key={art.id}
                    onClick={() => navigate(`/journal/${art.slug}`)}
                    className="journal-card"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 14px 30px rgba(0,0,0,0.08)';
                      e.currentTarget.style.borderColor = '#8c6239';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.03)';
                      e.currentTarget.style.borderColor = '#eae7df';
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', aspectRatio: '16/10', overflow: 'hidden' }}>
                      <img
                        src={cover}
                        alt={art.title}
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
                      {Array.isArray(art.media) && art.media.length > 1 && (
                        <span style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'rgba(26,26,26,0.85)', color: '#fff', fontSize: '0.62rem', fontWeight: '700', padding: '0.22rem 0.55rem', borderRadius: '2px', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <i className="ph ph-images-square"></i>
                          {art.media.length} MEDIA
                        </span>
                      )}
                    </div>

                    <div className="journal-card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', color: '#8c6239', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.65rem' }}>
                        <span>{art.category}</span>
                        <span style={{ color: '#999', fontWeight: '500' }}>{art.read_time || '5 Min'}</span>
                      </div>

                      <h3 className="journal-card-title">
                        {art.title}
                      </h3>

                      <p className="journal-card-excerpt">
                        {art.excerpt}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f4f2ec', paddingTop: '0.85rem', marginTop: 'auto', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.72rem', color: '#888', fontStyle: 'italic' }}>
                          By {art.author_name || 'Irine Rose'}
                        </span>
                        <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          EXPLORE <i className="ph ph-arrow-right"></i>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

      </main>

      <Footer />

      {/* Scoped Responsive Stylesheet for Journal Archive */}
      <style>{`
        .journal-main-container {
          width: 100%;
          max-width: 100%;
          padding: 2.2rem 3rem 5rem;
          box-sizing: border-box;
        }

        .journal-lead-card {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
          gap: clamp(2rem, 3.5vw, 4rem);
          background: #fff;
          border: 1px solid rgba(140, 98, 57, 0.22);
          padding: clamp(1.6rem, 2.5vw, 2.6rem);
          border-radius: 3px;
          cursor: pointer;
          margin-bottom: 2.5rem;
          box-shadow: 0 8px 30px rgba(0,0,0,0.04);
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .journal-lead-img-box {
          position: relative;
          overflow: hidden;
          border-radius: 2px;
          width: 100%;
          aspect-ratio: 16 / 9;
          min-height: 280px;
          max-height: 480px;
        }

        .journal-lead-title {
          font-family: var(--font-serif, "Playfair Display", serif);
          font-size: clamp(1.4rem, 2.5vw, 2.2rem);
          font-weight: 400;
          margin: 0 0 1rem;
          line-height: 1.25;
          color: #1a1a1a;
          word-break: break-word;
        }

        .journal-lead-excerpt {
          font-size: clamp(0.9rem, 1.2vw, 1.05rem);
          color: #666;
          line-height: 1.65;
          margin: 0 0 1.6rem;
          font-weight: 300;
        }

        .journal-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr));
          gap: 2rem 1.8rem;
          width: 100%;
          box-sizing: border-box;
        }

        .journal-card {
          background: #fff;
          border: 1px solid #eae7df;
          border-radius: 3px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .journal-card-body {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .journal-card-title {
          font-family: var(--font-serif, "Playfair Display", serif);
          font-size: 1.2rem;
          font-weight: 500;
          line-height: 1.35;
          margin: 0 0 0.75rem;
          color: #1a1a1a;
          word-break: break-word;
        }

        .journal-card-excerpt {
          font-size: 0.88rem;
          color: #666;
          line-height: 1.55;
          margin: 0 0 1.5rem;
          flex: 1;
          font-weight: 300;
        }

        /* Responsiveness: Tablets and Mobile Devices */
        @media (max-width: 860px) {
          .journal-main-container {
            padding: 1.75rem 2vw 3.5rem;
          }
          .journal-lead-card {
            display: flex !important;
            flex-direction: column !important;
            padding: 1.5rem !important;
            gap: 1.5rem !important;
            margin-bottom: 2rem !important;
          }
          .journal-lead-img-box {
            min-height: 220px !important;
          }
          .journal-grid {
            gap: 1.5rem !important;
          }
        }

        @media (max-width: 480px) {
          .journal-main-container {
            padding: 1.25rem 1rem 3rem !important;
          }
          .journal-lead-card {
            padding: 1.2rem !important;
          }
          .journal-lead-title {
            font-size: 1.35rem !important;
          }
          .journal-card-body {
            padding: 1.2rem !important;
          }
          .journal-card-title {
            font-size: 1.1rem !important;
          }
        }

        @media (max-width: 360px) {
          .journal-main-container {
            padding: 1rem 0.6rem 2.5rem !important;
          }
          .journal-lead-title {
            font-size: 1.25rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Journal;
