/**
 * Roseann Luxury Atelier — WhatsApp Ordering & Inquiry Utility
 * Direct Owner Line: +91 99473 37800
 */

export const OWNER_WHATSAPP_NUMBER = '919947337800'; // India country code + 99473 37800

/**
 * Resolves the public hosted base URL (Vercel / live domain)
 * Ensures links shared to WhatsApp display rich thumbnail previews
 */
export const getBaseSiteUrl = () => {
  // Check for explicit environment variable first
  if (import.meta.env.VITE_SITE_URL) {
    return import.meta.env.VITE_SITE_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    // If running on a live hosted domain (Vercel or custom domain)
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return window.location.origin;
    }
  }
  // Default fallback to live Vercel production domain
  return 'https://rose-ann.vercel.app';
};

/**
 * Returns a live public product link suitable for WhatsApp preview generation
 */
export const getProductUrl = (productId) => {
  if (!productId) return '';
  const baseUrl = getBaseSiteUrl();
  return `${baseUrl}/product/${productId}`;
};

/**
 * Log inquiry events for atelier conversion rate calculation
 */
export const logInquiryEvent = (inquiryType = 'general', details = {}) => {
  try {
    const timestamp = new Date().toISOString();
    const existing = JSON.parse(localStorage.getItem('ra_inquiry_logs') || '[]');
    existing.unshift({
      id: 'INQ-' + Date.now(),
      type: inquiryType,
      details,
      created_at: timestamp
    });
    // Keep last 500 inquiries
    localStorage.setItem('ra_inquiry_logs', JSON.stringify(existing.slice(0, 500)));
    window.dispatchEvent(new CustomEvent('ra-inquiry-logged', { detail: { type: inquiryType, details } }));
  } catch (err) {
    console.warn('Inquiry telemetry tracking error:', err);
  }
};

/**
 * Open WhatsApp with a pre-formatted message directly to the owner in 1 click
 * @param {string} message 
 * @param {string} inquiryType
 * @param {object} details
 */
export const openWhatsApp = (message, inquiryType = 'general', details = {}) => {
  logInquiryEvent(inquiryType, details);
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};

/**
 * Generate a luxury WhatsApp order message for a single product
 */
export const createProductOrderMessage = ({
  productName,
  productId,
  category,
  selectedMetal,
  selectedSize,
  engravingText,
  notes,
  productUrl
}) => {
  const link = productUrl || getProductUrl(productId);

  const lines = [
    'Hello Roseann Atelier,',
    '',
    `I am interested in ordering the *${productName || 'Fine Jewelry Piece'}*.`,
    '',
    '*PIECE SPECIFICATIONS*',
    '----------------------------------------',
    category ? `• Category: ${category}` : null,
    selectedMetal && selectedMetal !== 'Default' ? `• Metal: ${selectedMetal}` : null,
    selectedSize && selectedSize !== 'Standard' ? `• Size: ${selectedSize}` : null,
    engravingText ? `• Custom Engraving: "${engravingText}"` : null,
    notes ? `• Custom Request: ${notes}` : null,
    link ? `• View Design: ${link}` : null,
    '----------------------------------------',
    '',
    'Could you please share the current price quote, availability, and payment details to finalize this piece?'
  ].filter(Boolean);

  return lines.join('\n');
};

/**
 * Generate a luxury WhatsApp order message for multiple cart items
 */
export const createCartOrderMessage = ({
  items
}) => {
  const lines = [
    'Hello Roseann Atelier,',
    '',
    'I would like to place an order inquiry for the following selection:',
    '',
    '*SELECTED PIECES*',
    '----------------------------------------'
  ];

  items.forEach((item, index) => {
    const prod = item.product || item.products || item;
    const name = prod.name || 'Fine Jewelry Piece';
    const qty = item.quantity || 1;
    const size = item.size || item.chosen_size || prod.size;
    const metal = item.metal || item.primary_metal || prod.metal || prod.material;
    const prodId = prod.id || item.product_id;
    const link = getProductUrl(prodId);

    lines.push(`*${index + 1}. ${name}* (Qty: ${qty})`);
    if (metal && metal !== 'Default') lines.push(`   • Metal: ${metal}`);
    if (size && size !== 'Standard') lines.push(`   • Size: ${size}`);
    if (item.engraving) lines.push(`   • Custom Engraving: "${item.engraving}"`);
    if (link) lines.push(`   • View Design: ${link}`);
    lines.push('----------------------------------------');
  });

  lines.push('');
  lines.push('Could you please provide the final quotation with today\'s gold rates, estimated crafting timeline, and payment instructions?');

  return lines.join('\n');
};

