import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

// Comprehensive, verified standard Indian & International Ring Size specifications
// Diameters and circumferences align with Bureau of Indian Standards (BIS) & top Indian jewelers (Tanishq, CaratLane)
// Circumference = π * Diameter
export const RING_SIZES_DATA = [
  { inSize: '1',  usSize: '1.75', ukSize: 'C 1/2', diameter: 13.1, circumference: 41.2, euSize: 41 },
  { inSize: '2',  usSize: '2.0',  ukSize: 'D',     diameter: 13.3, circumference: 41.8, euSize: 42 },
  { inSize: '3',  usSize: '2.5',  ukSize: 'E',     diameter: 13.7, circumference: 43.0, euSize: 43 },
  { inSize: '4',  usSize: '3.0',  ukSize: 'F',     diameter: 13.9, circumference: 43.7, euSize: 44 },
  { inSize: '5',  usSize: '3.25', ukSize: 'F 1/2', diameter: 14.3, circumference: 44.9, euSize: 45 },
  { inSize: '6',  usSize: '3.75', ukSize: 'G 1/2', diameter: 14.7, circumference: 46.2, euSize: 46 },
  { inSize: '7',  usSize: '4.25', ukSize: 'H 1/2', diameter: 15.1, circumference: 47.4, euSize: 47 },
  { inSize: '8',  usSize: '4.5',  ukSize: 'I 1/2', diameter: 15.3, circumference: 48.1, euSize: 48 },
  { inSize: '9',  usSize: '5.0',  ukSize: 'J 1/2', diameter: 15.5, circumference: 48.7, euSize: 49 },
  { inSize: '10', usSize: '5.25', ukSize: 'K',     diameter: 15.9, circumference: 49.9, euSize: 50 },
  { inSize: '11', usSize: '5.75', ukSize: 'L',     diameter: 16.3, circumference: 51.2, euSize: 51 },
  { inSize: '12', usSize: '6.0',  ukSize: 'L 1/2', diameter: 16.5, circumference: 51.8, euSize: 52 },
  { inSize: '13', usSize: '6.5',  ukSize: 'M 1/2', diameter: 16.9, circumference: 53.1, euSize: 53 },
  { inSize: '14', usSize: '7.0',  ukSize: 'N 1/2', diameter: 17.3, circumference: 54.4, euSize: 54 },
  { inSize: '15', usSize: '7.25', ukSize: 'O',     diameter: 17.5, circumference: 55.0, euSize: 55 },
  { inSize: '16', usSize: '7.75', ukSize: 'P',     diameter: 17.9, circumference: 56.2, euSize: 56 },
  { inSize: '17', usSize: '8.0',  ukSize: 'P 1/2', diameter: 18.1, circumference: 56.9, euSize: 57 },
  { inSize: '18', usSize: '8.5',  ukSize: 'Q 1/2', diameter: 18.5, circumference: 58.1, euSize: 58 },
  { inSize: '19', usSize: '8.75', ukSize: 'R',     diameter: 18.8, circumference: 59.1, euSize: 59 },
  { inSize: '20', usSize: '9.25', ukSize: 'S',     diameter: 19.2, circumference: 60.3, euSize: 60 },
  { inSize: '21', usSize: '9.5',  ukSize: 'S 1/2', diameter: 19.4, circumference: 60.9, euSize: 61 },
  { inSize: '22', usSize: '10.0', ukSize: 'T 1/2', diameter: 19.8, circumference: 62.2, euSize: 62 },
  { inSize: '23', usSize: '10.25',ukSize: 'U',     diameter: 20.0, circumference: 62.8, euSize: 63 },
  { inSize: '24', usSize: '10.75',ukSize: 'V',     diameter: 20.4, circumference: 64.1, euSize: 64 },
  { inSize: '25', usSize: '11.0', ukSize: 'W',     diameter: 20.6, circumference: 64.7, euSize: 65 },
  { inSize: '26', usSize: '11.5', ukSize: 'W 1/2', diameter: 21.0, circumference: 66.0, euSize: 66 },
  { inSize: '27', usSize: '11.75',ukSize: 'X',     diameter: 21.2, circumference: 66.6, euSize: 67 },
  { inSize: '28', usSize: '12.25',ukSize: 'Y',     diameter: 21.6, circumference: 67.9, euSize: 68 },
  { inSize: '29', usSize: '12.75',ukSize: 'Z',     diameter: 22.0, circumference: 69.1, euSize: 69 },
  { inSize: '30', usSize: '13.0', ukSize: 'Z+1',   diameter: 22.3, circumference: 70.1, euSize: 70 }
];

// ISO/IEC 7810 ID-1 standard credit card dimensions (universal across bank cards, licenses, PAN/Aadhaar)
const CARD_LONG_EDGE_MM = 85.60;
const CARD_SHORT_EDGE_MM = 53.98;

export const getDeviceCategory = (width = typeof window !== 'undefined' ? window.innerWidth : 1200) => {
  if (width < 640) return 'mobile';
  if (width <= 1024) return 'tablet';
  return 'desktop';
};

export const getDeviceDefaultPxPerMm = (category) => {
  switch (category) {
    case 'mobile':
      // Average 390-412px smartphone spanning ~65-68mm width = ~5.95 px/mm
      return 5.95;
    case 'tablet':
      // Average 768-820px tablet spanning ~160mm width = ~4.85 px/mm
      return 4.85;
    case 'desktop':
    default:
      // Standard 14"-15.6" laptop at 125% OS scaling = ~4.60 px/mm
      return 4.60;
  }
};

