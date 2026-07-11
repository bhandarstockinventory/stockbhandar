import { useState, useCallback, useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { buildCartItem, updateCartItem, calcGrandTotal, distributeGlobalDiscount } from '../utils/cartHelpers';
import { convertQuantity, getCompatibleUnits } from '../../../utils/unitConversions';

/**
 * useCart — Manages all cart state and operations for the POS billing screen.
 *
 * v2: Added unit awareness for fractional/loose item billing.
 * When a product allows fractions (e.g. kg, L, m), the cashier can enter
 * quantity in any compatible sub-unit and the system auto-converts.
 *
 * @param {Array} customUnits - Custom unit definitions from business settings
 */
export default function useCart(customUnits = []) {
  const [cart, setCart] = useState([]);
  const [selectedCartLineId, setSelectedCartLineId] = useState(null);
  const [numpadMode, setNumpadMode] = useState('qty'); // 'qty' | 'disc' | 'price'
  const [numpadBuffer, setNumpadBuffer] = useState('');
  const [numpadBufferActive, setNumpadBufferActive] = useState(false);
  const [cartDiscount, setCartDiscount] = useState({ type: 'percentage', value: 0 });
  const [suspendedCarts, setSuspendedCarts] = useState([]);

  const grandTotal = useMemo(() => calcGrandTotal(cart, cartDiscount), [cart, cartDiscount]);
  const distributedCart = useMemo(() => distributeGlobalDiscount(cart, cartDiscount), [cart, cartDiscount]);


  // ─── Add to Cart ───
  const addToCart = useCallback((product) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCart(prevCart => {
      const idx = prevCart.findIndex(item => item.id === product.id);
      if (idx >= 0) {
        const newCart = [...prevCart];
        const existingItem = newCart[idx];

        // For loose items, increment by 1 in the current input unit
        const newQty = existingItem.quantity + 1;
        newCart[idx] = updateCartItem(existingItem, { quantity: newQty }, customUnits);
        return newCart;
      }
      return [buildCartItem(product, 1, customUnits), ...prevCart];
    });

    setSelectedCartLineId(product.id);
    setNumpadMode('qty');
    setNumpadBuffer('');
    setNumpadBufferActive(false);
  }, [customUnits]);

  // ─── Update Quantity ───
  const updateQuantity = useCallback((productId, newQty) => {
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? updateCartItem(item, { quantity: newQty }, customUnits) : item
      )
    );
    setSelectedCartLineId(productId);
    setNumpadMode('qty');
    setNumpadBuffer('');
    setNumpadBufferActive(false);
  }, [customUnits]);

  // ─── Change Input Unit for a Cart Item ───
  // When cashier switches from 'kg' to 'g', the quantity display changes
  // but the actual billed amount stays the same (until they enter a new qty).
  const changeInputUnit = useCallback((productId, newUnit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.id !== productId) return item;

        // Convert current quantity to the new unit for display
        const convertedQty = convertQuantity(
          item.quantity, item.inputUnit, newUnit, customUnits
        );

        return updateCartItem(item, {
          quantity: parseFloat(convertedQty.toFixed(4)),
          inputUnit: newUnit,
        }, customUnits);
      })
    );
    setNumpadBuffer('');
    setNumpadBufferActive(false);
  }, [customUnits]);

  // ─── Set Quick Amount (for quick-select buttons like 250g, 500g) ───
  const setQuickAmount = useCallback((productId, qty, unit) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.id !== productId) return item;
        return updateCartItem(item, {
          quantity: qty,
          inputUnit: unit,
        }, customUnits);
      })
    );
    setSelectedCartLineId(productId);
    setNumpadBuffer(String(qty));
    setNumpadBufferActive(true);
  }, [customUnits]);

  // ─── Remove Item ───
  const removeItem = useCallback((productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
    if (selectedCartLineId === productId) {
      setSelectedCartLineId(null);
      setNumpadBufferActive(false);
      setNumpadBuffer('');
    }
  }, [selectedCartLineId]);

  // ─── Clear Cart ───
  const clearCart = useCallback(() => {
    setCart([]);
    setSelectedCartLineId(null);
    setNumpadBuffer('');
    setNumpadBufferActive(false);
    setNumpadMode('qty');
    setCartDiscount({ type: 'percentage', value: 0 });
  }, []);

  // ─── Apply/Clear Global Discount ───
  const applyCartDiscount = useCallback((type, value) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCartDiscount({ type, value: parseFloat(value) || 0 });
  }, []);

  const clearCartDiscount = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCartDiscount({ type: 'percentage', value: 0 });
  }, []);

  // ─── Suspend Cart (Hold) ───
  const suspendCurrentCart = useCallback((customer, notes) => {
    if (cart.length === 0) return false;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newSuspended = {
      id: Date.now().toString(),
      cart: [...cart],
      cartDiscount,
      customer,
      notes,
      timestamp: new Date()
    };
    setSuspendedCarts(prev => [newSuspended, ...prev]);
    
    // Clear current cart state
    setCart([]);
    setCartDiscount({ type: 'percentage', value: 0 });
    setSelectedCartLineId(null);
    setNumpadBuffer('');
    setNumpadBufferActive(false);
    return true;
  }, [cart, cartDiscount]);

  // ─── Retrieve Suspended Cart ───
  const retrieveSuspendedCart = useCallback((suspendedCartId) => {
    const target = suspendedCarts.find(c => c.id === suspendedCartId);
    if (!target) return null;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setCart(target.cart);
    setCartDiscount(target.cartDiscount);
    setSelectedCartLineId(target.cart.length > 0 ? target.cart[0].id : null);
    setSuspendedCarts(prev => prev.filter(c => c.id !== suspendedCartId));
    return target; // Returns customer/notes/etc. to be restored
  }, [suspendedCarts]);

  // ─── Delete Suspended Cart ───
  const deleteSuspendedCart = useCallback((suspendedCartId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSuspendedCarts(prev => prev.filter(c => c.id !== suspendedCartId));
  }, []);

  // ─── Select Cart Line ───
  const selectCartLine = useCallback((productId) => {
    setSelectedCartLineId(productId);
    setNumpadMode('qty');
    setNumpadBuffer('');
    setNumpadBufferActive(false);
  }, []);

  // ─── Numpad Handler ───
  const handleNumpad = useCallback((val) => {
    // Mode switch keys
    if (['qty', 'disc', 'price'].includes(val)) {
      setNumpadMode(val);
      setNumpadBuffer('');
      setNumpadBufferActive(false);
      return;
    }

    let targetId = selectedCartLineId;
    if (!targetId && cart.length > 0) targetId = cart[0].id;
    if (!targetId) return;

    const itemIdx = cart.findIndex(c => c.id === targetId);
    if (itemIdx === -1) return;
    const item = cart[itemIdx];

    let currentStr = '';
    if (numpadBufferActive) {
      currentStr = numpadBuffer;
    } else {
      if (numpadMode === 'qty') currentStr = String(item.quantity);
      if (numpadMode === 'disc') currentStr = String(item.discountPercent || 0);
      if (numpadMode === 'price') currentStr = String(item.price);
    }

    if (val === 'DEL') {
      currentStr = currentStr.slice(0, -1);
      setNumpadBufferActive(true);
    } else if (val === '+/-') {
      if (currentStr.startsWith('-')) currentStr = currentStr.substring(1);
      else currentStr = '-' + currentStr;
      setNumpadBufferActive(true);
    } else {
      if (val === '.' && currentStr.includes('.')) return;
      if (!numpadBufferActive) {
        currentStr = val === '.' ? '0.' : val;
        setNumpadBufferActive(true);
      } else {
        currentStr += val;
      }
    }

    setNumpadBuffer(currentStr);

    setCart(prev => {
      const newCart = [...prev];
      const copy = { ...newCart[itemIdx] };

      let numVal = parseFloat(currentStr);
      if (isNaN(numVal)) numVal = 0;

      if (numpadMode === 'qty') {
        // For non-fractional items, enforce integer quantity
        if (!copy.allowFractions && numpadMode === 'qty') {
          numVal = Math.max(0, Math.round(numVal));
        }
        copy.quantity = numVal;
      } else if (numpadMode === 'disc') {
        copy.discountPercent = Math.min(100, Math.max(0, numVal));
      } else if (numpadMode === 'price') {
        copy.price = numVal;
      }

      // Recalculate total with unit conversion
      const inputUnit = copy.inputUnit || copy.unit || 'pcs';
      const priceUnit = copy.priceUnit || copy.unit || 'pcs';
      const convertedQty = convertQuantity(copy.quantity, inputUnit, priceUnit, customUnits);
      copy._localTotal = convertedQty * Math.max(0, parseFloat(copy.price)) * (1 - (copy.discountPercent || 0) / 100);

      newCart[itemIdx] = copy;
      return newCart;
    });

    if (targetId !== selectedCartLineId) {
      setSelectedCartLineId(targetId);
    }
  }, [cart, selectedCartLineId, numpadMode, numpadBuffer, numpadBufferActive, customUnits]);

  return {
    cart,
    setCart,
    selectedCartLineId,
    numpadMode,
    numpadBuffer,
    numpadBufferActive,
    grandTotal,
    distributedCart,
    cartDiscount,
    suspendedCarts,

    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    selectCartLine,
    handleNumpad,
    changeInputUnit,
    setQuickAmount,
    applyCartDiscount,
    clearCartDiscount,
    suspendCurrentCart,
    retrieveSuspendedCart,
    deleteSuspendedCart,
  };

}
