/**
 * POS Cart Utility Helpers
 * Centralizes repeated calculations and formatting used throughout the POS module.
 *
 * v2: Added unit-aware calculations for fractional/loose item billing.
 * Example: Potato ₹100/kg, customer wants 250g → 0.25kg × ₹100 = ₹25
 */
import { convertQuantity, formatQuantityWithUnit, formatPricePerUnit, getUnitShortLabel } from '../../../utils/unitConversions';

/**
 * Safely parse a price value, ensuring it's a non-negative number.
 * @param {*} value - The price value to parse
 * @returns {number} A non-negative number
 */
export const safePrice = (value) => {
  const num = parseFloat(value);
  return isNaN(num) ? 0 : Math.max(0, num);
};

/**
 * Format a number as Indian Rupee currency string.
 * @param {number} amount
 * @param {boolean} showSymbol - Whether to prefix with ₹
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, showSymbol = true) => {
  const num = parseFloat(amount) || 0;
  const formatted = num.toFixed(2);
  return showSymbol ? `₹${formatted}` : formatted;
};

/**
 * Calculate the line total for a cart item, accounting for discount and unit conversion.
 *
 * For loose items: converts inputUnit to priceUnit, then multiplies by price.
 * Example: 250g of ₹100/kg → convertQuantity(250, 'g', 'kg') = 0.25 → 0.25 × 100 = ₹25
 *
 * @param {object} item - Cart item with price, quantity, discountPercent, inputUnit, priceUnit
 * @param {Array} customUnits - Custom unit definitions from business settings
 * @returns {number} Calculated line total
 */
export const calcLineTotal = (item, customUnits = []) => {
  const price = safePrice(item.price);
  const qty = parseFloat(item.quantity) || 0;
  const disc = parseFloat(item.discountPercent) || 0;

  // Unit-aware: convert from input unit to price unit
  const inputUnit = item.inputUnit || item.unit || 'pcs';
  const priceUnit = item.priceUnit || item.unit || 'pcs';
  const convertedQty = convertQuantity(qty, inputUnit, priceUnit, customUnits);

  return convertedQty * price * (1 - disc / 100);
};

/**
 * Calculate the grand total for the entire cart, applying global discount if any.
 * @param {Array} cart - Array of cart items
 * @param {object} cartDiscount - Global discount: { type: 'percentage' | 'fixed', value: number }
 * @returns {number} Grand total
 */
export const calcGrandTotal = (cart, cartDiscount = null) => {
  const itemsTotal = cart.reduce((sum, item) => sum + (item._localTotal || calcLineTotal(item)), 0);
  if (!cartDiscount || !cartDiscount.value || parseFloat(cartDiscount.value) <= 0) {
    return itemsTotal;
  }
  if (cartDiscount.type === 'percentage') {
    return Math.max(0, itemsTotal * (1 - parseFloat(cartDiscount.value) / 100));
  } else {
    return Math.max(0, itemsTotal - parseFloat(cartDiscount.value));
  }
};

/**
 * Distribute the global discount proportionally across all items based on their line totals.
 * This is crucial for tax/GST calculations where discount must be applied at the item level.
 *
 * @param {Array} cart - Array of cart items
 * @param {object} cartDiscount - Global discount: { type: 'percentage' | 'fixed', value: number }
 * @returns {Array} New cart array with distributed discount information added to each item
 */
export const distributeGlobalDiscount = (cart, cartDiscount = null) => {
  const itemsTotal = cart.reduce((sum, item) => sum + (item._localTotal || calcLineTotal(item)), 0);

  if (itemsTotal <= 0 || !cartDiscount || !cartDiscount.value || parseFloat(cartDiscount.value) <= 0) {
    return cart.map(item => ({
      ...item,
      _globalDiscountShare: 0,
      _netLineTotal: item._localTotal || calcLineTotal(item)
    }));
  }

  let totalDiscount = 0;
  if (cartDiscount.type === 'percentage') {
    totalDiscount = itemsTotal * (parseFloat(cartDiscount.value) / 100);
  } else {
    totalDiscount = parseFloat(cartDiscount.value);
  }

  // Prevent discount from exceeding total
  totalDiscount = Math.min(itemsTotal, totalDiscount);

  let distributedSum = 0;
  const newCart = cart.map((item, idx) => {
    const lineTotal = item._localTotal || calcLineTotal(item);
    let share = 0;

    if (idx === cart.length - 1) {
      // Last item gets the remainder to avoid rounding issues
      share = totalDiscount - distributedSum;
    } else {
      share = (lineTotal / itemsTotal) * totalDiscount;
      // Round to 2 decimal places
      share = Math.round(share * 100) / 100;
      distributedSum += share;
    }

    const netLineTotal = Math.max(0, lineTotal - share);

    return {
      ...item,
      _globalDiscountShare: share,
      _netLineTotal: netLineTotal
    };
  });

  return newCart;
};


