import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

export const RING_SIZES_DATA = [
  { inSize: '6', usSize: '3.75', ukSize: 'G 1/2', diameter: 14.7, circumference: 46.2 },
  { inSize: '7', usSize: '4.25', ukSize: 'H 1/2', diameter: 15.0, circumference: 47.1 },
  { inSize: '8', usSize: '4.5', ukSize: 'I 1/2', diameter: 15.3, circumference: 48.1 },
  { inSize: '9', usSize: '5.0', ukSize: 'J 1/2', diameter: 15.7, circumference: 49.3 },
  { inSize: '10', usSize: '5.25', ukSize: 'K', diameter: 16.0, circumference: 50.3 },
  { inSize: '11', usSize: '5.75', ukSize: 'L', diameter: 16.3, circumference: 51.2 },
  { inSize: '12', usSize: '6.0', ukSize: 'L 1/2', diameter: 16.5, circumference: 51.8 },
  { inSize: '13', usSize: '6.5', ukSize: 'M 1/2', diameter: 16.9, circumference: 53.1 },
  { inSize: '14', usSize: '7.0', ukSize: 'N 1/2', diameter: 17.3, circumference: 54.4 },
  { inSize: '15', usSize: '7.25', ukSize: 'O', diameter: 17.5, circumference: 55.0 },
  { inSize: '16', usSize: '7.75', ukSize: 'P', diameter: 17.8, circumference: 55.9 },
  { inSize: '17', usSize: '8.0', ukSize: 'P 1/2', diameter: 18.1, circumference: 56.9 },
  { inSize: '18', usSize: '8.5', ukSize: 'Q 1/2', diameter: 18.5, circumference: 58.1 },
  { inSize: '19', usSize: '8.75', ukSize: 'R', diameter: 18.8, circumference: 59.1 },
  { inSize: '20', usSize: '9.25', ukSize: 'S', diameter: 19.1, circumference: 60.0 },
  { inSize: '21', usSize: '9.5', ukSize: 'S 1/2', diameter: 19.4, circumference: 60.9 },
  { inSize: '22', usSize: '10.0', ukSize: 'T 1/2', diameter: 19.8, circumference: 62.2 },
  { inSize: '23', usSize: '10.5', ukSize: 'U 1/2', diameter: 20.1, circumference: 63.1 },
  { inSize: '24', usSize: '10.75', ukSize: 'V', diameter: 20.4, circumference: 64.1 },
  { inSize: '25', usSize: '11.25', ukSize: 'W', diameter: 20.7, circumference: 65.0 },
  { inSize: '26', usSize: '11.5', ukSize: 'W 1/2', diameter: 21.0, circumference: 66.0 },
  { inSize: '27', usSize: '12.0', ukSize: 'X 1/2', diameter: 21.3, circumference: 66.9 },
  { inSize: '28', usSize: '12.5', ukSize: 'Y', diameter: 21.7, circumference: 68.2 },
  { inSize: '29', usSize: '12.75', ukSize: 'Z', diameter: 22.0, circumference: 69.1 },
  { inSize: '30', usSize: '13.25', ukSize: 'Z+1', diameter: 22.3, circumference: 70.1 }
];

