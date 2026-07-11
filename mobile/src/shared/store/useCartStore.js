import { create } from 'zustand';
import * as Haptics from 'expo-haptics';

export const useCartStore = create((set, get) => ({
  cart: [],
  selectedCartLineId: null,

  addToCart: (product) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    set((state) => {
      const prevCart = state.cart;
      const idx = prevCart.findIndex(item => item.id === product.id);
      
      if (idx >= 0) {
        const newCart = [...prevCart];
        const qty = newCart[idx].quantity + 1;
        newCart[idx] = { 
          ...newCart[idx], 
          quantity: qty, 
          _localTotal: qty * parseFloat(Math.max(0, newCart[idx].price)) * (1 - (newCart[idx].discountPercent || 0)/100) 
        };
        return { cart: newCart, selectedCartLineId: product.id };
      }
      
      const newItem = { 
        ...product, 
        quantity: 1, 
        discountPercent: 0, 
        _localTotal: Math.max(0, parseFloat(product.price)) 
      };
      
      return { cart: [newItem, ...prevCart], selectedCartLineId: product.id };
    });
  },

  updateItemFields: (productId, fields) => {
    set((state) => {
      const newCart = state.cart.map(item => {
        if (item.id === productId) {
          const updated = { ...item, ...fields };
          updated._localTotal = updated.quantity * parseFloat(Math.max(0, updated.price)) * (1 - (updated.discountPercent || 0)/100);
          return updated;
        }
        return item;
      });
      return { cart: newCart, selectedCartLineId: productId };
    });
  },

  removeItem: (productId) => {
    set((state) => ({
      cart: state.cart.filter(item => item.id !== productId),
      selectedCartLineId: state.selectedCartLineId === productId ? null : state.selectedCartLineId
    }));
  },

  clearCart: () => {
    set({ cart: [], selectedCartLineId: null });
  },

  setSelectedCartLineId: (id) => set({ selectedCartLineId: id }),

  getGrandTotal: () => {
    return get().cart.reduce((sum, item) => sum + item._localTotal, 0);
  }
}));
