/**
 * Roseann Luxury Atelier — Local Cart Storage Utility
 * Supports unauthenticated guest shopping with localStorage persistence
 */

const CART_STORAGE_KEY = 'roseann_cart';

export const getLocalCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading local cart:', e);
    return [];
  }
};

export const saveLocalCart = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('cart-updated'));
  } catch (e) {
    console.error('Error saving local cart:', e);
  }
};

export const addToLocalCart = (product, options = {}) => {
  const items = getLocalCart();
  const selectedSize = options.size || product.size || 'Standard';
  const selectedMetal = options.metal || product.material || 'Default';
  const engraving = options.engraving || '';

  // Check if item with same product ID, size, metal, and engraving already exists
  const existingIndex = items.findIndex(
    (item) =>
      item.product_id === product.id &&
      (item.size || 'Standard') === selectedSize &&
      (item.metal || 'Default') === selectedMetal &&
      (item.engraving || '') === engraving
  );

  if (existingIndex > -1) {
    items[existingIndex].quantity += options.quantity || 1;
  } else {
    items.push({
      id: `guest_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      product_id: product.id,
      quantity: options.quantity || 1,
      size: selectedSize,
      metal: selectedMetal,
      engraving: engraving,
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || (product.media && product.media[0]),
        specs: product.specs,
        description: product.description,
        material: product.material,
        stock_status: product.stock_status
      },
      created_at: new Date().toISOString()
    });
  }

  saveLocalCart(items);
  return items;
};

export const updateLocalCartQuantity = (cartItemId, quantity) => {
  let items = getLocalCart();
  if (quantity <= 0) {
    items = items.filter((item) => item.id !== cartItemId);
  } else {
    items = items.map((item) =>
      item.id === cartItemId ? { ...item, quantity } : item
    );
  }
  saveLocalCart(items);
  return items;
};

export const removeFromLocalCart = (cartItemId) => {
  const items = getLocalCart().filter((item) => item.id !== cartItemId);
  saveLocalCart(items);
  return items;
};

export const clearLocalCart = () => {
  saveLocalCart([]);
};

export const getLocalCartCount = () => {
  const items = getLocalCart();
  return items.reduce((acc, item) => acc + (item.quantity || 0), 0);
};
