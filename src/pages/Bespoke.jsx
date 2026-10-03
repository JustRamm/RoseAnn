import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';
import { playSuccessSound } from '../utils/audio';
import { createBespokeOrderMessage, createQuoteRequestMessage, openWhatsApp } from '../utils/whatsapp';

const Bespoke = ({ profile }) => {
  // Navigation / View mode: 'quote' (Request a Quote form matching screenshot) or 'studio' (visual customizer)
  const [activeTab, setActiveTab] = useState('quote');
  const [step, setStep] = useState('intake'); // 'intake' or 'success'
  const [loading, setLoading] = useState(false);

  // --- REQUEST A QUOTE STATE (Exact fields from design) ---
  const [quoteMetal, setQuoteMetal] = useState('Not sure');
  const [quoteDiamondType, setQuoteDiamondType] = useState('Not sure');
  const [quoteMetalWeight, setQuoteMetalWeight] = useState('');
  const [quoteDiamondWeight, setQuoteDiamondWeight] = useState('');
  const [quoteBudget, setQuoteBudget] = useState('');
  const [quoteDeliveryDate, setQuoteDeliveryDate] = useState('');
  const [isCertified, setIsCertified] = useState(false);
  const [certifier, setCertifier] = useState('IGI'); // 'IGI', 'SGL', 'Local Lab', 'GIA'
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteReferenceFiles, setQuoteReferenceFiles] = useState([]);

  // --- VISUAL BLUEPRINT STUDIO STATE ---
  const [foundation, setFoundation] = useState('ROSE GOLD');
  const [geometry, setGeometry] = useState('OVAL');
  const [narrative, setNarrative] = useState('');
  const [template, setTemplate] = useState('CLASSICAL');
  const [metal, setMetal] = useState('rose');
  const [jewelryType, setJewelryType] = useState('RING'); // 'RING', 'PENDANT', 'BRACELET', 'EARRING'
  const [referenceFiles, setReferenceFiles] = useState([]); // Array of File objects (max 3)
  const [size, setSize] = useState('6'); // Default Ring size
  const [metalWeight, setMetalWeight] = useState(2.5); // Default weight in grams
  const [pricingRules, setPricingRules] = useState([]);

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00 AM');
  const [bookingLoading, setBookingLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const { data, error } = await supabase
          .from('bespoke_pricing')
          .select('*');
        if (!error && data) {
          setPricingRules(data);
        }
      } catch (err) {
        console.error('Error loading bespoke pricing rules:', err.message);
      }
    };
    fetchPricing();
  }, []);

  useEffect(() => {
    document.title = "Request a Quote & Bespoke Commissions | Roseann Atelier";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Request a bespoke fine jewelry quote or configure your custom architectural piece with master jewelers.");
    }
  }, []);

  const calculatePrice = () => {
    if (!pricingRules || pricingRules.length === 0) return 15000;
    let metalKey = 'metal_rose_gold';
    if (foundation === 'PLATINUM') metalKey = 'metal_platinum';
    else if (foundation === 'YELLOW GOLD') metalKey = 'metal_yellow_gold';
    else if (foundation === 'WHITE GOLD') metalKey = 'metal_white_gold';
    const metalRule = pricingRules.find(r => r.id === metalKey);
    const metalPrice = metalRule ? parseFloat(metalRule.price_per_unit) : 5500;

    let stoneKey = 'stone_oval';
    if (geometry === 'BRILLIANT') stoneKey = 'stone_brilliant';
    else if (geometry === 'EMERALD') stoneKey = 'stone_emerald';
    else if (geometry === 'HEART') stoneKey = 'stone_heart';
    else if (geometry === 'PEAR') stoneKey = 'stone_pear';
    const stoneRule = pricingRules.find(r => r.id === stoneKey);
    const stonePrice = stoneRule ? parseFloat(stoneRule.price_per_unit) : 45000;

    let typeKey = 'type_ring';
    if (jewelryType === 'PENDANT') typeKey = 'type_pendant';
    else if (jewelryType === 'BRACELET') typeKey = 'type_bracelet';
    else if (jewelryType === 'EARRING') typeKey = 'type_earring';
    const typeRule = pricingRules.find(r => r.id === typeKey);
    const typePrice = typeRule ? parseFloat(typeRule.price_per_unit) : 12000;

    return (metalPrice * parseFloat(metalWeight)) + stonePrice + typePrice;
  };

  const handleJewelryTypeChange = (typeVal) => {
    setJewelryType(typeVal);
    if (typeVal === 'RING') setSize('6');
    else if (typeVal === 'PENDANT') setSize('18"');
    else if (typeVal === 'BRACELET') setSize('7"');
    else if (typeVal === 'EARRING') setSize('Stud Post');
  };

  const getSizeOptions = () => {
    if (jewelryType === 'RING') return ['5', '6', '7', '8', '9', '10'];
    if (jewelryType === 'PENDANT') return ['16"', '18"', '20"', '22"'];
    if (jewelryType === 'BRACELET') return ['6"', '6.5"', '7"', '7.5"', '8"'];
    return ['Small Hoop', 'Medium Hoop', 'Large Hoop', 'Stud Post'];
  };

  const handleQuoteFilesChange = (e) => {
    const files = Array.from(e.target.files);
    if (quoteReferenceFiles.length + files.length > 3) {
      alert("A maximum of 3 reference images can be attached.");
      return;
    }
    setQuoteReferenceFiles(prev => [...prev, ...files]);
  };

  const handleRemoveQuoteFile = (index) => {
    setQuoteReferenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleReferenceFilesChange = (e) => {
    const files = Array.from(e.target.files);
    if (referenceFiles.length + files.length > 3) {
      alert("A maximum of 3 reference images can be uploaded.");
      return;
    }
    setReferenceFiles(prev => [...prev, ...files]);
  };

  const handleRemoveReferenceFile = (index) => {
    setReferenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const foundations = [
    { name: 'ROSE GOLD', detail: '18K ROSE' },
    { name: 'YELLOW GOLD', detail: '18K YELLOW' },
  ];

  const geometries = [
    { name: 'OVAL', icon: 'ph-diamond' },
    { name: 'BRILLIANT', icon: 'ph-pentagon' },
    { name: 'EMERALD', icon: 'ph-square' },
    { name: 'HEART', icon: 'ph-heart' },
    { name: 'PEAR', icon: 'ph-triangle' }
  ];

  // ==========================================
  // 1. SUBMIT "REQUEST A QUOTE" (Direct WhatsApp)
  // ==========================================
  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let refUrls = [];
      if (quoteReferenceFiles && quoteReferenceFiles.length > 0) {
        try {
          for (const file of quoteReferenceFiles) {
            const fileExt = file.name.split('.').pop();
            const fileName = `quote_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
              .from('bespoke-references')
              .upload(fileName, file);

            if (!uploadError) {
              const { data } = supabase.storage
                .from('bespoke-references')
                .getPublicUrl(fileName);
              if (data?.publicUrl) refUrls.push(data.publicUrl);
            }
          }
        } catch (storageErr) {
          console.warn('Storage upload note:', storageErr.message);
        }
      }

      const message = createQuoteRequestMessage({
        metal: quoteMetal,
        diamondType: quoteDiamondType,
        metalWeight: quoteMetalWeight,
        diamondWeight: quoteDiamondWeight,
        budget: quoteBudget,
        deliveryDate: quoteDeliveryDate,
        isCertified,
        certifier: isCertified ? certifier : null,
        notes: quoteNotes,
        referenceImages: refUrls,
        customerName: profile?.name || ''
      });

      openWhatsApp(message);
      playSuccessSound();
      setStep('success');
    } catch (err) {
      console.error('Error generating quote request:', err.message);
      alert('Could not open WhatsApp: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetQuoteForm = () => {
    setQuoteMetal('Not sure');
    setQuoteDiamondType('Not sure');
    setQuoteMetalWeight('');
    setQuoteDiamondWeight('');
    setQuoteBudget('');
    setQuoteDeliveryDate('');
    setIsCertified(false);
    setCertifier('IGI');
    setQuoteNotes('');
    setQuoteReferenceFiles([]);
    setStep('intake');
  };

  // ==========================================
  // 2. SUBMIT "VISUAL STUDIO BLUEPRINT"
  // ==========================================
  const handleStudioSubmit = (e) => {
    e.preventDefault();
    if (profile?.role === 'admin') {
      alert("Admin portal view: submissions are read-only.");
      return;
    }
    handleFinalizeStudio();
  };

  const handleFinalizeStudio = async () => {
    setLoading(true);
    try {
      let refUrls = [];
      if (referenceFiles && referenceFiles.length > 0) {
        try {
          for (const file of referenceFiles) {
            const fileExt = file.name.split('.').pop();
            const fileName = `bespoke_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
              .from('bespoke-references')
              .upload(fileName, file);

            if (!uploadError) {
              const { data } = supabase.storage
                .from('bespoke-references')
                .getPublicUrl(fileName);
              if (data?.publicUrl) refUrls.push(data.publicUrl);
            }
          }
        } catch (storageErr) {
          console.warn('Storage upload note:', storageErr.message);
        }
      }

      const message = createBespokeOrderMessage({
        jewelryType,
        foundation,
        geometry,
        template,
        metal,
        size,
        metalWeight,
        diamondType: quoteDiamondType,
        diamondWeight: quoteDiamondWeight,
        budget: quoteBudget,
        deliveryDate: quoteDeliveryDate,
        isCertified,
        certifier: isCertified ? certifier : null,
        narrative,
        referenceImages: refUrls,
        customerName: profile?.name || '',
        customerPhone: profile?.phone || ''
      });

      openWhatsApp(message);
      playSuccessSound();
      setStep('success');
    } catch (err) {
      console.error('Error generating bespoke message:', err.message);
      alert('Could not open WhatsApp: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingDate) {
      alert('Please select a booking date.');
      return;
    }
    setBookingLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please log in to schedule an appointment.');
        navigate('/auth');
        return;
      }

      let refUrls = [];
      if (referenceFiles && referenceFiles.length > 0) {
        for (const file of referenceFiles) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('bespoke-references')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from('bespoke-references')
            .getPublicUrl(filePath);
          refUrls.push(data.publicUrl);
        }
      }
      const firstImage = refUrls[0] || null;

      const { data: customization, error: customError } = await supabase
        .from('customizations')
        .insert({
          user_id: session.user.id,
          foundation,
          geometry,
          primary_metal: metal,
          template,
          narrative,
          reference_image: firstImage,
          jewelry_type: jewelryType,
          reference_images: refUrls,
          chosen_size: size,
          metal_weight: parseFloat(metalWeight),
          calculated_price: calculatePrice()
        })
        .select()
        .single();

      if (customError) throw customError;

      const { data: booking, error: bookingError } = await supabase
        .from('custom_orders')
        .insert({
          user_id: session.user.id,
          booking_date: bookingDate,
          booking_time: bookingTime,
          type: 'digital_lookbook',
          status: 'pending',
          customization_id: customization.id
        })
        .select()
        .single();

      if (bookingError) throw bookingError;

      try {
        await supabase.functions.invoke('send-order-email', {
          body: { type: 'booking', bookingId: booking.id }
        });
      } catch (emailErr) {
        console.error('Failed to trigger booking receipt email:', emailErr.message);
      }

      await supabase
        .from('notifications')
        .insert({
          user_id: session.user.id,
          title: 'Consultation Requested',
          message: `Your booking for ${bookingDate} at ${bookingTime} (Digital Lookbook Review) is pending validation.`,
          type: 'standard'
        });

      alert('Appointment slot requested. Master jewelers will review availability and update status.');
      setShowBookingModal(false);
    } catch (err) {
      console.error('Booking submission error:', err.message);
      alert('Failed to request appointment slot: ' + err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // ==========================================
  // RENDER: VISUAL BLUEPRINT STUDIO (Original customizer with standard placeholders)
  // ==========================================
  const renderVisualStudio = () => (
    <div className="bespoke-intake-wrapper animate-fade" style={{ paddingTop: '0.5rem' }}>
      <form className="bespoke-main" onSubmit={handleStudioSubmit}>
        <div className="bespoke-sidebar">
          <div className="figure-box">
            <span className="fig-label">UPLOAD REFERENCE JEWELLERY</span>
            <div className="reference-upload-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div 
                className="upload-dropzone" 
                style={{ 
                  border: '1px dashed rgba(140, 98, 57, 0.3)', 
                  background: '#faf9f6', 
                  padding: '2rem 1.5rem', 
                  textAlign: 'center', 
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onClick={() => document.getElementById('ref-file-input').click()}
              >
                <input 
                  type="file" 
                  id="ref-file-input" 
                  style={{ display: 'none' }} 
                  accept="image/*" 
                  multiple 
                  onChange={handleReferenceFilesChange}
                />
                <i className="ph ph-camera" style={{ fontSize: '2rem', color: '#8c6239', marginBottom: '0.8rem', display: 'block' }}></i>
                <span style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.05em', color: '#8c6239' }}>
                  ATTACH REF DIAGRAMS / PHOTOS
                </span>
                <span style={{ fontSize: '0.55rem', color: '#888', display: 'block', marginTop: '0.3rem' }}>
                  Click to select photos or design sketches
                </span>
              </div>

              {referenceFiles.length > 0 && (
                <div className="reference-files-preview" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {referenceFiles.map((file, idx) => (
                    <div key={idx} style={{ width: '80px', height: '80px', border: '1px solid rgba(0,0,0,0.08)', position: 'relative', background: '#fff' }}>
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt={`Ref ${idx + 1}`} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      <button 
                        type="button" 
                        onClick={() => handleRemoveReferenceFile(idx)}
                        style={{ 
                          position: 'absolute', 
                          top: '2px', 
                          right: '2px', 
                          background: 'rgba(217, 83, 79, 0.8)', 
                          color: '#fff', 
                          border: 'none', 
                          borderRadius: '50%', 
                          width: '16px', 
                          height: '16px', 
                          fontSize: '0.6rem', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center' 
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="process-note">
            <span className="note-label">PROCESS NOTE</span>
            <p className="note-text">
              "The beauty of the bespoke lies in the balance between the structural integrity and the emotional narrative."
            </p>
            <div className="note-image">
              <img src="/bespoke_craftsman.png" alt="Process" />
            </div>
          </div>

          <div className="form-step-sidebar" style={{ borderTop: '1px solid rgba(140, 98, 57, 0.15)', paddingTop: '1.5rem', marginTop: '2rem' }}>
            <div className="step-header" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span className="step-num" style={{ fontSize: '1.2rem', margin: 0, color: '#8c6239', fontWeight: '700', fontFamily: 'var(--font-serif)' }}>07</span>
              <span className="step-title" style={{ fontSize: '0.65rem', letterSpacing: '0.1em', fontWeight: '700', color: '#1a1a1a', textTransform: 'uppercase' }}>NARRATIVE & CONSTRAINTS</span>
            </div>
            <div className="textarea-wrapper">
              <textarea 
                placeholder="Deadline, gift wrapping, specific design elements or occasion..." 
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                required
                style={{ minHeight: '120px', padding: '1rem', fontSize: '0.8rem', border: '1px solid rgba(140, 98, 57, 0.2)', background: '#fff' }}
              />
            </div>
          </div>
        </div>

        <div className="bespoke-form-steps" style={{ width: '100%' }}>
          {/* STEP 01: CATEGORY & SIZE */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">01</span>
              <span className="step-title">JEWELRY CATEGORY & FRAME SIZE</span>
            </div>
            <div className="selection-grid foundations" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem' }}>
              {[
                { name: 'RINGS', val: 'RING' },
                { name: 'PENDANTS', val: 'PENDANT' },
                { name: 'BRACELETS', val: 'BRACELET' },
                { name: 'EARRINGS', val: 'EARRING' },
                { name: 'SOLITAIRES', val: 'SOLITAIRE' }
              ].map(c => (
                <button 
                  type="button"
                  key={c.val}
                  className={`selection-card ${jewelryType === c.val ? 'active' : ''}`}
                  onClick={() => handleJewelryTypeChange(c.val)}
                  style={{ minHeight: '55px', padding: '0.8rem' }}
                >
                  <span className="card-name" style={{ fontSize: '0.7rem' }}>{c.name}</span>
                </button>
              ))}
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', color: '#8c6239', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                SELECT FRAME SIZE
              </div>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                {getSizeOptions().map(s => (
                  <button 
                    type="button"
                    key={s}
                    className={`selection-card ${size === s ? 'active' : ''}`}
                    onClick={() => setSize(s)}
                    style={{ minWidth: '70px', padding: '0.75rem 1rem', minHeight: '40px' }}
                  >
                    <span className="card-name" style={{ fontSize: '0.75rem' }}>{s}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* STEP 02: METAL FOUNDATION */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">02</span>
              <span className="step-title">STRUCTURAL METAL & PURITY</span>
            </div>
            <div className="selection-grid foundations" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.8rem' }}>
              {[
                { name: '18K YELLOW GOLD', detail: '750 Pure Gold' },
                { name: '18K ROSE GOLD', detail: '750 Warm Alloy' },
                { name: '14K YELLOW GOLD', detail: '585 Gold' },
                { name: '14K ROSE GOLD', detail: '585 Rose Alloy' },
                { name: '22K YELLOW GOLD', detail: '916 Traditional' },
                { name: '925 STERLING SILVER', detail: 'Fine Silver' }
              ].map(f => (
                <button 
                  type="button"
                  key={f.name}
                  className={`selection-card ${foundation === f.name ? 'active' : ''}`}
                  onClick={() => { setFoundation(f.name); setMetal(f.name); }}
                  style={{ minHeight: '55px', padding: '0.8rem' }}
                >
                  <span className="card-name" style={{ fontSize: '0.72rem' }}>{f.name}</span>
                  <span className="card-detail" style={{ fontSize: '0.6rem' }}>{f.detail}</span>
                </button>
              ))}
            </div>
          </section>

          {/* STEP 03: DESIRED METAL WEIGHT */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">03</span>
              <span className="step-title">DESIRED METAL WEIGHT (g)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', background: '#fff', padding: '1.2rem', border: '1px solid rgba(140, 98, 57, 0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <input 
                  type="text" 
                  value={metalWeight} 
                  onChange={(e) => setMetalWeight(e.target.value)} 
                  placeholder="e.g. 5.000"
                  style={{ width: '150px', padding: '0.6rem', border: '1px solid rgba(0,0,0,0.15)', fontSize: '0.9rem', fontWeight: '700', color: '#1a1a1a' }}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#8c6239' }}>grams</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="15.0" 
                step="0.1" 
                value={parseFloat(metalWeight) || 2.5} 
                onChange={(e) => setMetalWeight(e.target.value)} 
                style={{ 
                  width: '100%', 
                  accentColor: '#8c6239', 
                  cursor: 'pointer',
                  height: '4px',
                  background: 'rgba(0,0,0,0.05)',
                  border: 'none',
                  outline: 'none'
                }} 
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: '#888' }}>
                <span>MIN: 0.5g</span>
                <span>STANDARD: 4.5g - 8.0g</span>
                <span>MAX: 15.0g</span>
              </div>
            </div>
          </section>

          {/* STEP 04: DIAMOND & GEMSTONE SPECIFICATIONS */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">04</span>
              <span className="step-title">DIAMOND & GEMSTONE SPECIFICATIONS</span>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  DIAMOND TYPE
                </label>
                <select 
                  value={quoteDiamondType} 
                  onChange={(e) => setQuoteDiamondType(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', fontSize: '0.8rem', fontWeight: '600' }}
                >
                  <option value="Not sure">Not sure / Open to advice</option>
                  <option value="Natural Diamond">Natural Diamond</option>
                  <option value="Lab-Grown Diamond (CVD/HPHT)">Lab-Grown Diamond (CVD/HPHT)</option>
                  <option value="Natural Colored Gemstone">Natural Colored Gemstone</option>
                  <option value="Moissanite">Moissanite</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  DESIRED DIAMOND WEIGHT (ct)
                </label>
                <input 
                  type="text" 
                  value={quoteDiamondWeight} 
                  onChange={(e) => setQuoteDiamondWeight(e.target.value)} 
                  placeholder="e.g. 1.000"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', fontSize: '0.8rem' }}
                />
              </div>
            </div>

            <div style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', color: '#8c6239', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
              ARCHITECTURAL GEOMETRY / SILHOUETTE
            </div>
            <div className="selection-grid geometries">
              {geometries.map(g => (
                <button 
                  type="button"
                  key={g.name}
                  className={`selection-card geo ${geometry === g.name ? 'active' : ''}`}
                  onClick={() => setGeometry(g.name)}
                >
                  <i className={`ph ${g.icon}`}></i>
                  <span className="card-name">{g.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* STEP 05: TIMELINE & APPROXIMATE BUDGET */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">05</span>
              <span className="step-title">TIMELINE & APPROXIMATE BUDGET</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  APPROXIMATE BUDGET (₹)
                </label>
                <input 
                  type="text" 
                  value={quoteBudget} 
                  onChange={(e) => setQuoteBudget(e.target.value)} 
                  placeholder="e.g. 250000"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', fontSize: '0.8rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239', marginBottom: '0.4rem', textTransform: 'uppercase' }}>
                  DESIRED DELIVERY DATE
                </label>
                <input 
                  type="date" 
                  value={quoteDeliveryDate} 
                  onChange={(e) => setQuoteDeliveryDate(e.target.value)} 
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid rgba(0,0,0,0.15)', background: '#fff', fontSize: '0.8rem' }}
                />
                <span style={{ fontSize: '0.55rem', color: '#888', display: 'block', marginTop: '0.2rem' }}>
                  Tell us when you'd like the piece by — we'll commit to it in your quote.
                </span>
              </div>
            </div>
          </section>

          {/* STEP 06: CERTIFICATION */}
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">06</span>
              <span className="step-title">CERTIFICATION & HALLMARKING (OPTIONAL)</span>
            </div>
            <div style={{ background: '#fff', padding: '1.2rem', border: '1px solid rgba(140, 98, 57, 0.15)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={isCertified} 
                  onChange={(e) => setIsCertified(e.target.checked)} 
                  style={{ accentColor: '#8c6239', width: '18px', height: '18px' }}
                />
                <div>
                  <strong style={{ fontSize: '0.8rem', color: '#1a1a1a' }}>I want my piece to be certified</strong>
                  <p style={{ margin: 0, fontSize: '0.68rem', color: '#666' }}>Adds a recognised diamond / jewellery certificate (IGI, GIA, SGL) to your piece</p>
                </div>
              </label>

              {isCertified && (
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', paddingTop: '0.8rem', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.05em' }}>PREFERRED CERTIFIER:</span>
                  {['IGI', 'SGL', 'Local Lab', 'GIA'].map((c) => (
                    <label key={c} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}>
                      <input 
                        type="radio" 
                        name="certifier" 
                        value={c} 
                        checked={certifier === c} 
                        onChange={() => setCertifier(c)} 
                        style={{ accentColor: '#8c6239' }}
                      />
                      <span>{c}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* PRICE VERIFICATION PANEL */}
          <div className="price-verification-panel" style={{ 
            background: '#fcfaf7', 
            border: '1px solid rgba(140, 98, 57, 0.2)', 
            padding: '2rem', 
            margin: '2rem 0',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.15em' }}>
              BESPOKE COMMISSION PRICING
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '1rem' }}>
              <span style={{ fontSize: '2rem', fontFamily: 'var(--font-serif)', color: '#8c6239' }}>
                Price upon Direct Inquiry
              </span>
              <span style={{ fontSize: '0.7rem', color: '#8c6239', letterSpacing: '0.05em', fontWeight: '600' }}>
                <i className="ph ph-whatsapp-logo" style={{ color: '#25D366', marginRight: '0.3rem', fontSize: '1.1rem', verticalAlign: 'middle' }}></i> Direct WhatsApp Consultation
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#666', lineHeight: '1.6', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1rem' }}>
              Configured with: {metalWeight}g of {foundation} ({geometry} Geometry on a {jewelryType} Frame). Final quotation will be provided directly via WhatsApp based on exact bullion weight, certified diamond selections, and atelier crafting complexities.
            </div>
          </div>

          <div className="form-footer">
            <div className="lead-time">
              <span className="label">EXPECTED LEAD TIME</span>
              <span className="value">8 - 12 Weeks from Blueprint Approval</span>
            </div>
            <div className="action-button-row" style={{ display: 'flex', width: '100%', maxWidth: '420px' }}>
              {profile?.role === 'admin' ? (
                <div className="admin-pdt-preview-badge" style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em', width: '100%', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', textAlign: 'center' }}>
                  ADMIN PORTAL VIEW: CUSTOMIZATIONS READONLY
                </div>
              ) : (
                <button 
                  type="submit" 
                  className="btn-submit" 
                  disabled={loading} 
                  style={{ 
                    width: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '0.8rem',
                    background: '#25D366',
                    color: '#fff',
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)'
                  }}
                >
                  <i className="ph ph-whatsapp-logo" style={{ fontSize: '1.3rem' }}></i>
                  {loading ? 'TRANSMITTING BLUEPRINT...' : 'SUBMIT CUSTOM ORDER VIA WHATSAPP'}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );

  // ==========================================
  // RENDER: SUCCESS CONFIRMATION
  // ==========================================
  const renderSuccess = () => (
    <div className="bespoke-success-wrapper animate-fade">
      <div className="success-icon-badge">
        <i className="ph ph-check-circle"></i>
      </div>
      
      <h3 className="success-heading">
        Quote Request Transmitted
      </h3>
      
      <p className="success-body">
        Your bespoke specifications have been opened in WhatsApp directly for the Roseann Atelier Master Jeweler. You can chat directly to confirm alloy weights, diamond certifications, exact pricing, and crafting timeline.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button 
          type="button" 
          className="btn-submit" 
          onClick={handleResetQuoteForm}
          style={{ padding: '1rem 2.5rem' }}
        >
          SUBMIT ANOTHER REQUEST
        </button>
        <Link 
          to="/collections" 
          className="btn-submit" 
          style={{ padding: '1rem 2.5rem', background: 'transparent', color: '#1a1a1a', border: '1px solid #1a1a1a', display: 'inline-flex', alignItems: 'center' }}
        >
          EXPLORE COLLECTIONS
        </Link>
      </div>
    </div>
  );

  return (
    <div className="bespoke-page">
      <div className="bespoke-grid-bg"></div>

      {step === 'success' ? (
        renderSuccess()
      ) : (
        renderVisualStudio()
      )}

      {/* Appointment Scheduler Modal */}
      {showBookingModal && (
        <div className="checkout-overlay animate-fade">
          <form className="checkout-modal" onSubmit={handleBookingSubmit}>
            <header className="modal-header">
              <h3>Schedule Atelier Consultation</h3>
              <button type="button" className="close-btn" onClick={() => setShowBookingModal(false)}>
                <i className="ph ph-x"></i>
              </button>
            </header>
            
            <div className="modal-body" style={{ display: 'flex', flex: '1', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="input-group">
                <label>CONSULTATION FORMAT</label>
                <div style={{ padding: '1rem 0', fontSize: '0.8rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.05em' }}>
                  DIGITAL BLUEPRINT & MATERIAL REVIEW (ZOOM)
                </div>
              </div>

              <div className="input-group">
                <label>CHOOSE DATE</label>
                <input 
                  type="date" 
                  value={bookingDate} 
                  onChange={(e) => setBookingDate(e.target.value)}
                  style={{ width: '100%', padding: '1rem 0', border: 'none', borderBottom: '1px solid rgba(0,0,0,0.08)', outline: 'none', background: 'none' }}
                  required
                />
              </div>

              <div className="input-group">
                <label>AVAILABLE SLOTS</label>
                <select 
                  value={bookingTime} 
                  onChange={(e) => setBookingTime(e.target.value)}
                  style={{ width: '100%', padding: '1rem 0', border: 'none', borderBottom: '1px solid rgba(0,0,0,0.08)', outline: 'none', background: 'none' }}
                >
                  <option value="10:00 AM">10:00 AM - Architectural Foundations</option>
                  <option value="11:30 AM">11:30 AM - Gemstone Geometry</option>
                  <option value="01:00 PM">01:00 PM - Structural Tension Drafts</option>
                  <option value="02:30 PM">02:30 PM - Gold Alloy Customization</option>
                  <option value="04:00 PM">04:00 PM - Final Curation Review</option>
                </select>
              </div>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-cancel" onClick={() => setShowBookingModal(false)} disabled={bookingLoading}>
                CANCEL
              </button>
              <button type="submit" className="btn-confirm" disabled={bookingLoading}>
                {bookingLoading ? 'RESERVING SLOT...' : 'REQUEST SLOT'}
              </button>
            </footer>
          </form>
        </div>
      )}

      <Footer />

      <style>{`
        .bespoke-page {
          position: relative;
          min-height: 100vh;
          padding-top: 1.5rem;
          color: #1a1a1a;
          background-color: #faf9f6;
          overflow-x: hidden;
        }

        .bespoke-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        /* Top Tab Bar */
        .bespoke-top-nav {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin: 1.5rem auto 2.5rem;
          position: relative;
          z-index: 2;
          padding: 0 1rem;
        }

        .bespoke-nav-tab {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.75rem 1.6rem;
          border-radius: 4px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #666;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
          transition: all 0.3s ease;
        }

        .bespoke-nav-tab.active {
          background: #1a2a3a;
          color: #fff;
          border-color: #1a2a3a;
          box-shadow: 0 4px 14px rgba(26, 42, 58, 0.2);
        }

        .bespoke-nav-tab i {
          font-size: 1rem;
        }

        /* ==========================================
           REQUEST A QUOTE STYLES (Screenshot Match)
           ========================================== */
        .quote-form-container {
          max-width: 580px;
          margin: 0 auto 5rem;
          background: #ffffff;
          border: 1px solid rgba(0,0,0,0.06);
          border-radius: 8px;
          padding: 2.5rem 2.2rem 3.5rem;
          box-shadow: 0 10px 40px rgba(0,0,0,0.04);
          position: relative;
          z-index: 1;
        }

        .quote-card-header {
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }

        .quote-badge {
          display: inline-block;
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #8c6239;
          text-transform: uppercase;
          margin-bottom: 0.4rem;
        }

        .quote-heading {
          font-family: var(--font-serif);
          font-size: 2.3rem;
          color: #1a2a3a;
          font-weight: 400;
          margin: 0 0 0.5rem 0;
          line-height: 1.2;
        }

        .quote-heading .italic-accent {
          font-style: italic;
          color: #2b4c6f;
        }

        .quote-subtext {
          font-size: 0.85rem;
          color: #666;
          line-height: 1.5;
          margin: 0;
        }

        .quote-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .quote-field-group {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .quote-label {
          font-size: 0.85rem;
          font-weight: 700;
          color: #2c2c2c;
          letter-spacing: -0.01em;
        }

        .quote-input {
          width: 100%;
          padding: 0.85rem 1rem;
          font-size: 0.95rem;
          color: #1a1a1a;
          background: #fafaf9;
          border: 1px solid #dcdad5;
          border-radius: 6px;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .quote-input:focus {
          background: #fff;
          border-color: #1a2a3a;
          box-shadow: 0 0 0 2px rgba(26, 42, 58, 0.1);
        }

        .select-wrapper {
          position: relative;
          width: 100%;
        }

        .quote-select {
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
          padding-right: 2.5rem;
        }

        .select-caret {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #666;
          font-size: 0.9rem;
          pointer-events: none;
        }

        .quote-helper-text {
          font-size: 0.75rem;
          color: #777;
          line-height: 1.4;
        }

        .quote-file-dropzone {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.85rem 1rem;
          background: #fafaf9;
          border: 1px dashed #c8c5be;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .quote-file-dropzone:hover {
          background: #f4f2ee;
          border-color: #8c6239;
        }

        /* Optional Sections / Cards */
        .quote-card-section {
          border: 1px solid #e5e3dc;
          border-radius: 8px;
          background: #fff;
          overflow: hidden;
          margin-top: 0.5rem;
        }

        .quote-card-header-bar {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #edebe5;
          background: #faf9f6;
        }

        .quote-section-icon {
          font-size: 1rem;
          color: #1a2a3a;
        }

        .quote-section-title {
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #1a1a1a;
          text-transform: uppercase;
        }

        .quote-section-badge {
          font-size: 0.75rem;
          color: #777;
          font-weight: 400;
        }

        .quote-card-inner {
          padding: 1.25rem 1.2rem;
        }

        /* Checkbox & Radio styling */
        .checkbox-container {
          display: flex;
          align-items: flex-start;
          gap: 0.9rem;
          cursor: pointer;
          user-select: none;
        }

        .checkbox-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
        }

        .checkmark {
          width: 20px;
          height: 20px;
          background-color: #fff;
          border: 2px solid #1a2a3a;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
          transition: all 0.2s ease;
        }

        .checkbox-container input:checked ~ .checkmark {
          background-color: #1a2a3a;
          border-color: #1a2a3a;
        }

        .checkbox-container input:checked ~ .checkmark::after {
          content: '✓';
          color: #fff;
          font-size: 0.8rem;
          font-weight: 800;
        }

        .checkbox-text strong {
          display: block;
          font-size: 0.92rem;
          color: #1a1a1a;
          font-weight: 700;
          margin-bottom: 0.2rem;
        }

        .checkbox-text p {
          font-size: 0.78rem;
          color: #666;
          margin: 0;
          line-height: 1.4;
        }

        .certifier-selection {
          margin-top: 1.25rem;
          padding-top: 1rem;
          border-top: 1px dashed #e5e3dc;
        }

        .certifier-label {
          display: block;
          font-size: 0.82rem;
          font-weight: 700;
          color: #2c2c2c;
          margin-bottom: 0.75rem;
        }

        .radio-group {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .radio-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          font-size: 0.88rem;
          font-weight: 600;
          color: #333;
        }

        .radio-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
        }

        .radio-custom {
          width: 18px;
          height: 18px;
          border: 2px solid #888;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .radio-container input:checked ~ .radio-custom {
          border-color: #1a2a3a;
        }

        .radio-container input:checked ~ .radio-custom::after {
          content: '';
          width: 10px;
          height: 10px;
          background: #1a2a3a;
          border-radius: 50%;
        }

        .quote-textarea {
          width: 100%;
          min-height: 100px;
          padding: 0.85rem 1rem;
          font-size: 0.9rem;
          color: #1a1a1a;
          background: #fafaf9;
          border: 1px solid #dcdad5;
          border-radius: 6px;
          outline: none;
          resize: vertical;
          font-family: inherit;
          box-sizing: border-box;
        }

        .quote-textarea:focus {
          background: #fff;
          border-color: #1a2a3a;
        }

        /* Action Buttons */
        .quote-action-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .btn-submit-quote {
          flex: 2;
          background: linear-gradient(135deg, #1a2a3a 0%, #2b4c6f 100%);
          color: #ffffff;
          padding: 1rem 1.5rem;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          box-shadow: 0 4px 12px rgba(26, 42, 58, 0.25);
          transition: all 0.2s ease;
        }

        .btn-submit-quote:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(26, 42, 58, 0.35);
        }

        .btn-cancel-quote {
          flex: 1;
          background: #ffffff;
          color: #444;
          border: 1px solid #dcdad5;
          padding: 1rem 1.5rem;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          border-radius: 6px;
          transition: all 0.2s;
        }

        .btn-cancel-quote:hover {
          background: #f4f2ee;
          border-color: #c8c5be;
        }

        /* Success Card */
        .bespoke-success-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          text-align: center;
          padding: 2rem 1.5rem;
          max-width: 600px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .success-icon-badge {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 1px solid rgba(140, 98, 57, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
          background: #faf9f6;
        }

        .success-icon-badge i {
          font-size: 2.5rem;
          color: #25D366;
        }

        .success-heading {
          font-family: var(--font-serif);
          font-size: 2rem;
          font-weight: normal;
          color: #1a1a1a;
          margin-bottom: 1rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .success-body {
          font-size: 0.95rem;
          line-height: 1.8;
          color: #555;
          margin-bottom: 2.5rem;
        }

        /* Visual Studio Layout & Elements */
        .bespoke-main {
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 6rem;
          padding: 0 6rem 5rem;
          position: relative;
          z-index: 1;
          align-items: start;
        }

        .figure-box {
          margin-bottom: 4rem;
        }

        .fig-label, .note-label, .step-num, .control-label, .blueprint-id, .step-code {
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          color: #8c6239;
          font-weight: 700;
          display: block;
          margin-bottom: 1rem;
        }

        .process-note {
          padding-left: 1.5rem;
          border-left: 1px solid rgba(140, 98, 57, 0.2);
        }

        .note-text {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 1.1rem;
          line-height: 1.6;
          color: #444;
          margin-bottom: 2rem;
        }

        .note-image img {
          width: 100%;
          filter: grayscale(1);
          opacity: 0.8;
        }

        .form-step {
          margin-bottom: 5rem;
        }

        .step-header {
          display: flex;
          align-items: baseline;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .step-num {
          font-size: 2rem;
          font-family: var(--font-serif);
          margin-bottom: 0;
        }

        .step-title {
          font-size: 0.75rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          color: #1a1a1a;
          text-transform: uppercase;
        }

        .selection-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .selection-grid.geometries {
          grid-template-columns: repeat(5, 1fr);
        }

        .selection-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 2rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
        }

        .selection-card.active {
          background: #8c6239;
          border-color: #8c6239;
        }

        .selection-card.active .card-name,
        .selection-card.active .card-detail,
        .selection-card.active i {
          color: #fff;
        }

        .card-name {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #1a1a1a;
        }

        .card-detail {
          font-size: 0.55rem;
          color: #999;
          font-weight: 500;
        }

        .selection-card i {
          font-size: 1.5rem;
          color: #555;
          margin-bottom: 0.5rem;
        }

        .form-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4rem;
          width: 100%;
        }

        .lead-time {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .lead-time .label {
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          color: #999;
          font-weight: 700;
        }

        .lead-time .value {
          font-size: 0.9rem;
          font-weight: 500;
          color: #444;
        }

        .btn-submit {
          background: #1a1a1a;
          color: #fff;
          padding: 1.25rem 3.5rem;
          font-size: 0.8rem;
          letter-spacing: 0.2em;
          font-weight: 700;
          border-radius: 0;
          transition: all 0.3s;
        }

        .btn-submit:hover {
          background: #333;
          transform: translateY(-2px);
        }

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
          background: none;
          border: none;
          cursor: pointer;
        }

        .modal-body label {
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #8c6239;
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
          background: none;
          border: none;
          cursor: pointer;
        }

        .btn-confirm {
          background: #8c6239;
          color: #fff;
          padding: 1rem 2rem;
          font-size: 0.75rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          border: none;
          cursor: pointer;
          transition: all 0.3s;
        }

        @media (max-width: 1024px) {
          .bespoke-main {
            grid-template-columns: 1fr;
            padding: 0 2rem;
          }
          .bespoke-sidebar {
            display: none;
          }
          .selection-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .selection-grid.geometries {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 600px) {
          .quote-form-container {
            margin: 0 1rem 4rem;
            padding: 1.8rem 1.2rem;
          }
          .quote-heading {
            font-size: 1.8rem;
          }
          .radio-group {
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Bespoke;
