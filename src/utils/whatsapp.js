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
 * Open WhatsApp with a pre-formatted message directly to the owner in 1 click
 * @param {string} message 
 */
export const openWhatsApp = (message) => {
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
 */
export const createBespokeOrderMessage = ({
  jewelryType,
  foundation,
  geometry,
  template,
  metal,
  size,
  metalWeight,
  narrative
}) => {
  const lines = [
    'Hello Roseann Atelier,',
    '',
    'I would like to commission a bespoke fine jewelry piece.',
    '',
    '*COMMISSION BLUEPRINT*',
    '----------------------------------------',
    jewelryType ? `• Type: ${jewelryType}` : null,
    geometry ? `• Geometry: ${geometry}` : null,
    foundation ? `• Foundation: ${foundation}` : null,
    template ? `• Style / Setting: ${template}` : null,
    metal ? `• Primary Metal: ${metal}` : null,
    size ? `• Desired Size: ${size}` : null,
    metalWeight ? `• Estimated Weight: ${metalWeight}g` : null,
    narrative ? `\n*Design Vision & Notes:*\n"${narrative}"\n` : null,
    '----------------------------------------',
    '',
    'Please advise on design feasibility, quotation based on current metal rates, and crafting schedule.'
  ].filter(Boolean);

  return lines.join('\n');
};


