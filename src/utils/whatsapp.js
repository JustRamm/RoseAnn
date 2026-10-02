/**
 * Roseann Luxury Atelier — WhatsApp Ordering & Inquiry Utility
 * Direct Owner Line: +91 99473 37800
 */

export const OWNER_WHATSAPP_NUMBER = '919947337800'; // India country code + 99473 37800

/**
 * Open WhatsApp with a pre-formatted message
 * @param {string} message 
 */
export const openWhatsApp = (message) => {
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${OWNER_WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
};

/**
 * Attempt to attach and share real image files via mobile Web Share API directly to WhatsApp.
 * Falls back cleanly to wa.me if files cannot be attached (e.g. desktop web).
 * @param {string} message 
 * @param {string|string[]} imageUrls 
 */
export const shareWithWhatsApp = async (message, imageUrls = null) => {
  const urls = Array.isArray(imageUrls) ? imageUrls.filter(Boolean) : (imageUrls ? [imageUrls] : []);

  if (urls.length > 0 && typeof navigator !== 'undefined' && navigator.canShare && typeof fetch !== 'undefined') {
    try {
      const files = [];
      for (let i = 0; i < Math.min(urls.length, 3); i++) {
        const res = await fetch(urls[i]);
        if (res.ok) {
          const blob = await res.blob();
          const ext = blob.type.split('/')[1] || 'jpg';
          files.push(new File([blob], `roseann-piece-${i + 1}.${ext}`, { type: blob.type }));
        }
      }

      if (files.length > 0 && navigator.canShare({ files })) {
        await navigator.share({
          files,
          text: message,
          title: 'Roseann Atelier Order Inquiry'
        });
        return;
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.warn('Native mobile image share fallback:', err);
      } else {
        return; // User intentionally dismissed share sheet
      }
    }
  }

  // Fallback to standard WhatsApp URL
  openWhatsApp(message);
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
  const link = productUrl || (typeof window !== 'undefined' && productId ? `${window.location.origin}/product/${productId}` : '');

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
    link ? `• View Piece: ${link}` : null,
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
    const name = prod.name || 'Jewelry Piece';
    const qty = item.quantity || 1;
    const size = item.size || item.chosen_size || prod.size;
    const metal = item.metal || item.primary_metal || prod.metal || prod.material;
    const link = typeof window !== 'undefined' && (prod.id || item.product_id) 
      ? `${window.location.origin}/product/${prod.id || item.product_id}` 
      : '';

    lines.push(`*${index + 1}. ${name}* (Qty: ${qty})`);
    if (metal && metal !== 'Default') lines.push(`   • Metal: ${metal}`);
    if (size && size !== 'Standard') lines.push(`   • Size: ${size}`);
    if (item.engraving) lines.push(`   • Engraving: "${item.engraving}"`);
    if (link) lines.push(`   • View Piece: ${link}`);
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