export default function RingSizerModal({ isOpen, onClose, onSelectSize, initialSize = '14' }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('circle_matcher'); // 'circle_matcher' | 'chart' | 'paper_method'
  
  // Selected ring index (defaults to Size 14 / Indian 14)
  const defaultIdx = RING_SIZES_DATA.findIndex(s => s.inSize === String(initialSize)) || 8;
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx >= 0 ? defaultIdx : 8);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const currentSize = RING_SIZES_DATA[selectedIdx] || RING_SIZES_DATA[8];
  
  // Approximate standard screen display scaling: ~3.78 pixels per millimeter
  // Renders visual circle for on-screen comparison
  const circleDiameterPx = Math.round(currentSize.diameter * 3.78);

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

  const modalElement = (
    <div 
      className="ring-sizer-backdrop"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999999,
        padding: '1rem',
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
          maxWidth: '620px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 30px 90px rgba(0,0,0,0.5)',
          border: '1px solid rgba(140, 98, 57, 0.3)',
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
            padding: '1.3rem 1.8rem',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            background: '#faf9f6'
          }}
        >
          <div>
            <span style={{ fontSize: '0.62rem', fontWeight: '800', letterSpacing: '0.15em', color: '#8c6239', textTransform: 'uppercase' }}>
              ROSEANN PRECISION INSTRUMENT
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: '400', margin: '0.15rem 0 0 0', color: '#1a1a1a' }}>
              Interactive Ring Sizer
            </h3>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.4rem',
              color: '#888',
              cursor: 'pointer',
              lineHeight: 1,
              padding: '0.4rem',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#1a1a1a'}
            onMouseLeave={(e) => e.target.style.color = '#888'}
          >
            ×
          </button>
        </header>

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
            { id: 'chart', label: '2. Size Conversion Chart', icon: 'ph-table' },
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
                padding: '0.8rem 0.5rem',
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
              <i className={`ph ${tab.icon}`} style={{ fontSize: '0.85rem' }}></i>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Modal Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.8rem' }}>
          
          {/* TAB 1: DIRECT RING MATCHER (No card needed) */}
          {activeTab === 'circle_matcher' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
              
              <div style={{ background: '#faf9f6', border: '1px solid rgba(140,98,57,0.2)', padding: '1.1rem', borderRadius: '2px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.3rem' }}>
                  MEASURE EXISTING RING ON YOUR DISPLAY
                </span>
                <p style={{ fontSize: '0.78rem', color: '#555', margin: 0, lineHeight: '1.5' }}>
                  Place any ring flat on top of the circle below. Slide until the golden circle fits snugly against the <strong>inside inner edge</strong> of your ring band.
                </p>
              </div>

              {/* Interactive Sizing Slider */}
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', padding: '1.2rem', borderRadius: '2px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: '700' }}>
                  <span style={{ color: '#888' }}>Size {RING_SIZES_DATA[0].inSize} (Small)</span>
                  <span style={{ color: '#8c6239', fontSize: '1rem', fontWeight: '800' }}>Indian Size {currentSize.inSize}</span>
                  <span style={{ color: '#888' }}>Size {RING_SIZES_DATA[RING_SIZES_DATA.length - 1].inSize} (Large)</span>
                </div>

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
                    marginBottom: '1rem'
                  }}
                />

                {/* Quick Size Jump Buttons */}
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '1.2rem' }}>
                  {['8', '10', '12', '14', '16', '18', '20', '22', '24'].map(sz => {
                    const idx = RING_SIZES_DATA.findIndex(s => s.inSize === sz);
                    const isCurrent = currentSize.inSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => idx >= 0 && setSelectedIdx(idx)}
                        style={{
                          border: isCurrent ? '1px solid #8c6239' : '1px solid #ddd',
                          background: isCurrent ? '#8c6239' : '#fff',
                          color: isCurrent ? '#fff' : '#444',
                          padding: '0.25rem 0.6rem',
                          fontSize: '0.7rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          borderRadius: '2px'
                        }}
                      >
                        Size {sz}
                      </button>
                    );
                  })}
                </div>

                {/* Visual Ring Circle */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '170px', padding: '1rem 0' }}>
                  <div
                    style={{
                      width: `${circleDiameterPx}px`,
                      height: `${circleDiameterPx}px`,
                      borderRadius: '50%',
                      border: '3px solid #8c6239',
                      background: 'radial-gradient(circle, rgba(140,98,57,0.08) 0%, rgba(255,255,255,0) 70%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.08s ease',
                      boxShadow: '0 0 20px rgba(140,98,57,0.2)',
                      position: 'relative'
                    }}
                  >
                    <div style={{ textAlign: 'center', padding: '0.2rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#8c6239', display: 'block' }}>
                        {currentSize.diameter} mm
                      </span>
                      <span style={{ fontSize: '0.52rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Inner Diameter
                      </span>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.62rem', color: '#888', marginTop: '0.8rem', fontStyle: 'italic' }}>
                    Align the inner edge of your ring band against this gold circle
                  </span>
                </div>

                {/* Specs Matrix Bar */}
                <div 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(4, 1fr)', 
                    gap: '0.5rem', 
                    marginTop: '1rem',
                    background: '#faf9f6',
                    padding: '0.85rem',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>INDIAN</span>
                    <strong style={{ fontSize: '1.05rem', color: '#8c6239' }}>Size {currentSize.inSize}</strong>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>US / CAN</span>
                    <strong style={{ fontSize: '1.05rem', color: '#1a1a1a' }}>{currentSize.usSize}</strong>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>UK / AUS</span>
                    <strong style={{ fontSize: '1.05rem', color: '#1a1a1a' }}>{currentSize.ukSize}</strong>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.55rem', color: '#888', textTransform: 'uppercase', display: 'block' }}>CIRCUMFERENCE</span>
                    <strong style={{ fontSize: '0.95rem', color: '#1a1a1a' }}>{currentSize.circumference} mm</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SIZE MATRIX & CONVERSION CHART */}
          {activeTab === 'chart' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <p style={{ fontSize: '0.78rem', color: '#666', margin: 0 }}>
                  Tap any row to select your size and transfer directly to your order specifications.
                </p>
                <input
                  type="text"
                  placeholder="Filter size, mm..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  style={{
                    padding: '0.45rem 0.8rem',
                    fontSize: '0.75rem',
                    border: '1px solid rgba(0,0,0,0.15)',
                    outline: 'none',
                    borderRadius: '2px',
                    width: '140px'
                  }}
                />
              </div>

              <div style={{ maxHeight: '360px', overflowY: 'auto', border: '1px solid rgba(0,0,0,0.08)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                  <thead style={{ position: 'sticky', top: 0, background: '#1a1a1a', color: '#fff' }}>
                    <tr>
                      <th style={{ padding: '0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>INDIAN (IN)</th>
                      <th style={{ padding: '0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>US / CAN</th>
                      <th style={{ padding: '0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>UK / AUS</th>
                      <th style={{ padding: '0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>DIAMETER</th>
                      <th style={{ padding: '0.7rem', textAlign: 'left', fontSize: '0.62rem', letterSpacing: '0.08em' }}>CIRCUMFERENCE</th>
                      <th style={{ padding: '0.7rem', textAlign: 'center', fontSize: '0.62rem', letterSpacing: '0.08em' }}>SELECT</th>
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
                          <td style={{ padding: '0.65rem 0.7rem', fontWeight: '800', color: isSel ? '#8c6239' : '#1a1a1a' }}>
                            Size {size.inSize}
                          </td>
                          <td style={{ padding: '0.65rem 0.7rem' }}>{size.usSize}</td>
                          <td style={{ padding: '0.65rem 0.7rem' }}>{size.ukSize}</td>
                          <td style={{ padding: '0.65rem 0.7rem' }}>{size.diameter} mm</td>
                          <td style={{ padding: '0.65rem 0.7rem' }}>{size.circumference} mm</td>
                          <td style={{ padding: '0.65rem 0.7rem', textAlign: 'center' }}>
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
                <span style={{ fontSize: '0.65rem', fontWeight: '800', letterSpacing: '0.1em', color: '#8c6239', textTransform: 'uppercase', display: 'block', marginBottom: '0.6rem' }}>
                  MEASURING WITH A STRIP OF PAPER OR RIBBON
                </span>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.8rem', color: '#444', lineHeight: '1.6' }}>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>1</span>
                    <div>Cut a strip of paper or ribbon approx. 100mm long and 5mm wide.</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>2</span>
                    <div>Wrap snugly around the base of your finger, making sure it slides comfortably over the knuckle.</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>3</span>
                    <div>With a pen, mark the exact point where the paper meets.</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#8c6239', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '700', flexShrink: 0 }}>4</span>
                    <div>Measure the length in millimeters against a ruler to find your <strong>Circumference</strong>, then choose your size from the table.</div>
                  </div>
                </div>
              </div>

              {/* Atelier Sizing Tips */}
              <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.06)', padding: '1rem' }}>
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

        {/* Footer Actions */}
        <footer 
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.1rem 1.8rem',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            background: '#faf9f6',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#888', textTransform: 'uppercase' }}>SELECTED:</span>
            <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#8c6239' }}>
              Indian Size {currentSize.inSize} (US {currentSize.usSize} • {currentSize.diameter}mm)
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
                padding: '0.6rem 1rem'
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
                padding: '0.75rem 1.6rem',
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
    </div>
  );

  return createPortal(modalElement, document.body);
}