/**
 * Generate a bespoke customizer WhatsApp message
 * NOTE: WhatsApp wa.me links cannot attach files directly.
 * Reference images are uploaded to Supabase storage and their public URLs
 * are included as clickable links in the message text.
 */
export const createBespokeOrderMessage = ({
  jewelryType,
  foundation,
  geometry,
  template,
  metal,
  size,
  metalWeight,
  diamondType,
  diamondWeight,
  budget,
  deliveryDate,
  isCertified,
  certifier,
  narrative,
  referenceImages,
  customerName,
  customerPhone
}) => {
  const lines = [
    'Hello Roseann Atelier,',
    '',
    customerName
      ? `I (${customerName}) would like to commission a bespoke fine jewelry piece.`
      : 'I would like to commission a bespoke fine jewelry piece.',
    '',
    '*COMMISSION BLUEPRINT & SPECIFICATIONS*',
    '----------------------------------------',
    jewelryType ? `• Category: ${jewelryType}` : null,
    foundation ? `• Metal / Purity: ${foundation}` : (metal ? `• Metal: ${metal}` : null),
    geometry ? `• Geometry / Silhouette: ${geometry}` : null,
    size ? `• Frame Size: ${size}` : null,
    metalWeight ? `• Desired Metal Weight: ${metalWeight}g` : null,
    diamondType && diamondType !== 'Not sure' ? `• Diamond / Gemstone Type: ${diamondType}` : null,
    diamondWeight ? `• Desired Diamond Weight: ${diamondWeight}ct` : null,
    budget ? `• Approximate Budget: ₹${Number(budget).toLocaleString('en-IN')}` : null,
    deliveryDate ? `• Desired Delivery Date: ${deliveryDate}` : null,
    isCertified ? `• Certification: ${certifier || 'IGI / GIA'}` : null,
    template ? `• Setting Style: ${template}` : null,
    customerPhone ? `• Contact: ${customerPhone}` : null,
    narrative ? `\n*Design Vision & Notes:*\n"${narrative}"\n` : null,
    referenceImages && referenceImages.length > 0
      ? `\n*Reference Images (tap to view):*\n${referenceImages.map((url, i) => `${i + 1}. ${url}`).join('\n')}\n`
      : null,
    '----------------------------------------',
    '',
    'Could you please advise on design feasibility, quotation with current metal rates, and the crafting schedule?'
  ].filter(Boolean);

  return lines.join('\n');
};


/**
 * Generate a Luxury "Request a Quote" WhatsApp message
 */
export const createQuoteRequestMessage = ({
  metal,
  diamondType,
  metalWeight,
  diamondWeight,
  budget,
  deliveryDate,
  isCertified,
  certifier,
  notes,
  referenceImages,
  customerName
}) => {
  const lines = [
    'Hello Roseann Atelier,',
    '',
    customerName ? `I (${customerName}) would like to request a bespoke jewelry quote.` : 'I would like to request a bespoke fine jewelry quote.',
    '',
    '*QUOTE SPECIFICATIONS*',
    '----------------------------------------',
    metal ? `• Metal: ${metal}` : '• Metal: Not sure / Open to advice',
    diamondType ? `• Diamond Type: ${diamondType}` : '• Diamond Type: Not sure / Open to advice',
    metalWeight ? `• Desired Metal Weight: ${metalWeight}g` : null,
    diamondWeight ? `• Desired Diamond Weight: ${diamondWeight}ct` : null,
    budget ? `• Approximate Budget: ₹${Number(budget).toLocaleString('en-IN')}` : null,
    deliveryDate ? `• Desired Delivery Date: ${deliveryDate}` : null,
    isCertified ? `• Certification: Yes (${certifier || 'Recognised Lab'})` : '• Certification: Not required / Standard hallmark',
    notes ? `\n*Additional Notes / Requirements:*\n"${notes}"\n` : null,
    referenceImages && referenceImages.length > 0 ? `\n*Reference Blueprint / Images:*\n${referenceImages.join('\n')}\n` : null,
    '----------------------------------------',
    '',
    'Could you please review these specifications and provide a preliminary quotation and craftsmanship timeline?'
  ].filter(Boolean);

  return lines.join('\n');
};