// Device-aware calibration retriever to guarantee mobile, tablet, and desktop maintain their independent physical scales
export const getActivePxPerMmInfo = () => {
  if (typeof window === 'undefined') return { pxPerMm: 4.60, isCalibrated: false, category: 'desktop' };
  
  const category = getDeviceCategory(window.innerWidth);
  
  try {
    // 1. Check device-specific calibration key
    const devSaved = localStorage.getItem(`roseann_ring_sizer_px_per_mm_${category}`);
    if (devSaved && !isNaN(Number(devSaved))) {
      const val = Number(devSaved);
      if (val >= 2.5 && val <= 12.0) {
        return { pxPerMm: val, isCalibrated: true, category };
      }
    }

    // 2. Fallback to generic calibration key ONLY if value is in plausible range for this device category
    const genericSaved = localStorage.getItem('roseann_ring_sizer_px_per_mm');
    if (genericSaved && !isNaN(Number(genericSaved))) {
      const val = Number(genericSaved);
      if (category === 'mobile' && val >= 5.2 && val <= 7.5) {
        return { pxPerMm: val, isCalibrated: true, category };
      }
      if (category === 'tablet' && val >= 4.4 && val <= 5.5) {
        return { pxPerMm: val, isCalibrated: true, category };
      }
      if (category === 'desktop' && val >= 3.6 && val <= 5.0) {
        return { pxPerMm: val, isCalibrated: true, category };
      }
    }
  } catch {
    // ignore localStorage errors
  }

  return { pxPerMm: getDeviceDefaultPxPerMm(category), isCalibrated: false, category };
};

