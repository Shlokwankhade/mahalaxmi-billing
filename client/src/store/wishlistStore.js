import { create } from "zustand";
import { persist } from "zustand/middleware";
const useWishlistStore = create(persist(
  (set, get) => ({
    wishlist: {},
    toggle: (product) => {
      const w = get().wishlist;
      if (w[product.id]) { const n={...w}; delete n[product.id]; set({wishlist:n}); return false; }
      else { set({wishlist:{...w,[product.id]:product}}); return true; }
    },
    isWishlisted: (id) => !!get().wishlist[id],
    getAll: () => Object.values(get().wishlist),
    count: () => Object.keys(get().wishlist).length,
    clear: () => set({wishlist:{}}),
  }),
  { name:"mahalaxmi-wishlist" }
));
export default useWishlistStore;