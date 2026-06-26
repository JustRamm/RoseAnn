// Web Audio API generator for Roseann Platform
// Minimalist, high-end mechanical and acoustic sound design

let audioCtx = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume context if suspended (browser security autoplay policies)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

// 1. Crisp, tactile click (mechanical tact switch blip)
export const playClickSound = () => {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1000, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.06);
  } catch (e) {
    console.warn('Audio click failed:', e);
  }
};

// 2. Warm resonant chime (Premium order/inquiry success)
export const playSuccessSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Play a nice minor 7th chord chime
    const freqs = [329.63, 392.00, 493.88, 587.33]; // E4, G4, B4, D5 (Warm, premium)
    
    freqs.forEach((f, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      
      const delay = index * 0.08;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.2);
      
      osc.start(now + delay);
      osc.stop(now + delay + 1.3);
    });
  } catch (e) {
    console.warn('Audio success chime failed:', e);
  }
};

// 3. High-precision double ping (Notification alert)
export const playNotificationSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const playPing = (time, freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.1, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      
      osc.start(time);
      osc.stop(time + 0.35);
    };
    
    playPing(now, 880); // A5
    playPing(now + 0.12, 1320); // E6
  } catch (e) {
    console.warn('Audio notification chime failed:', e);
  }
};

// 4. Muted low descending blip (Cancelled/Declined warning)
export const playCancelSound = () => {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now); // A3
    osc.frequency.linearRampToValueAtTime(110, now + 0.3); // Descend to A2
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    
    // Add a simple lowpass filter to make it warmer
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    
    osc.disconnect(gain);
    osc.connect(filter);
    filter.connect(gain);
    
    osc.start(now);
    osc.stop(now + 0.4);
  } catch (e) {
    console.warn('Audio cancel sound failed:', e);
  }
};