export default function RingSizerModal({ isOpen, onClose, onSelectSize, initialSize = '14' }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('circle_matcher'); // 'circle_matcher' | 'chart' | 'paper_method'
  
  // Selected ring index (defaults to Size 14 / Indian 14)
  const defaultIdx = RING_SIZES_DATA.findIndex(s => s.inSize === String(initialSize));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx >= 0 ? defaultIdx : 13);
  const [searchFilter, setSearchFilter] = useState('');

  // Physical screen calibration state (device-aware pixels per millimeter)
  const [deviceCategory, setDeviceCategory] = useState(() => getDeviceCategory(typeof window !== 'undefined' ? window.innerWidth : 1200));
  const [pxPerMm, setPxPerMm] = useState(() => getActivePxPerMmInfo().pxPerMm);
  const [isCalibrated, setIsCalibrated] = useState(() => getActivePxPerMmInfo().isCalibrated);
  
  // Calibration view mode: 'card_short' (vertical, mobile friendly: 54mm) | 'card_long' (horizontal: 85.6mm) | 'ruler' (50mm)
  const [calibrationMode, setCalibrationMode] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 640 ? 'card_short' : 'card_long'));
  const [showCalibrationView, setShowCalibrationView] = useState(false);
  const [calibrationGuidePx, setCalibrationGuidePx] = useState(() => {
    const info = getActivePxPerMmInfo();
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const refMm = isMobile ? CARD_SHORT_EDGE_MM : CARD_LONG_EDGE_MM;
    return Math.round(refMm * info.pxPerMm);
  });

  // Direct manual MM input in matcher
  const [manualMmInput, setManualMmInput] = useState('');
  
  // Paper strip calculator input
  const [paperMmInput, setPaperMmInput] = useState('');
  const [paperMatchResult, setPaperMatchResult] = useState(null);

  // Sync with device profile on resize/orientation change
  const handleWindowResize = useCallback(() => {
    if (typeof window === 'undefined') return;
    const currentCat = getDeviceCategory(window.innerWidth);
    setDeviceCategory(currentCat);
    
    const info = getActivePxPerMmInfo();
    setPxPerMm(info.pxPerMm);
    setIsCalibrated(info.isCalibrated);
  }, []);

  useEffect(() => {
    setMounted(true);
    handleWindowResize();
    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('orientationchange', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('orientationchange', handleWindowResize);
    };
  }, [handleWindowResize]);

  // Sync initialSize if changed externally
  useEffect(() => {
    if (initialSize) {
      const idx = RING_SIZES_DATA.findIndex(s => s.inSize === String(initialSize));
      if (idx >= 0) setSelectedIdx(idx);
    }
  }, [initialSize]);

  // Lock background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const currentSize = RING_SIZES_DATA[selectedIdx] || RING_SIZES_DATA[13];
  
  // Physically accurate circle diameter in pixels, scaled by true calibrated screen density
  // Using content-box so the inner diameter matches currentSize.diameter exactly
  const circleDiameterPx = Math.max(20, Math.round(currentSize.diameter * pxPerMm));

  const filteredSizes = RING_SIZES_DATA.filter(s => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      s.inSize.includes(q) ||
      s.usSize.toLowerCase().includes(q) ||
      s.ukSize.toLowerCase().includes(q) ||
      String(s.diameter).includes(q) ||
      String(s.circumference).includes(q)
    );
  });

  const handleApplySize = () => {
    if (onSelectSize) {
      onSelectSize(currentSize.inSize, currentSize);
    }
    onClose();
  };

  // Adjust ring size diameter by small millimeter increment
  const handleNudgeDiameter = (delta) => {
    const targetDia = currentSize.diameter + delta;
    let closest = RING_SIZES_DATA[0];
    let minDiff = Math.abs(closest.diameter - targetDia);
    RING_SIZES_DATA.forEach((s) => {
      const diff = Math.abs(s.diameter - targetDia);
      if (diff < minDiff) {
        minDiff = diff;
        closest = s;
      }
    });
    const idx = RING_SIZES_DATA.findIndex(s => s.inSize === closest.inSize);
    if (idx >= 0) setSelectedIdx(idx);
  };

  // Direct MM lookup
  const handleManualMmSubmit = (e) => {
    if (e) e.preventDefault();
    const val = parseFloat(manualMmInput);
    if (isNaN(val) || val <= 0) return;

    let closest = RING_SIZES_DATA[0];
    let minDiff = Math.abs(closest.diameter - val);
    RING_SIZES_DATA.forEach((s) => {
      const diff = Math.abs(s.diameter - val);
      if (diff < minDiff) {
        minDiff = diff;
        closest = s;
      }
    });
    const idx = RING_SIZES_DATA.findIndex(s => s.inSize === closest.inSize);
    if (idx >= 0) {
      setSelectedIdx(idx);
      setManualMmInput('');
    }
  };

  // Calibration target reference dimension in mm based on selected mode
  const getReferenceMm = () => {
    if (calibrationMode === 'card_short') return CARD_SHORT_EDGE_MM; // 53.98mm (fits phones easily)
    if (calibrationMode === 'ruler') return 50.0; // 50mm ruler bar
    return CARD_LONG_EDGE_MM; // 85.60mm (tablets/desktops)
  };

  // Switch calibration mode
  const handleSelectCalibrationMode = (mode) => {
    setCalibrationMode(mode);
    const refMm = mode === 'card_short' ? CARD_SHORT_EDGE_MM : (mode === 'ruler' ? 50.0 : CARD_LONG_EDGE_MM);
    setCalibrationGuidePx(Math.round(refMm * pxPerMm));
  };

  // Quick preset apply
  const handleApplyPreset = (presetCategory) => {
    const presetPx = getDeviceDefaultPxPerMm(presetCategory);
    setPxPerMm(presetPx);
    const refMm = getReferenceMm();
    setCalibrationGuidePx(Math.round(refMm * presetPx));
    try {
      localStorage.setItem(`roseann_ring_sizer_px_per_mm_${deviceCategory}`, presetPx.toFixed(4));
    } catch {
      // ignore
    }
    setIsCalibrated(true);
  };

  // Card calibration change
  const handleCalibrationGuideChange = (newPx) => {
    const clampedPx = Math.max(140, Math.min(650, newPx));
    setCalibrationGuidePx(clampedPx);
    const refMm = getReferenceMm();
    const newPxPerMm = clampedPx / refMm;
    setPxPerMm(newPxPerMm);
  };

  const handleSaveCalibration = () => {
    const refMm = getReferenceMm();
    const calculatedPxPerMm = calibrationGuidePx / refMm;
    try {
      localStorage.setItem(`roseann_ring_sizer_px_per_mm_${deviceCategory}`, calculatedPxPerMm.toFixed(4));
      localStorage.setItem('roseann_ring_sizer_px_per_mm', calculatedPxPerMm.toFixed(4));
    } catch {
      // ignore
    }
    setPxPerMm(calculatedPxPerMm);
    setIsCalibrated(true);
    setShowCalibrationView(false);
  };

  const handleResetCalibration = () => {
    try {
      localStorage.removeItem(`roseann_ring_sizer_px_per_mm_${deviceCategory}`);
      localStorage.removeItem('roseann_ring_sizer_px_per_mm');
    } catch {
      // ignore
    }
    const def = getDeviceDefaultPxPerMm(deviceCategory);
    setPxPerMm(def);
    const refMm = getReferenceMm();
    setCalibrationGuidePx(Math.round(refMm * def));
    setIsCalibrated(false);
  };

  // Paper strip calculation
  const handlePaperStripCalculate = (e) => {
    if (e) e.preventDefault();
    const circ = parseFloat(paperMmInput);
    if (isNaN(circ) || circ <= 0) {
      setPaperMatchResult(null);
      return;
    }

    let closest = RING_SIZES_DATA[0];
    let minDiff = Math.abs(closest.circumference - circ);
    RING_SIZES_DATA.forEach((s) => {
      const diff = Math.abs(s.circumference - circ);
      if (diff < minDiff) {
        minDiff = diff;
        closest = s;
      }
    });
    setPaperMatchResult(closest);
  };

  const modalElement = (
    <div 
      className="ring-sizer-backdrop"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999999,
        padding: '0.8rem',
        boxSizing: 'border-box'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="ring-sizer-modal"
        style={{
          background: '#ffffff',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 30px 100px rgba(0,0,0,0.6)',
          border: '1px solid rgba(140, 98, 57, 0.35)',
          borderRadius: '4px',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 10000000,
          margin: 'auto'
        }}
      >
        {/* Header */}
        <header 
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            background: '#faf9f6'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
                ROSEANN PRECISION INSTRUMENT
              </span>
              <span style={{ 
                fontSize: '0.55rem', 
                fontWeight: '700', 
                padding: '0.15rem 0.45rem', 
                borderRadius: '10px', 
                background: isCalibrated ? '#e6f4ea' : '#fff3e0', 
                color: isCalibrated ? '#137333' : '#b06000' 
              }}>
                {isCalibrated ? '✓ 1:1 CALIBRATED' : `${deviceCategory.toUpperCase()} PRESET READY`}
              </span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: '400', margin: '0.15rem 0 0 0', color: '#1a1a1a' }}>
              Interactive Ring Sizer
            </h3>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            aria-label="Close Ring Sizer"
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.5rem',
              color: '#888',
              cursor: 'pointer',
              lineHeight: 1,
              padding: '0.3rem',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#1a1a1a'}
            onMouseLeave={(e) => e.target.style.color = '#888'}
          >
            ×
          </button>
        </header>

        {/* Calibration Status Bar */}
        <div 
          style={{
            background: isCalibrated ? 'rgba(19, 115, 51, 0.05)' : '#fff8ed',
            borderBottom: '1px solid rgba(140, 98, 57, 0.15)',
            padding: '0.55rem 1.4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.72rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: isCalibrated ? '#137333' : '#7c4a03' }}>
            <i className={isCalibrated ? 'ph ph-check-circle' : 'ph ph-sliders'} style={{ fontSize: '1rem', flexShrink: 0 }}></i>
            <span>
              {isCalibrated ? (
                <>Screen calibrated for <strong>1:1 physical millimeter scale</strong> ({pxPerMm.toFixed(2)} px/mm on {deviceCategory}).</>
              ) : (
                <>Calibrate with any card to verify 1:1 physical size on your {deviceCategory}.</>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowCalibrationView(!showCalibrationView)}
            style={{
              background: showCalibrationView ? '#1a1a1a' : '#8c6239',
              color: '#fff',
              border: 'none',
              padding: '0.35rem 0.8rem',
              fontSize: '0.66rem',
              fontWeight: '700',
              letterSpacing: '0.06em',
              borderRadius: '2px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <i className="ph ph-credit-card"></i>
            {showCalibrationView ? 'RETURN TO RING SIZER' : (isCalibrated ? 'RE-CALIBRATE' : 'CALIBRATE SCREEN')}
          </button>
        </div>

        {/* DEDICATED SCREEN CALIBRATION VIEW */}
        {showCalibrationView ? (
          <div 
            style={{
              flex: 1,
              overflowY: 'auto',
              background: '#faf9f6',
              padding: '1.4rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: '560px', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.12em', color: '#8c6239', textTransform: 'uppercase' }}>
                DEVICE-SPECIFIC 1:1 CALIBRATION ({deviceCategory.toUpperCase()})
              </span>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', margin: '0.2rem 0 0.3rem 0', color: '#1a1a1a' }}>
                Select Calibration Method
              </h4>
              <p style={{ fontSize: '0.78rem', color: '#555', margin: 0, lineHeight: '1.5' }}>
                Screen sizes vary between phones, tablets, and computers. Calibrating locks the physical millimeter scale for this specific screen so rings appear at <strong>100% true life-size</strong>.
              </p>
            </div>

            {/* Mode Selector Tabs */}
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => handleSelectCalibrationMode('card_short')}
                style={{
                  background: calibrationMode === 'card_short' ? '#8c6239' : '#fff',
                  color: calibrationMode === 'card_short' ? '#fff' : '#444',
                  border: '1px solid ' + (calibrationMode === 'card_short' ? '#8c6239' : '#ccc'),
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                💳 Card Short Edge (54 mm) — Best on Phones
              </button>
              <button
                type="button"
                onClick={() => handleSelectCalibrationMode('card_long')}
                style={{
                  background: calibrationMode === 'card_long' ? '#8c6239' : '#fff',
                  color: calibrationMode === 'card_long' ? '#fff' : '#444',
                  border: '1px solid ' + (calibrationMode === 'card_long' ? '#8c6239' : '#ccc'),
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                💳 Card Long Edge (85.6 mm) — Tablets / Laptops
              </button>
              <button
                type="button"
                onClick={() => handleSelectCalibrationMode('ruler')}
                style={{
                  background: calibrationMode === 'ruler' ? '#8c6239' : '#fff',
                  color: calibrationMode === 'ruler' ? '#fff' : '#444',
                  border: '1px solid ' + (calibrationMode === 'ruler' ? '#8c6239' : '#ccc'),
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                📏 50 mm Ruler Check
              </button>
            </div>

            {/* Interactive Alignment Guide Box */}
            <div
              style={{
                width: `${calibrationGuidePx}px`,
                height: calibrationMode === 'ruler' ? '28px' : `${Math.round(calibrationGuidePx * (calibrationMode === 'card_short' ? (CARD_LONG_EDGE_MM / CARD_SHORT_EDGE_MM) : (CARD_SHORT_EDGE_MM / CARD_LONG_EDGE_MM)))}px`,
                maxWidth: '92%',
                border: '2px solid #8c6239',
                borderRadius: calibrationMode === 'ruler' ? '2px' : '10px',
                background: calibrationMode === 'ruler' ? '#1a1a1a' : 'linear-gradient(135deg, rgba(140,98,57,0.12) 0%, rgba(26,26,26,0.05) 100%)',
                boxShadow: '0 8px 30px rgba(140,98,57,0.22)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: calibrationMode === 'ruler' ? '0 0.6rem' : '0.6rem 0.8rem',
                boxSizing: 'border-box',
                position: 'relative',
                transition: 'width 0.05s ease, height 0.05s ease',
                margin: '0.5rem 0 1rem 0',
                color: calibrationMode === 'ruler' ? '#c5a059' : '#1a1a1a'
              }}
            >
              {calibrationMode === 'ruler' ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%', fontSize: '0.65rem', fontWeight: '700' }}>
                  <span>0 mm</span>
                  <span>25 mm</span>
                  <span>50 mm (5 cm)</span>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ 
                      width: '26px', 
                      height: '20px', 
                      background: 'linear-gradient(135deg, #d4af37, #aa7c11)', 
                      borderRadius: '4px',
                      border: '1px solid rgba(0,0,0,0.2)' 
                    }} />
                    <span style={{ fontSize: '0.6rem', fontWeight: '700', letterSpacing: '0.08em', color: '#8c6239' }}>
                      {calibrationMode === 'card_short' ? 'CARD SHORT EDGE: 54.0 mm' : 'CARD LONG EDGE: 85.6 mm'}
                    </span>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: '800', color: '#1a1a1a', letterSpacing: '0.05em' }}>
                      PLACE REAL PLASTIC CARD HERE
                    </span>
                    <div style={{ fontSize: '0.62rem', color: '#666', marginTop: '0.1rem' }}>
                      Width: {calibrationGuidePx}px • Calibrated: {pxPerMm.toFixed(2)} px/mm
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.55rem', color: '#888' }}>
                    <span>◀ ALIGN LEFT</span>
                    <span>ALIGN RIGHT ▶</span>
                  </div>
                </>
              )}
            </div>

            {/* Slider & Micro Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', width: '100%', maxWidth: '380px', marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() => handleCalibrationGuideChange(calibrationGuidePx - 2)}
                style={{
                  background: '#fff',
                  border: '1px solid #ccc',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  fontWeight: '700',
                  borderRadius: '2px'
                }}
                title="Shrink guide"
              >
                −
              </button>
              <input
                type="range"
                min="160"
                max="560"
                value={calibrationGuidePx}
                onChange={(e) => handleCalibrationGuideChange(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#8c6239', cursor: 'pointer' }}
              />
              <button
                type="button"
                onClick={() => handleCalibrationGuideChange(calibrationGuidePx + 2)}
                style={{
                  background: '#fff',
                  border: '1px solid #ccc',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  fontWeight: '700',
                  borderRadius: '2px'
                }}
                title="Enlarge guide"
              >
                +
              </button>
            </div>

            {/* Quick One-Tap Device Presets */}
            <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
              <span style={{ fontSize: '0.62rem', color: '#777', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '0.4rem' }}>
                OR QUICK ONE-TAP DEVICE PRESETS:
              </span>
              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('mobile')}
                  style={{
                    background: '#fff',
                    border: '1px solid #ccc',
                    padding: '0.3rem 0.6rem',
                    fontSize: '0.65rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    borderRadius: '2px'
                  }}
                >
                  📱 Phone Preset (5.95 px/mm)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('tablet')}
                  style={{
                    background: '#fff',
                    border: '1px solid #ccc',
                    padding: '0.3rem 0.6rem',
                    fontSize: '0.65rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    borderRadius: '2px'
                  }}
                >
                  💻 Tablet Preset (4.85 px/mm)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('desktop')}
                  style={{
                    background: '#fff',
                    border: '1px solid #ccc',
                    padding: '0.3rem 0.6rem',
                    fontSize: '0.65rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    borderRadius: '2px'
                  }}
                >
                  🖥️ Laptop Preset (4.60 px/mm)
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={handleSaveCalibration}
                style={{
                  background: '#8c6239',
                  color: '#fff',
                  border: 'none',
                  padding: '0.65rem 1.6rem',
                  fontSize: '0.74rem',
                  fontWeight: '700',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  borderRadius: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                <i className="ph ph-check"></i> SAVE & LOCK THIS SCALE
              </button>
              <button
                type="button"
                onClick={handleResetCalibration}
                style={{
                  background: 'transparent',
                  border: '1px solid #ccc',
                  color: '#666',
                  padding: '0.65rem 1.2rem',
                  fontSize: '0.72rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  borderRadius: '2px'
                }}
              >
                RESET TO {deviceCategory.toUpperCase()} DEFAULT
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Tab Navigation */}
            <nav 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                borderBottom: '1px solid rgba(0,0,0,0.08)',
                background: '#fff'
              }}
            >
              {[
                { id: 'circle_matcher', label: '1. Match Ring On Screen', icon: 'ph-circle' },
                { id: 'chart', label: '2. Conversion Matrix', icon: 'ph-table' },
                { id: 'paper_method', label: '3. Finger Measurement', icon: 'ph-ruler' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    border: 'none',
                    background: activeTab === tab.id ? '#1a1a1a' : '#faf9f6',
                    color: activeTab === tab.id ? '#fff' : '#666',
                    padding: '0.75rem 0.4rem',
                    fontSize: '0.68rem',
                    fontWeight: '700',
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    transition: 'all 0.2s',
                    borderRight: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  <i className={`ph ${tab.icon}`} style={{ fontSize: '0.9rem' }}></i>
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Modal Scrollable Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.2rem 1.4rem' }}>
              
              {/* TAB 1: DIRECT RING MATCHER */}
              {activeTab === 'circle_matcher' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Compact Header Hint */}
                  <div style={{ background: '#faf9f6', border: '1px solid rgba(140,98,57,0.2)', padding: '0.65rem 1rem', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '0.74rem', color: '#555', lineHeight: '1.4' }}>
                      Place ring on the circle below. The gold boundary line must touch the <strong>inside inner edge</strong> of your band.
                    </div>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#8c6239' }}>
                      {isCalibrated ? '✓ 1:1 Physical Scale' : `${deviceCategory.toUpperCase()} Scale`}
                    </div>
                  </div>

                  {/* Main Sizing Area: Circle & Controls */}
                  <div 
                    style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'minmax(220px, 1fr) minmax(260px, 1.2fr)', 
                      gap: '1.2rem',
                      alignItems: 'center',
                      background: '#fff',
                      border: '1px solid rgba(0,0,0,0.08)',
                      padding: '1.2rem',
                      borderRadius: '2px'
                    }}
                    className="ring-matcher-grid"
                  >
                    
                    {/* LEFT COLUMN: THE VISUAL RING CIRCLE */}
                    <div 
                      style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        background: 'radial-gradient(circle, rgba(140,98,57,0.04) 0%, rgba(255,255,255,0.01) 70%)',
                        padding: '1rem',
                        borderRadius: '4px',
                        minHeight: '220px',
                        border: '1px dashed rgba(140,98,57,0.18)'
                      }}
                    >
                      {/* Calibrated Physical Circle Container (Guaranteed non-shrinking & true circular aspect-ratio) */}
                      <div
                        style={{
                          width: `${circleDiameterPx}px`,
                          height: `${circleDiameterPx}px`,
                          minWidth: `${circleDiameterPx}px`,
                          minHeight: `${circleDiameterPx}px`,
                          maxWidth: `${circleDiameterPx}px`,
                          maxHeight: `${circleDiameterPx}px`,
                          aspectRatio: '1 / 1',
                          flexShrink: 0,
                          borderRadius: '50%',
                          border: '3px solid #8c6239',
                          background: 'radial-gradient(circle, rgba(140,98,57,0.1) 0%, rgba(255,255,255,0.02) 80%)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'width 0.1s ease, height 0.1s ease',
                          boxShadow: '0 0 25px rgba(140,98,57,0.25), inset 0 0 15px rgba(140,98,57,0.08)',
                          position: 'relative',
                          boxSizing: 'content-box'
                        }}
                      >
                        {/* Centering Crosshair Guides */}
                        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '1px', background: 'rgba(140,98,57,0.25)', pointerEvents: 'none' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: '1px', background: 'rgba(140,98,57,0.25)', pointerEvents: 'none' }} />

                        {/* Inner Content Label */}
                        <div style={{ textAlign: 'center', zIndex: 1, padding: '0.1rem' }}>
                          <span style={{ 
                            fontSize: circleDiameterPx > 75 ? '0.88rem' : '0.72rem', 
                            fontWeight: '800', 
                            color: '#8c6239', 
                            display: 'block',
                            lineHeight: 1.1
                          }}>
                            {currentSize.diameter} mm
                          </span>
                          {circleDiameterPx > 60 && (
                            <span style={{ 
                              fontSize: '0.52rem', 
                              color: '#555', 
                              textTransform: 'uppercase', 
                              letterSpacing: '0.04em',
                              display: 'block',
                              marginTop: '0.1rem'
                            }}>
                              Size {currentSize.inSize}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Micro-adjustment Nudge Buttons */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.9rem' }}>
                        <button
                          type="button"
                          onClick={() => handleNudgeDiameter(-0.2)}
                          style={{
                            background: '#faf9f6',
                            border: '1px solid #ccc',
                            padding: '0.25rem 0.55rem',
                            fontSize: '0.68rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                          title="Decrease diameter"
                        >
                          − 0.2mm
                        </button>
                        <span style={{ fontSize: '0.62rem', color: '#888', fontStyle: 'italic' }}>
                          Fine-tune
                        </span>
                        <button
                          type="button"
                          onClick={() => handleNudgeDiameter(0.2)}
                          style={{
                            background: '#faf9f6',
                            border: '1px solid #ccc',
                            padding: '0.25rem 0.55rem',
                            fontSize: '0.68rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                          title="Increase diameter"
                        >
                          + 0.2mm
                        </button>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: SLIDER, QUICK CHIPS & DIRECT MM */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      
                      {/* Active Size Title */}
                      <div>
                        <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
                          ACTIVE MEASUREMENT
                        </span>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ color: '#8c6239', fontSize: '1.35rem', fontWeight: '800' }}>
                            Indian Size {currentSize.inSize}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#666' }}>
                            (US {currentSize.usSize} • UK {currentSize.ukSize})
                          </span>
                        </div>
                      </div>

                      {/* Slider */}
                      <div>
                        <input
                          type="range"
                          min="0"
                          max={RING_SIZES_DATA.length - 1}
                          value={selectedIdx}
                          onChange={(e) => setSelectedIdx(Number(e.target.value))}
                          style={{
                            width: '100%',
                            accentColor: '#8c6239',
                            cursor: 'pointer',
                            marginBottom: '0.3rem'
                          }}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: '#888' }}>
                          <span>Size 1 (13.1mm)</span>
                          <span>Size 14 (17.3mm)</span>
                          <span>Size 30 (22.3mm)</span>
                        </div>
                      </div>

                      {/* Quick Size Jump Buttons */}
                      <div>
                        <span style={{ fontSize: '0.58rem', color: '#888', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '0.3rem' }}>
                          POPULAR INDIAN SIZES
                        </span>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          {['8', '10', '12', '14', '16', '18', '20', '22', '24'].map(sz => {
                            const idx = RING_SIZES_DATA.findIndex(s => s.inSize === sz);
                            const isCurrent = currentSize.inSize === sz;
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => idx >= 0 && setSelectedIdx(idx)}
                                style={{
                                  border: isCurrent ? '1px solid #8c6239' : '1px solid #e0e0e0',
                                  background: isCurrent ? '#8c6239' : '#faf9f6',
                                  color: isCurrent ? '#fff' : '#444',
                                  padding: '0.22rem 0.48rem',
                                  fontSize: '0.66rem',
                                  fontWeight: '700',
                                  cursor: 'pointer',
                                  borderRadius: '2px',
                                  transition: 'all 0.15s'
                                }}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Direct Millimeter Input */}
                      <form 
                        onSubmit={handleManualMmSubmit}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          background: '#faf9f6',
                          padding: '0.45rem 0.65rem',
                          borderRadius: '2px',
                          border: '1px solid rgba(0,0,0,0.08)',
                          fontSize: '0.7rem'
                        }}
                      >
                        <span style={{ color: '#666', fontWeight: '600' }}>Ruler mm:</span>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="17.3"
                          value={manualMmInput}
                          onChange={(e) => setManualMmInput(e.target.value)}
                          style={{
                            width: '65px',
                            padding: '0.3rem 0.4rem',
                            border: '1px solid #ccc',
                            borderRadius: '2px',
                            fontSize: '0.72rem',
                            textAlign: 'center'
                          }}
                        />
                        <button
                          type="submit"
                          style={{
                            background: '#1a1a1a',
                            color: '#fff',
                            border: 'none',
                            padding: '0.3rem 0.65rem',
                            fontSize: '0.65rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                        >
                          MATCH
                        </button>
                      </form>

                    </div>
                  </div>

                  {/* Specs Matrix Bar */}
                  <div 
                    style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(4, 1fr)', 
                      gap: '0.5rem', 
                      background: '#faf9f6',
                      padding: '0.75rem',
                      border: '1px solid rgba(0,0,0,0.05)',
                      borderRadius: '2px'
                    }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>INDIAN</span>
                      <strong style={{ fontSize: '1rem', color: '#8c6239' }}>Size {currentSize.inSize}</strong>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>US / CAN</span>
                      <strong style={{ fontSize: '1rem', color: '#1a1a1a' }}>{currentSize.usSize}</strong>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>UK / AUS</span>
                      <strong style={{ fontSize: '1rem', color: '#1a1a1a' }}>{currentSize.ukSize}</strong>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>CIRCUMFERENCE</span>
                      <strong style={{ fontSize: '0.95rem', color: '#1a1a1a' }}>{currentSize.circumference} mm</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SIZE MATRIX & CONVERSION CHART */}
              {activeTab === 'chart' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', gap: '1rem', flexWrap: 'wrap' }}>
                    <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>
                      Tap any row to select your size and transfer directly to your order specifications.
                    </p>
                    <input
                      type="text"
                      placeholder="Filter size, mm..."
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      style={{
                        padding: '0.4rem 0.75rem',
                        fontSize: '0.72rem',
                        border: '1px solid rgba(0,0,0,0.15)',
                        outline: 'none',
                        borderRadius: '2px',
                        width: '130px'
                      }}
                    />
                  </div>

                  <div style={{ maxHeight: '350px', overflowY: 'auto', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '2px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                      <thead style={{ position: 'sticky', top: 0, background: '#1a1a1a', color: '#fff', zIndex: 2 }}>
                        <tr>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>INDIAN (IN)</th>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>US / CAN</th>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>UK / AUS</th>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>DIAMETER</th>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>CIRCUMFERENCE</th>
                          <th style={{ padding: '0.65rem 0.7rem', textAlign: 'center', fontSize: '0.62rem', letterSpacing: '0.08em' }}>SELECT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSizes.map((size) => {
                          const isSel = currentSize.inSize === size.inSize;
                          return (
                            <tr
                              key={size.inSize}
                              onClick={() => {
                                const idx = RING_SIZES_DATA.findIndex(s => s.inSize === size.inSize);
                                if (idx >= 0) setSelectedIdx(idx);
                              }}
                              style={{
                                background: isSel ? 'rgba(140,98,57,0.1)' : 'transparent',
                                cursor: 'pointer',
                                borderBottom: '1px solid rgba(0,0,0,0.05)',
                                transition: 'background 0.15s'
                              }}
                            >
                              <td style={{ padding: '0.6rem 0.7rem', fontWeight: '800', color: isSel ? '#8c6239' : '#1a1a1a' }}>
                                Size {size.inSize}
                              </td>
                              <td style={{ padding: '0.6rem 0.7rem' }}>{size.usSize}</td>
                              <td style={{ padding: '0.6rem 0.7rem' }}>{size.ukSize}</td>
                              <td style={{ padding: '0.6rem 0.7rem' }}>{size.diameter} mm</td>
                              <td style={{ padding: '0.6rem 0.7rem' }}>{size.circumference} mm</td>
                              <td style={{ padding: '0.6rem 0.7rem', textAlign: 'center' }}>
                                {isSel ? (
                                  <span style={{ fontSize: '0.62rem', fontWeight: '800', color: '#8c6239' }}>ACTIVE</span>
                                ) : (
                                  <span style={{ fontSize: '0.62rem', color: '#888' }}>CHOOSE</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: PAPER STRIP METHOD */}
              {activeTab === 'paper_method' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                  <div style={{ background: '#faf9f6', border: '1px solid rgba(140,98,57,0.2)', padding: '1.2rem', borderRadius: '2px' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase' }}>
                      MEASURING WITH A STRIP OF PAPER OR RIBBON
                    </span>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.8rem', color: '#444', lineHeight: '1.6', marginTop: '0.6rem' }}>
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>1</span>
                        <div>Cut a thin strip of paper or non-stretchy ribbon approx. 100 mm long and 5 mm wide.</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>2</span>
                        <div>Wrap snugly around the base of your intended finger, making sure it slides comfortably over the knuckle.</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>3</span>
                        <div>With a fine pen, mark the exact overlapping point where the paper meets.</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>4</span>
                        <div>Lay the strip flat against a millimeter ruler to measure total length in millimeters. This is your <strong>Circumference</strong>.</div>
                      </div>
                    </div>
                  </div>

                  {/* Instant Paper Strip Circumference Calculator */}
                  <div style={{ background: '#fff', border: '1px solid rgba(140,98,57,0.3)', padding: '1.2rem', borderRadius: '2px' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
                      INSTANT CIRCUMFERENCE CONVERTER
                    </span>
                    <p style={{ fontSize: '0.75rem', color: '#666', margin: '0 0 0.8rem 0' }}>
                      Enter the millimeter length from your paper strip below to find your exact Indian ring size:
                    </p>

                    <form onSubmit={handlePaperStripCalculate} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="54.4"
                          value={paperMmInput}
                          onChange={(e) => setPaperMmInput(e.target.value)}
                          style={{
                            padding: '0.5rem 0.8rem',
                            border: '1px solid #1a1a1a',
                            fontSize: '0.85rem',
                            width: '100px',
                            borderRadius: '2px'
                          }}
                        />
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#666' }}>mm</span>
                      </div>
                      <button
                        type="submit"
                        style={{
                          background: '#1a1a1a',
                          color: '#fff',
                          border: 'none',
                          padding: '0.55rem 1.2rem',
                          fontSize: '0.72rem',
                          fontWeight: '700',
                          letterSpacing: '0.08em',
                          cursor: 'pointer',
                          borderRadius: '2px'
                        }}
                      >
                        CALCULATE SIZE
                      </button>
                    </form>

                    {paperMatchResult && (
                      <div style={{ marginTop: '1rem', background: '#faf9f6', border: '1px solid rgba(140,98,57,0.2)', padding: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem' }}>
                        <div>
                          <span style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>RECOMMENDED FIT:</span>
                          <strong style={{ fontSize: '1.1rem', color: '#8c6239' }}>Indian Size {paperMatchResult.inSize}</strong>
                          <span style={{ fontSize: '0.72rem', color: '#555', marginLeft: '0.5rem' }}>
                            (US {paperMatchResult.usSize} • {paperMatchResult.diameter} mm Diameter • {paperMatchResult.circumference} mm Circ)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const idx = RING_SIZES_DATA.findIndex(s => s.inSize === paperMatchResult.inSize);
                            if (idx >= 0) {
                              setSelectedIdx(idx);
                              setActiveTab('circle_matcher');
                            }
                          }}
                          style={{
                            background: '#8c6239',
                            color: '#fff',
                            border: 'none',
                            padding: '0.45rem 1rem',
                            fontSize: '0.68rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            borderRadius: '2px'
                          }}
                        >
                          APPLY THIS SIZE
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Atelier Sizing Tips */}
                  <div style={{ background: '#faf9f6', border: '1px solid rgba(0,0,0,0.06)', padding: '1rem', borderRadius: '2px' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.1em', color: '#1a1a1a', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
                      ATELIER FITTING ADVICE
                    </span>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.75rem', color: '#666', lineHeight: '1.6' }}>
                      <li>Measure towards the evening when hands are at normal ambient room temperature.</li>
                      <li>For wider architectural bands (4mm or broader), we recommend choosing <strong>half a size larger</strong>.</li>
                      <li>Our Master Goldsmith can accommodate custom micro-sizing (e.g. 13.5 or 14.25) directly on WhatsApp quote confirmation.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Footer Actions */}
        <footer 
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.9rem 1.4rem',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            background: '#faf9f6',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#888', textTransform: 'uppercase' }}>SELECTED:</span>
            <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#8c6239' }}>
              Indian Size {currentSize.inSize} (US {currentSize.usSize} • {currentSize.diameter}mm Dia)
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.8rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#666',
                fontSize: '0.72rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                padding: '0.5rem 0.9rem'
              }}
            >
              CLOSE
            </button>
            <button
              type="button"
              onClick={handleApplySize}
              style={{
                background: '#1a1a1a',
                color: '#fff',
                border: 'none',
                padding: '0.65rem 1.5rem',
                fontSize: '0.72rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                borderRadius: '2px',
                transition: 'background 0.2s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
              onMouseEnter={(e) => e.target.style.background = '#8c6239'}
              onMouseLeave={(e) => e.target.style.background = '#1a1a1a'}
            >
              CONFIRM SIZE {currentSize.inSize}
            </button>
          </div>
        </footer>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .ring-matcher-grid {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
            padding: 1rem !important;
          }
        }
      `}</style>
    </div>
  );

  return createPortal(modalElement, document.body);
}
