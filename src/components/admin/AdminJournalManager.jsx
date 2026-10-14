import { useState, useEffect } from 'react';
import { supabase, STORAGE_BUCKETS } from '../../supabaseClient';
import { initialArticles } from '../../data/initialArticles';

const AdminJournalManager = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null); // null = list, 'new' = creating, or object = editing
  const [catalogProducts, setCatalogProducts] = useState([]);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Wearable Architecture & Philosophy');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [readTime, setReadTime] = useState('5 Min Read');
  const [status, setStatus] = useState('published');
  const [mediaList, setMediaList] = useState([]); // array of { url, type: 'image' | 'video', caption }
  const [featuredProductIds, setFeaturedProductIds] = useState([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Fetch articles from Supabase
  const fetchArticles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        // Fallback to local dataset if database empty
        setArticles(initialArticles);
      } else {
        setArticles(data);
      }
    } catch (err) {
      console.warn('Using local initial articles:', err.message);
      setArticles(initialArticles);
    } finally {
      setLoading(false);
    }
  };

  // Fetch catalog products for product linker vitrine
  useEffect(() => {
    fetchArticles();
    supabase
      .from('products')
      .select('id, name, price, image, category')
      .limit(30)
      .then(({ data }) => {
        if (data) setCatalogProducts(data);
      });
  }, []);

  // Auto-generate slug from title
  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (!editingArticle || editingArticle === 'new') {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);
    }
  };

  // Open editor for new or existing article
  const openEditor = (articleObj = 'new') => {
    if (articleObj === 'new') {
      setTitle('');
      setSlug('');
      setCategory('Wearable Architecture & Philosophy');
      setExcerpt('');
      setContent('');
      setReadTime('5 Min Read');
      setStatus('published');
      setMediaList([]);
      setFeaturedProductIds([]);
      setEditingArticle('new');
    } else {
      setTitle(articleObj.title || '');
      setSlug(articleObj.slug || '');
      setCategory(articleObj.category || 'Wearable Architecture & Philosophy');
      setExcerpt(articleObj.excerpt || '');
      setContent(articleObj.content || '');
      setReadTime(articleObj.read_time || '5 Min Read');
      setStatus(articleObj.status || 'published');
      setMediaList(Array.isArray(articleObj.media) && articleObj.media.length > 0 
        ? articleObj.media 
        : (articleObj.cover_image ? [{ url: articleObj.cover_image, type: 'image', caption: 'Editorial Cover' }] : [])
      );
      setFeaturedProductIds(articleObj.featured_product_ids || []);
      setEditingArticle(articleObj);
    }
  };

  // Upload file (photo or video) directly to Supabase journal-media bucket
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploadingMedia(true);
    try {
      const newMediaItems = [];

      for (const file of files) {
        const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
        const ext = file.name.split('.').pop();
        const fileName = `dispatch_${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;

        // Attempt upload to journal-media or fallback to product-images bucket
        const bucket = STORAGE_BUCKETS.JOURNAL_MEDIA || 'product-images';
        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(fileName, file, { cacheControl: '3600', upsert: false });

        if (uploadError) {
          console.warn('Storage upload error, using local object preview:', uploadError.message);
          // If storage bucket isn't created yet in user's Supabase, create an object URL for testing
          const localUrl = URL.createObjectURL(file);
          newMediaItems.push({
            url: localUrl,
            type: isVideo ? 'video' : 'image',
            caption: file.name
          });
        } else {
          const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
          newMediaItems.push({
            url: publicUrl,
            type: isVideo ? 'video' : 'image',
            caption: file.name.replace(/\.[^/.]+$/, "")
          });
        }
      }

      setMediaList([...mediaList, ...newMediaItems]);
    } catch (err) {
      alert('Error uploading media: ' + err.message);
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  };

  const removeMedia = (index) => {
    setMediaList(mediaList.filter((_, i) => i !== index));
  };

  const moveMedia = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= mediaList.length) return;
    const updated = [...mediaList];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setMediaList(updated);
  };

  // Save or update article in Supabase
  const handleSaveArticle = async (e) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      alert('Please provide both an article title and a unique URL slug.');
      return;
    }

    setSaving(true);
    try {
      const coverImage = mediaList[0]?.url || (editingArticle !== 'new' && editingArticle?.cover_image) || null;

      const payload = {
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        category,
        excerpt: excerpt.trim(),
        content: content.trim(),
        read_time: readTime,
        status,
        media: mediaList,
        cover_image: coverImage,
        author_name: 'Irine Rose',
        author_role: 'Founder & Creative Director',
        featured_product_ids: featuredProductIds,
        updated_at: new Date().toISOString()
      };

      if (editingArticle === 'new') {
        payload.published_at = new Date().toISOString();
        const { data, error } = await supabase
          .from('articles')
          .insert([payload])
          .select();

        if (error) throw error;
        alert('New dispatch published to The Atelier Journal!');
      } else {
        const { error } = await supabase
          .from('articles')
          .update(payload)
          .eq('id', editingArticle.id);

        if (error) throw error;
        alert('Article blueprint updated successfully!');
      }

      setEditingArticle(null);
      fetchArticles();
    } catch (err) {
      console.error('Error saving article:', err);
      alert('Database error: ' + err.message + '\n\nPlease ensure the "articles" table has been created in your Supabase SQL editor.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle publish / draft status
  const togglePublishStatus = async (art) => {
    const newStatus = art.status === 'published' ? 'draft' : 'published';
    try {
      const { error } = await supabase
        .from('articles')
        .update({ status: newStatus })
        .eq('id', art.id);

      if (error) throw error;
      fetchArticles();
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  // Delete article
  const handleDeleteArticle = async (art) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${art.title}"?`)) return;
    try {
      const { error } = await supabase
        .from('articles')
        .delete()
        .eq('id', art.id);

      if (error) throw error;
      fetchArticles();
    } catch (err) {
      alert('Error deleting article: ' + err.message);
    }
  };

  // Seed cornerstone articles into Supabase table
  const handleSeedDatabase = async () => {
    if (!window.confirm('Seed the 4 Cornerstone Atelier Articles into your Supabase database?')) return;
    try {
      setLoading(true);
      const rows = initialArticles.map(a => ({
        title: a.title,
        slug: a.slug,
        category: a.category,
        excerpt: a.excerpt,
        content: a.content,
        media: a.media,
        cover_image: a.cover_image,
        author_name: a.author_name,
        author_role: a.author_role,
        read_time: a.read_time,
        status: a.status,
        published_at: a.published_at,
        views_count: a.views_count
      }));

      const { error } = await supabase.from('articles').upsert(rows, { onConflict: 'slug' });
      if (error) throw error;

      alert('Successfully seeded 4 Cornerstone Articles into your database!');
      fetchArticles();
    } catch (err) {
      alert('Seeding error: ' + err.message + '\nMake sure the "articles" table has been created in Supabase first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-journal-manager" style={{ padding: '1rem 0' }}>

      {/* Header & Quick Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.8rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', margin: 0, fontWeight: '400', color: '#1a1a1a' }}>
            Atelier Journal CMS
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.75rem', color: '#777' }}>
            Publish multi-media photo & video articles with unique links for Instagram & Google Search SEO.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleSeedDatabase}
            style={{ background: '#fff', color: '#8c6239', border: '1px solid #8c6239', padding: '0.55rem 1rem', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', cursor: 'pointer', borderRadius: '2px' }}
            title="Populate Supabase table with the 4 cornerstone guides"
          >
            <i className="ph ph-database" style={{ marginRight: '0.3rem' }}></i>
            SEED 4 CORNERSTONES TO DB
          </button>

          <button
            onClick={() => openEditor('new')}
            style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.55rem 1.2rem', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', cursor: 'pointer', borderRadius: '2px' }}
          >
            + COMPOSE NEW DISPATCH
          </button>
        </div>
      </div>

      {/* Editor Modal / View */}
      {editingArticle && (
        <div style={{ background: '#fff', border: '1px solid #8c6239', padding: '2rem', borderRadius: '3px', marginBottom: '2.5rem', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', margin: 0, color: '#1a1a1a' }}>
              {editingArticle === 'new' ? 'Compose New Dispatch' : `Editing Blueprint: ${title}`}
            </h3>
            <button
              onClick={() => setEditingArticle(null)}
              style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#888' }}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSaveArticle} style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
            
            {/* Title & Slug */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                  ARTICLE HEADLINE *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="e.g. The Indian Ring Size Blueprint: How to Measure at Home"
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                  UNIQUE URL SLUG (PERMALINK) *
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. indian-ring-size-guide"
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem', fontFamily: 'monospace' }}
                />
                <span style={{ fontSize: '0.65rem', color: '#888' }}>
                  Live URL: roseann-atelier.com/journal/{slug || 'your-slug'}
                </span>
              </div>
            </div>

            {/* Category, Read Time, Status */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                  EDITORIAL CATEGORY
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem', background: '#fff' }}
                >
                  <option value="Wearable Architecture & Philosophy">Wearable Architecture & Philosophy</option>
                  <option value="Gemology & Metallurgy">Gemology & Metallurgy</option>
                  <option value="Sizing & Atelier Care">Sizing & Atelier Care</option>
                  <option value="Bespoke Commissions">Bespoke Commissions</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                  ESTIMATED READ TIME
                </label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="e.g. 6 Min Read"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                  PUBLICATION STATUS
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem', background: '#fff' }}
                >
                  <option value="published">Published (Visible to Public)</option>
                  <option value="draft">Draft (Private in Atelier)</option>
                </select>
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                EXCERPT / META DESCRIPTION (FOR GOOGLE & INSTAGRAM LINK PREVIEWS)
              </label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary that appears on WhatsApp cards, Google search results, and article cards..."
                rows={2}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem' }}
              />
            </div>

            {/* Multi-Media Photo & Video Carousel Uploader */}
            <div style={{ background: '#faf9f6', padding: '1.2rem', border: '1px solid #eae7df', borderRadius: '2px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '800', letterSpacing: '0.08em', color: '#1a1a1a' }}>
                    MULTI-MEDIA CAROUSEL SLIDES (PHOTOS & VIDEOS)
                  </label>
                  <span style={{ display: 'block', fontSize: '0.65rem', color: '#777' }}>
                    Upload images and videos. The first item serves as the cover image for social sharing.
                  </span>
                </div>
                
                <label style={{ background: '#8c6239', color: '#fff', padding: '0.45rem 0.9rem', fontSize: '0.65rem', fontWeight: '700', borderRadius: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <i className="ph ph-plus"></i>
                  {uploadingMedia ? 'UPLOADING...' : 'ADD PHOTOS / VIDEOS'}
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    disabled={uploadingMedia}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {/* Media Items List or Clean Empty State */}
              {mediaList.length === 0 ? (
                <div style={{
                  padding: '2.4rem 1.5rem',
                  textAlign: 'center',
                  border: '1px dashed #d5cfc4',
                  borderRadius: '2px',
                  background: '#ffffff',
                  color: '#777',
                  marginTop: '0.8rem'
                }}>
                  <i className="ph ph-images" style={{ fontSize: '2.2rem', color: '#8c6239', display: 'block', marginBottom: '0.6rem', opacity: 0.6 }}></i>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1a1a1a', display: 'block', marginBottom: '0.3rem' }}>
                    No Media Uploaded Yet
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#888' }}>
                    Click <strong>"+ ADD PHOTOS / VIDEOS"</strong> above to upload slides. The first slide will serve as the cover.
                  </span>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                  {mediaList.map((m, idx) => (
                    <div key={idx} style={{ background: '#fff', border: '1px solid #ddd', borderRadius: '2px', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', position: 'relative' }}>
                      <div style={{ width: '100%', height: '90px', background: '#000', borderRadius: '2px', overflow: 'hidden', position: 'relative' }}>
                        {m.type === 'video' ? (
                          <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <img src={m.url} alt={`Slide ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        )}
                        <span style={{ position: 'absolute', top: '0.3rem', left: '0.3rem', background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '0.55rem', fontWeight: '800', padding: '0.15rem 0.4rem', borderRadius: '2px' }}>
                          {idx === 0 ? 'COVER' : `#${idx + 1}`} • {m.type.toUpperCase()}
                        </span>
                      </div>

                      <input
                        type="text"
                        placeholder="Caption / Credit..."
                        value={m.caption || ''}
                        onChange={(e) => {
                          const updated = [...mediaList];
                          updated[idx].caption = e.target.value;
                          setMediaList(updated);
                        }}
                        style={{ width: '100%', fontSize: '0.65rem', padding: '0.3rem', border: '1px solid #eee' }}
                      />

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                        <div style={{ display: 'flex', gap: '0.2rem' }}>
                          <button type="button" onClick={() => moveMedia(idx, idx - 1)} disabled={idx === 0} style={{ padding: '0.2rem 0.4rem', fontSize: '0.6rem', cursor: 'pointer' }}>◀</button>
                          <button type="button" onClick={() => moveMedia(idx, idx + 1)} disabled={idx === mediaList.length - 1} style={{ padding: '0.2rem 0.4rem', fontSize: '0.6rem', cursor: 'pointer' }}>▶</button>
                        </div>
                        <button type="button" onClick={() => removeMedia(idx)} style={{ color: '#c62828', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.65rem' }}>✕ Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Embedded Catalog Products (Vitrines) */}
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                EMBEDDED ATELIER PRODUCTS (SELECT CREATIONS FEATURED IN THIS ARTICLE)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', maxHeight: '140px', overflowY: 'auto', padding: '0.8rem', background: '#fff', border: '1px solid #ddd' }}>
                {catalogProducts.map(p => {
                  const isSelected = featuredProductIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setFeaturedProductIds(featuredProductIds.filter(id => id !== p.id));
                        } else {
                          setFeaturedProductIds([...featuredProductIds, p.id]);
                        }
                      }}
                      style={{
                        padding: '0.4rem 0.8rem',
                        fontSize: '0.7rem',
                        borderRadius: '2px',
                        border: isSelected ? '1px solid #8c6239' : '1px solid #ddd',
                        background: isSelected ? '#8c6239' : '#fff',
                        color: isSelected ? '#fff' : '#333',
                        cursor: 'pointer'
                      }}
                    >
                      {isSelected ? '✓ ' : '+ '}{p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Body */}
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: '800', letterSpacing: '0.08em', marginBottom: '0.4rem', color: '#1a1a1a' }}>
                ARTICLE BODY (MARKDOWN / RICH FORMATTING) *
              </label>
              <span style={{ fontSize: '0.65rem', color: '#888', display: 'block', marginBottom: '0.4rem' }}>
                Use &apos;### Heading&apos; for sections, &apos;&gt; Quote&apos; for pull-quotes, and &apos;---&apos; for divider lines.
              </span>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full editorial article here..."
                rows={14}
                required
                style={{ width: '100%', padding: '1rem', border: '1px solid #ddd', borderRadius: '2px', fontSize: '0.85rem', fontFamily: 'monospace', lineHeight: '1.6' }}
              />
            </div>

            {/* Footer Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                style={{ background: '#fff', color: '#666', border: '1px solid #ccc', padding: '0.65rem 1.4rem', fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.08em', cursor: 'pointer', borderRadius: '2px' }}
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.65rem 1.8rem', fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.08em', cursor: 'pointer', borderRadius: '2px' }}
              >
                {saving ? 'SAVING BLUEPRINT...' : (editingArticle === 'new' ? 'PUBLISH TO JOURNAL' : 'UPDATE ARTICLE')}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Articles Management Table / List */}
      <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', background: '#faf9f6', borderBottom: '1px solid #eae7df', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '800', letterSpacing: '0.1em', color: '#1a1a1a' }}>
            ALL ATELIER DISPATCHES ({articles.length})
          </span>
          <span style={{ fontSize: '0.7rem', color: '#8c6239', fontWeight: '600' }}>
            {articles.filter(a => a.status === 'published').length} Published • {articles.filter(a => a.status === 'draft').length} Drafts
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>
            <i className="ph ph-circle-notch animate-spin" style={{ fontSize: '1.8rem', color: '#8c6239' }}></i>
            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>Loading archive ledger...</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {articles.map((art) => (
              <div
                key={art.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.2rem 1.5rem',
                  borderBottom: '1px solid #f4f2ec',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flex: 1, minWidth: '280px' }}>
                  <img
                    src={art.cover_image || (art.media && art.media[0]?.url) || '/brand/roseann_pwa_icon.png'}
                    alt={art.title}
                    style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '2px', border: '1px solid #eae7df' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                      <span style={{
                        fontSize: '0.55rem',
                        fontWeight: '800',
                        letterSpacing: '0.08em',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '2px',
                        background: art.status === 'published' ? '#e8f5e9' : '#fff3e0',
                        color: art.status === 'published' ? '#2e7d32' : '#e65100',
                        textTransform: 'uppercase'
                      }}>
                        {art.status}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: '#8c6239', fontWeight: '700' }}>{art.category}</span>
                      <span style={{ fontSize: '0.65rem', color: '#999' }}>• {art.read_time || '5 Min'}</span>
                    </div>

                    <h4 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1rem', color: '#1a1a1a' }}>
                      {art.title}
                    </h4>
                    <span style={{ fontSize: '0.65rem', color: '#999', fontFamily: 'monospace' }}>
                      /journal/{art.slug}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    onClick={() => window.open(`/journal/${art.slug}`, '_blank')}
                    style={{ background: '#fff', border: '1px solid #ddd', padding: '0.35rem 0.7rem', fontSize: '0.65rem', fontWeight: '700', cursor: 'pointer', borderRadius: '2px' }}
                    title="View live page in new tab"
                  >
                    LIVE PREVIEW ↗
                  </button>

                  <button
                    onClick={() => togglePublishStatus(art)}
                    style={{ background: '#fff', border: '1px solid #ddd', padding: '0.35rem 0.7rem', fontSize: '0.65rem', fontWeight: '700', cursor: 'pointer', borderRadius: '2px' }}
                  >
                    {art.status === 'published' ? 'UNPUBLISH' : 'PUBLISH'}
                  </button>

                  <button
                    onClick={() => openEditor(art)}
                    style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '0.35rem 0.8rem', fontSize: '0.65rem', fontWeight: '700', cursor: 'pointer', borderRadius: '2px' }}
                  >
                    EDIT
                  </button>

                  <button
                    onClick={() => handleDeleteArticle(art)}
                    style={{ background: '#fff', color: '#c62828', border: '1px solid #ffcdd2', padding: '0.35rem 0.6rem', fontSize: '0.65rem', cursor: 'pointer', borderRadius: '2px' }}
                    title="Delete article"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminJournalManager;
