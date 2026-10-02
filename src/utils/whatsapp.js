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
 * Generate a luxury WhatsApp order message for a single product (No emojis)
 */
export const createProductOrderMessage = ({
  productName,
  productId,
  category,
  selectedMetal,
  selectedSize,
  engravingText,
  notes,
  imageUrl,
  productUrl,
  customerName,
  customerPhone
}) => {
  const lines = [
    '*ROSEANN ATELIER — NEW ORDER INQUIRY*',
    '----------------------------------------',
    `*Product:* ${productName || 'Roseann Jewelry Piece'}`,
    category ? `*Category:* ${category}` : null,
    selectedMetal ? `*Metal / Finish:* ${selectedMetal}` : null,
    selectedSize ? `*Size:* ${selectedSize}` : null,
    engravingText ? `*Custom Engraving:* "${engravingText}"` : null,
    notes ? `*Client Note:* ${notes}` : null,
    '----------------------------------------',
    imageUrl ? `*Product Image:* ${imageUrl}` : null,
    productUrl ? `*Product Link:* ${productUrl}` : null,
    '----------------------------------------',
    customerName ? `*Customer Name:* ${customerName}` : null,
    customerPhone ? `*Customer Contact:* ${customerPhone}` : null,
    '_"Hello Roseann Atelier, I would like to confirm the price, availability, and finalize my order for this piece."_'
  ].filter(Boolean);

  return lines.join('\n');
};

/**
 * Generate a luxury WhatsApp order message for multiple cart items (No emojis)
 */
export const createCartOrderMessage = ({
  items,
  customerName,
  customerEmail,
  customerPhone
}) => {
  const lines = [
    '*ROSEANN ATELIER — CART ORDER INQUIRY*',
    '----------------------------------------',
    `*Total Items in Order:* ${items.length}`,
    '----------------------------------------',
  ];

  items.forEach((item, index) => {
    const prod = item.product || item.products || item;
    const name = prod.name || 'Jewelry Piece';
    const qty = item.quantity || 1;
    const size = item.size || item.chosen_size || prod.size;
    const metal = item.metal || item.primary_metal || prod.metal || prod.material;
    const image = prod.image || (prod.media && prod.media[0]);
    const link = typeof window !== 'undefined' ? `${window.location.origin}/product/${prod.id}` : '';

    lines.push(`*Item #${index + 1}:* ${name} (Qty: ${qty})`);
    if (metal) lines.push(`  - Metal: ${metal}`);
    if (size) lines.push(`  - Size: ${size}`);
    if (item.engraving) lines.push(`  - Engraving: "${item.engraving}"`);
    if (image) lines.push(`  - Image: ${image}`);
    if (link) lines.push(`  - Link: ${link}`);
    lines.push('----------------------------------------');
  });

  if (customerName) lines.push(`*Customer Name:* ${customerName}`);
  if (customerPhone) lines.push(`*Customer Phone:* ${customerPhone}`);
  if (customerEmail) lines.push(`*Customer Email:* ${customerEmail}`);

  lines.push('');
  lines.push('_"Hello Roseann Atelier, I would like to order the items listed above. Please provide the final price quote, delivery timeline, and payment instructions."_');

  return lines.join('\n');
};

/**
 * Generate a bespoke customizer WhatsApp message (No emojis)
 */
export const createBespokeOrderMessage = ({
  jewelryType,
  foundation,
  geometry,
  template,
  metal,
  size,
  metalWeight,
  narrative,
  referenceImages,
  customerName,
  customerPhone
}) => {
  const lines = [
    '*ROSEANN ATELIER — BESPOKE COMMISSION REQUEST*',
    '----------------------------------------',
    `*Type:* ${jewelryType || 'Custom Jewelry'}`,
    `*Geometry:* ${geometry || 'Architectural Custom'}`,
    `*Foundation:* ${foundation || 'Structural'}`,
    `*Template / Style:* ${template || 'Custom'}`,
    `*Primary Metal:* ${metal || 'Custom Choice'}`,
    `*Chosen Size:* ${size || 'Custom'}`,
    `*Estimated Weight:* ${metalWeight ? `${metalWeight}g` : 'Tailored'}`,
    narrative ? `\n*Client Vision / Notes:*\n"${narrative}"\n` : null,
    '----------------------------------------'
  ].filter(Boolean);

  if (referenceImages && referenceImages.length > 0) {
    lines.push('*Reference Assets / Inspirations:*');
    referenceImages.forEach((img, i) => lines.push(`  - Asset ${i + 1}: ${img}`));
    lines.push('----------------------------------------');
  }

  if (customerName) lines.push(`*Client Name:* ${customerName}`);
  if (customerPhone) lines.push(`*Client Contact:* ${customerPhone}`);

  lines.push('_"Hello Roseann Atelier, I would like to commission this bespoke architectural piece. Please advise on design feasibility, quotation, and crafting timeline."_');

  return lines.join('\n');
};