/**
 * Build a cart item object from a product, with defaults.
 * Now includes unit awareness for fractional billing.
 *
 * @param {object} product - Product from catalog
 * @param {number} quantity - Initial quantity
 * @param {Array} customUnits - Custom unit definitions
 * @returns {object} Cart item
 */
export const buildCartItem = (product, quantity = 1, customUnits = []) => {
  const price = safePrice(product.price);
  const unit = product.unit || 'pcs';
  const allowFractions = product.allow_fractions === 1 || product.allow_fractions === true;

  return {
    ...product,
    quantity,
    inputUnit: unit,        // unit the cashier is entering quantity in
    priceUnit: unit,        // unit the price is defined per
    allowFractions,
    discountPercent: 0,
    _localTotal: quantity * price,
  };
};

/**
 * Update a cart item's _localTotal after any change to qty/price/discount/unit.
 * Returns a new item object (immutable).
 *
 * @param {object} item - Existing cart item
 * @param {object} updates - Partial updates { quantity?, price?, discountPercent?, inputUnit? }
 * @param {Array} customUnits - Custom unit definitions
 * @returns {object} New cart item with recalculated _localTotal
 */
export const updateCartItem = (item, updates = {}, customUnits = []) => {
  const merged = { ...item, ...updates };
  merged._localTotal = calcLineTotal(merged, customUnits);
  return merged;
};

/**
 * Format the cart item's quantity display for UI/receipt.
 * For loose items: "250g" or "1.5kg"
 * For count items: "2" or "1 dozen"
 *
 * @param {object} item - Cart item
 * @param {Array} customUnits
 * @returns {string}
 */
export const formatCartItemQty = (item, customUnits = []) => {
  const inputUnit = item.inputUnit || item.unit || 'pcs';
  const qty = parseFloat(item.quantity) || 0;

  if (inputUnit === 'pcs' && Number.isInteger(qty)) {
    return String(qty);
  }

  return formatQuantityWithUnit(qty, inputUnit, customUnits);
};

/**
 * Format the price-per-unit display for a cart item.
 * Shows "₹100/kg" for loose items, "₹100" for count items.
 *
 * @param {object} item
 * @param {Array} customUnits
 * @returns {string}
 */
export const formatCartItemPrice = (item, customUnits = []) => {
  const priceUnit = item.priceUnit || item.unit || 'pcs';
  const price = safePrice(item.price);

  if (priceUnit === 'pcs') {
    return `₹${price.toFixed(2)}`;
  }

  return formatPricePerUnit(price, priceUnit, customUnits);
};

/**
 * Focus a TextInput ref with a small delay (common pattern for scanner refocus).
 * @param {React.RefObject} ref - The TextInput ref
 * @param {number} delay - Delay in ms (default 100)
 */
export const focusInput = (ref, delay = 100) => {
  setTimeout(() => ref?.current?.focus(), delay);
};

/**
 * Generate logical cash denomination suggestions based on the bill total.
 * E.g., if total is ₹414, suggests [414, 420, 450, 500]
 * @param {number|string} total
 * @returns {Array<number>} Array of suggested cash amounts
 */
export const generateQuickCashSuggestions = (total) => {
  const amount = parseFloat(total) || 0;
  if (amount <= 0) return [10, 50, 100, 500];

  const suggestions = new Set();
  
  // Exact amount
  suggestions.add(Math.ceil(amount));

  // Next multiple of 10
  suggestions.add(Math.ceil(amount / 10) * 10);

  // Next multiple of 50
  suggestions.add(Math.ceil(amount / 50) * 50);

  // Next multiple of 100
  suggestions.add(Math.ceil(amount / 100) * 100);

  // Next multiple of 500
  suggestions.add(Math.ceil(amount / 500) * 500);

  // Next multiple of 1000
  suggestions.add(Math.ceil(amount / 1000) * 1000);

  // Return sorted unique values that are >= amount, taking top 4
  return Array.from(suggestions)
    .filter(val => val >= amount)
    .sort((a, b) => a - b)
    .slice(0, 4);
};

