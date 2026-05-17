import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCartStore = create(persist(
  (set, get) => ({
    cart: {},
    notes: "",

    addToCart: (product) => {
      const cart = get().cart;
      const existing = cart[product.id];
      set({
        cart: {
          ...cart,
          [product.id]: {
            id: product.id,
            name: product.name,
            sku: product.sku,
            effective_price: product.effective_price,
            available_stock: product.available_stock,
            image_url: product.image_url || null,
            qty: existing ? existing.qty + 1 : 1
          }
        }
      });
    },

    removeFromCart: (id) => {
      const cart = get().cart;
      const item = cart[id];
      if (!item) return;
      if (item.qty <= 1) {
        const next = { ...cart };
        delete next[id];
        set({ cart: next });
      } else {
        set({ cart: { ...cart, [id]: { ...item, qty: item.qty - 1 } } });
      }
    },

    clearCart: () => set({ cart: {}, notes: "" }),
    setNotes: (notes) => set({ notes }),

    cartItems: () => Object.values(get().cart),
    cartCount: () => Object.values(get().cart).reduce((s, i) => s + i.qty, 0),
    cartTotal: () => Object.values(get().cart).reduce((s, i) => s + (i.effective_price * i.qty), 0),
  }),
  { name: "mahalaxmi-cart" }
));

export default useCartStore;