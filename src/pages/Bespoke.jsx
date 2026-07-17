import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Footer from '../components/Footer';
import { playSuccessSound } from '../utils/audio';

const Bespoke = ({ profile }) => {
  const [step, setStep] = useState('intake'); // 'intake' or 'process'
  const [foundation, setFoundation] = useState('ROSE GOLD');
  const [geometry, setGeometry] = useState('OVAL');
  const [narrative, setNarrative] = useState('');
  
  const [template, setTemplate] = useState('CLASSICAL');
  const [metal, setMetal] = useState('rose');
  const [loading, setLoading] = useState(false);

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00 AM');
  const [bookingType, setBookingType] = useState('digital_lookbook');
  const [bookingLoading, setBookingLoading] = useState(false);

  const [jewelryType, setJewelryType] = useState('RING'); // 'RING', 'PENDANT', 'BRACELET', 'EARRING'
  const [referenceFiles, setReferenceFiles] = useState([]); // Array of File objects (max 3)
  
  const [size, setSize] = useState('6'); // Default Ring size
  const [metalWeight, setMetalWeight] = useState(2.5); // Default weight in grams
  const [pricingRules, setPricingRules] = useState([]);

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
    document.title = "Bespoke Jewelry Commissions & Digital Blueprints | Roseann";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute("content", "Configure your custom piece using our interactive digital intake. Select metals, gemstone shapes, and narratives.");
    }
  }, []);

  const calculatePrice = () => {
    if (!pricingRules || pricingRules.length === 0) return 15000; // Base default bespoke price

    // 1. Metal price
    let metalKey = 'metal_rose_gold';
    if (foundation === 'PLATINUM') metalKey = 'metal_platinum';
    else if (foundation === 'YELLOW GOLD') metalKey = 'metal_yellow_gold';
    else if (foundation === 'WHITE GOLD') metalKey = 'metal_white_gold';
    const metalRule = pricingRules.find(r => r.id === metalKey);
    const metalPrice = metalRule ? parseFloat(metalRule.price_per_unit) : 5500;

    // 2. Stone/Shape price
    let stoneKey = 'stone_oval';
    if (geometry === 'BRILLIANT') stoneKey = 'stone_brilliant';
    else if (geometry === 'EMERALD') stoneKey = 'stone_emerald';
    else if (geometry === 'HEART') stoneKey = 'stone_heart';
    else if (geometry === 'PEAR') stoneKey = 'stone_pear';
    const stoneRule = pricingRules.find(r => r.id === stoneKey);
    const stonePrice = stoneRule ? parseFloat(stoneRule.price_per_unit) : 45000;

    // 3. Category setting price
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

  const navigate = useNavigate();

  const foundations = [
    { name: 'ROSE GOLD', detail: '18K ROSE' },
    { name: 'PLATINUM', detail: 'PT 950' },
    { name: 'YELLOW GOLD', detail: '18K YELLOW' },
    { name: 'WHITE GOLD', detail: '18K WHITE' }
  ];

  const geometries = [
    { name: 'OVAL', icon: 'ph-diamond' },
    { name: 'BRILLIANT', icon: 'ph-pentagon' },
    { name: 'EMERALD', icon: 'ph-square' },
    { name: 'HEART', icon: 'ph-heart' },
    { name: 'PEAR', icon: 'ph-triangle' }
  ];

  const handleIntakeSubmit = (e) => {
    e.preventDefault();
    if (profile?.role === 'admin') {
      alert("Admin portal view: submissions are read-only.");
      return;
    }
    handleFinalizeBespoke();
  };

  const handleFinalizeBespoke = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login or create an identity to queue your custom commission.');
        navigate('/auth');
        return;
      }

      // Upload reference images to storage bucket bespoke-references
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

      // 1. Create a dynamic product catalog row for the custom order
      const description = `Bespoke Design Commission: ${geometry} geometry resting on a ${foundation} core. Configured in ${template} template with ${metal} finish. Chosen size: ${size}. Chosen weight: ${metalWeight}g. Custom client parameters: "${narrative || 'None specified'}".`;
      const specs = `BESPOKE CONFIGURATION • ${foundation} • ${geometry} • Size: ${size} • Weight: ${metalWeight}g`;
      
      const { data: customProduct, error: productError } = await supabase
        .from('products')
        .insert({
          name: `Custom Commission (${geometry})`,
          price: calculatePrice(),
          description,
          specs,
          category: jewelryType === 'RING' ? 'RINGS' : jewelryType === 'PENDANT' ? 'PENDANTS' : jewelryType === 'BRACELET' ? 'BRACELETS' : 'EARRINGS',
          stock_status: 'bespoke_only',
          image: firstImage,
          media: refUrls
        })
        .select()
        .single();

      if (productError) throw productError;

      // 2. Save Customization specifications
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

      // 3. Place custom product inside client's cart
      const { error: cartError } = await supabase
        .from('cart_items')
        .insert({
          user_id: session.user.id,
          product_id: customProduct.id,
          quantity: 1
        });

      if (cartError) throw cartError;

      // 4. Automatically queue a Custom Order inquiry record for administrative review
      const { error: customOrderError } = await supabase
        .from('custom_orders')
        .insert({
          user_id: session.user.id,
          booking_date: new Date().toISOString().split('T')[0],
          booking_time: 'N/A',
          type: 'custom_order',
          status: 'pending',
          customization_id: customization.id
        });
 
      if (customOrderError) throw customOrderError;
 
      playSuccessSound();
      setStep('success');
    } catch (err) {
      console.error('Error finalising bespoke item:', err.message);
      alert('Could not submit bespoke configuration: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetCustomizer = () => {
    setNarrative('');
    setReferenceFiles([]);
    setJewelryType('RING');
    setSize('6');
    setMetalWeight(2.5);
    setFoundation('ROSE GOLD');
    setGeometry('OVAL');
    setTemplate('CLASSICAL');
    setMetal('rose');
    setStep('intake');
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

      // Upload reference images to storage bucket bespoke-references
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

      // 1. Save Customization specifications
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

      // 2. Create the Custom Order record with linked customization_id
      const { error: bookingError } = await supabase
        .from('custom_orders')
        .insert({
          user_id: session.user.id,
          booking_date: bookingDate,
          booking_time: bookingTime,
          type: bookingType,
          status: 'pending',
          customization_id: customization.id
        });

      if (bookingError) throw bookingError;

      // Create booking notification for client
      await supabase
        .from('notifications')
        .insert({
          user_id: session.user.id,
          title: 'Consultation Requested',
          message: `Your booking for ${bookingDate} at ${bookingTime} (${bookingType === 'atelier_visit' ? 'Atelier Visit' : 'Digital Lookbook Review'}) is pending validation.`,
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

  const renderIntake = () => (
    <div className="bespoke-intake-wrapper animate-fade" style={{ paddingTop: '0.5rem' }}>
      <form className="bespoke-main" onSubmit={handleIntakeSubmit}>
        <div className="bespoke-sidebar">
          <div className="figure-box">
            <span className="fig-label">FIG. 01_REFERENCE (MAX 3 IMAGES)</span>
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
                  ATTACH REF DIAGRAMS
                </span>
                <span style={{ fontSize: '0.55rem', color: '#888', display: 'block', marginTop: '0.3rem' }}>
                  Click to select photos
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

          {/* Step 04: Narrative & Constraints under the image */}
          <div className="form-step-sidebar" style={{ borderTop: '1px solid rgba(140, 98, 57, 0.15)', paddingTop: '1.5rem', marginTop: '2rem' }}>
            <div className="step-header" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span className="step-num" style={{ fontSize: '1.2rem', margin: 0, color: '#8c6239', fontWeight: '700', fontFamily: 'var(--font-serif)' }}>04</span>
              <span className="step-title" style={{ fontSize: '0.65rem', letterSpacing: '0.1em', fontWeight: '700', color: '#1a1a1a', textTransform: 'uppercase' }}>NARRATIVE & CONSTRAINTS</span>
            </div>
            <div className="textarea-wrapper">
              <textarea 
                placeholder="DESCRIBE THE INTENT, THE OCCASION, AND ANY SPECIFIC DESIGN ELEMENTS YOU WISH TO INCORPORATE..."
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                required
                style={{ minHeight: '120px', padding: '1rem', fontSize: '0.8rem', border: '1px solid rgba(140, 98, 57, 0.2)', background: '#fff' }}
              />
            </div>
          </div>
        </div>

        <div className="bespoke-form-steps" style={{ width: '100%' }}>
          <section className="form-step">
            <div className="step-header">
              <span className="step-num">01</span>
              <span className="step-title">JEWELRY CATEGORY</span>
            </div>
            <div className="selection-grid foundations" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
              {[
                { name: 'RINGS', val: 'RING' },
                { name: 'PENDANTS', val: 'PENDANT' },
                { name: 'BRACELETS', val: 'BRACELET' },
                { name: 'EARRINGS', val: 'EARRING' }
              ].map(c => (
                <button 
                  type="button"
                  key={c.val}
                  className={`selection-card ${jewelryType === c.val ? 'active' : ''}`}
                  onClick={() => handleJewelryTypeChange(c.val)}
                  style={{ minHeight: '60px', padding: '1rem' }}
                >
                  <span className="card-name" style={{ fontSize: '0.7rem' }}>{c.name}</span>
                </button>
              ))}
            </div>

            {/* Frame Sizing directly underneath */}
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

          <section className="form-step">
            <div className="step-header">
              <span className="step-num">02</span>
              <span className="step-title">STRUCTURAL FOUNDATION</span>
            </div>
            <div className="selection-grid foundations">
              {foundations.map(f => (
                <button 
                  type="button"
                  key={f.name}
                  className={`selection-card ${foundation === f.name ? 'active' : ''}`}
                  onClick={() => setFoundation(f.name)}
                >
                  <span className="card-name">{f.name}</span>
                  <span className="card-detail">{f.detail}</span>
                </button>
              ))}
            </div>

            {/* Metal Mass slider directly underneath */}
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase' }}>
                  METAL WEIGHT
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1a1a1a' }}>{metalWeight} grams</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input 
                  type="range" 
                  min="0.5" 
                  max="15.0" 
                  step="0.1" 
                  value={metalWeight} 
                  onChange={(e) => setMetalWeight(parseFloat(e.target.value))} 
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
                  <span>MAX: 15.0g</span>
                </div>
              </div>
            </div>
          </section>

          <section className="form-step">
            <div className="step-header">
              <span className="step-num">03</span>
              <span className="step-title">ARCHITECTURAL GEOMETRY</span>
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

          <div className="price-verification-panel" style={{ 
            background: '#fcfaf7', 
            border: '1px solid rgba(140, 98, 57, 0.2)', 
            padding: '2rem', 
            margin: '3rem 0',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#8c6239', letterSpacing: '0.15em' }}>
              ESTIMATED ACQUISITION VALUE
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '2.5rem', fontFamily: 'var(--font-serif)', color: '#8c6239' }}>
                ₹{calculatePrice().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                <span style={{ fontSize: '1rem', fontFamily: 'var(--font-sans)', color: '#8c6239', marginLeft: '0.5rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8 }}> + making charges</span>
              </span>
              <span style={{ fontSize: '0.7rem', color: '#999', letterSpacing: '0.05em' }}>
                VAT & Atelier Fee Included
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#666', lineHeight: '1.6', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '1rem' }}>
              Based on: {metalWeight}g of {foundation} ({geometry} Geometry on a {jewelryType} Frame). Prices are synced from the live gold and stone index.
            </div>
          </div>

          <div className="form-footer">
            <div className="lead-time">
              <span className="label">EXPECTED LEAD TIME</span>
              <span className="value">8 - 12 Weeks from Blueprint Approval</span>
            </div>
            <div className="action-button-row" style={{ display: 'flex', width: '100%', maxWidth: '350px' }}>
              {profile?.role === 'admin' ? (
                <div className="admin-pdt-preview-badge" style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em', width: '100%', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', textAlign: 'center' }}>
                  ADMIN PORTAL VIEW: CUSTOMIZATIONS READONLY
                </div>
              ) : (
                <button type="submit" className="btn-submit" disabled={loading} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                  {loading ? 'SUBMITTING CUSTOM ORDER...' : 'SUBMIT CUSTOM ORDER'}
                  <i className="ph ph-arrow-right"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );

  const renderProcess = () => (
    <div className="bespoke-process-wrapper animate-fade">
      <nav className="process-steps-nav">
        <div className="step-item active">
          <span className="step-code">01</span>
          <span className="step-label">CONCEPT</span>
        </div>
        <div className="step-item">
          <span className="step-code">02</span>
          <span className="step-label">MANIFESTATION</span>
        </div>
        <div className="step-item">
          <span className="step-code">03</span>
          <span className="step-label">CONSULTATION</span>
        </div>
      </nav>

      <main className="process-main">
        <div className="blueprint-view">
          <div className="blueprint-header">
            <span className="blueprint-id">TECHNICAL BLUEPRINT V1.02</span>
          </div>
          <div className="blueprint-content">
            <img src="/diamond_ring_sketch.png" alt="Technical Blueprint" />
          </div>
        </div>

        <div className="process-controls">
          <section className="control-group">
            <span className="control-label">SELECT TEMPLATE</span>
            <div className="template-btns">
              <button 
                type="button"
                className={`template-btn ${template === 'CLASSICAL' ? 'active' : ''}`}
                onClick={() => setTemplate('CLASSICAL')}
              >
                CLASSICAL
              </button>
              <button 
                type="button"
                className={`template-btn ${template === 'GEOMETRIC' ? 'active' : ''}`}
                onClick={() => setTemplate('GEOMETRIC')}
              >
                GEOMETRIC
              </button>
            </div>
          </section>



          {profile?.role === 'admin' ? (
            <div className="admin-pdt-preview-badge" style={{ fontSize: '0.75rem', color: '#8c6239', fontWeight: '700', letterSpacing: '0.1em', marginTop: '1rem', border: '1px dashed rgba(140, 98, 57, 0.3)', padding: '1rem', textAlign: 'center', width: '100%' }}>
              ADMIN PORTAL VIEW: CUSTOMIZATIONS READONLY
            </div>
          ) : (
            <button className="btn-phase-next" onClick={handleFinalizeBespoke} disabled={loading}>
              {loading ? 'SUBMITTING CUSTOM ORDER...' : 'SUBMIT CUSTOM ORDER'}
              <i className="ph ph-arrow-right"></i>
            </button>
          )}
        </div>
      </main>
    </div>
  );

  const renderSuccess = () => (
    <div className="bespoke-success-wrapper animate-fade" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '60vh', 
      textAlign: 'center', 
      padding: '2rem 1.5rem',
      maxWidth: '600px',
      margin: '0 auto',
      position: 'relative',
      zIndex: 1
    }}>
      <div style={{ 
        width: '80px', 
        height: '80px', 
        borderRadius: '50%', 
        border: '1px solid rgba(140, 98, 57, 0.3)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        marginBottom: '2rem',
        background: '#faf9f6'
      }}>
        <i className="ph ph-circle-wavy-check" style={{ fontSize: '2.5rem', color: '#8c6239' }}></i>
      </div>
      
      <h3 style={{ 
        fontFamily: 'var(--font-serif)', 
        fontSize: '2rem', 
        fontWeight: 'normal', 
        color: '#1a1a1a', 
        marginBottom: '1rem',
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      }}>
        Custom Order Compiled
      </h3>
      
      <p style={{ 
        fontSize: '0.95rem', 
        lineHeight: '1.8', 
        color: '#555', 
        marginBottom: '3rem',
        letterSpacing: '0.02em'
      }}>
        Your custom order is being reviewed. Do check the notification for more details. When the order is placed it will be shown as a notification.
      </p>
      
      <button 
        type="button" 
        className="btn-submit" 
        onClick={handleResetCustomizer}
        style={{ 
          padding: '1.25rem 4rem', 
          fontSize: '0.8rem', 
          letterSpacing: '0.2em', 
          fontWeight: '700',
          background: '#1a1a1a',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s'
        }}
      >
        CUSTOMISE AGAIN
      </button>
    </div>
  );

  return (
    <div className="bespoke-page">
      <div className="bespoke-grid-bg"></div>
      
      {step === 'intake' ? (
        renderIntake()
      ) : (
        renderSuccess()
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
          background-color: #fff;
          overflow-x: hidden;
        }

        .bespoke-grid-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        .bespoke-header {
          text-align: center;
          position: relative;
          z-index: 1;
          margin-bottom: 6rem;
        }

        .bespoke-title {
          font-size: 5rem;
          font-family: var(--font-serif);
          font-weight: 400;
          font-style: italic;
          margin: 1rem 0;
        }

        .bespoke-intro {
          max-width: 600px;
          margin: 0 auto;
          font-size: 1.1rem;
          line-height: 1.6;
          color: #666;
        }

        .bespoke-main {
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 6rem;
          padding: 0 6rem;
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

        .upload-placeholder {
          position: relative;
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          padding: 1rem;
          aspect-ratio: 1 / 1.1;
        }

        .upload-placeholder img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.3;
        }

        .upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          text-align: center;
          padding: 2rem;
        }

        .upload-overlay i {
          font-size: 2rem;
          color: #8c6239;
          border: 1px solid rgba(140, 98, 57, 0.3);
          padding: 1rem;
        }

        .upload-overlay span {
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          font-weight: 700;
          color: #999;
          max-width: 150px;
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

        .step-title, .step-label {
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

        .textarea-wrapper {
          position: relative;
        }

        textarea {
          width: 100%;
          min-height: 250px;
          border: 1px solid rgba(0,0,0,0.08);
          padding: 2rem;
          font-family: inherit;
          font-size: 0.9rem;
          line-height: 1.8;
          resize: none;
          outline: none;
          background: transparent;
        }

        .blueprint-decoration {
          position: absolute;
          bottom: -2rem;
          right: 2rem;
          width: 150px;
          height: 150px;
          border: 1px dashed rgba(140, 98, 57, 0.2);
          border-radius: 50%;
          pointer-events: none;
        }

        .blueprint-decoration::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 60px;
          height: 60px;
          border: 1px solid rgba(140, 98, 57, 0.1);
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

        /* PROCESS STYLES */
        .process-steps-nav {
          display: flex;
          justify-content: space-between;
          padding: 0 6rem;
          margin-bottom: 4rem;
          border-bottom: 1px solid rgba(140, 98, 57, 0.2);
        }

        .step-item {
          display: flex;
          align-items: baseline;
          gap: 1rem;
          padding-bottom: 1.5rem;
          opacity: 0.3;
          position: relative;
        }

        .step-item.active {
          opacity: 1;
        }

        .step-item.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 2px;
          background: #8c6239;
        }

        .step-code {
          margin-bottom: 0;
          font-size: 0.8rem;
        }

        .process-main {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          padding: 0 6rem;
          position: relative;
          z-index: 1;
        }

        .blueprint-view {
          border: 1px solid rgba(0,0,0,0.05);
          background: #fff;
          padding: 2rem;
          box-shadow: 0 20px 40px rgba(0,0,0,0.02);
        }

        .blueprint-content img {
          width: 100%;
          height: auto;
        }

        .process-controls {
          display: flex;
          flex-direction: column;
          gap: 4rem;
          padding-top: 2rem;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .template-btns {
          display: flex;
          gap: 1.5rem;
        }

        .template-btn {
          padding: 1.5rem 3rem;
          border: 1px solid rgba(0,0,0,0.1);
          background: #fff;
          font-size: 0.75rem;
          letter-spacing: 0.15em;
          font-weight: 600;
          transition: all 0.3s;
        }

        .template-btn.active {
          background: #8c6239;
          color: #fff;
          border-color: #8c6239;
        }

        .metal-swatches {
          display: flex;
          gap: 1.5rem;
        }

        .swatch {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid transparent;
          transition: all 0.3s;
        }

        .swatch.rose { background: #e0b09d; }
        .swatch.yellow { background: #e6c991; }
        .swatch.white { background: #d9d9d9; }

        .swatch.active {
          border-color: #1a1a1a;
          transform: scale(1.1);
        }

        .btn-phase-next {
          background: #8c6239;
          color: #fff;
          padding: 1.5rem 3rem;
          font-size: 0.85rem;
          letter-spacing: 0.15em;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          transition: all 0.3s;
          margin-top: 2rem;
        }

        .btn-phase-next:hover {
          background: #734d2b;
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
          background: none;
          border: none;
          cursor: pointer;
        }

        .close-btn:hover {
          color: #1a1a1a;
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

        .btn-confirm:hover {
          background: #734d2b;
        }

        .btn-confirm:disabled, .btn-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }



        @media (max-width: 1024px) {
          .bespoke-main, .process-main {
            grid-template-columns: 1fr;
          }
          .bespoke-sidebar {
            display: none;
          }
          .bespoke-title {
            font-size: 3.5rem;
          }
          .selection-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .selection-grid.geometries {
            grid-template-columns: repeat(3, 1fr);
          }
          .process-steps-nav {
            padding: 0 2rem;
          }
          .process-main {
            padding: 0 2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Bespoke;
