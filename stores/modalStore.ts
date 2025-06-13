// stores/productModalStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export enum ProductModalTrigger {
  PRODUCT_VIEW = "product_view",
  ADD_TO_CART = "add_to_cart",
  WISHLIST_ACTION = "wishlist_action",
  PRODUCT_SEARCH = "product_search",
  CHECKOUT_ABANDON = "checkout_abandon",
}

export type UserPreference = "allow" | "reduce" | "disable";
export type LanguageType = "ar" | "en" | "fr";

interface ProductModalConfig {
  // Product-specific thresholds
  productViewsThreshold: number; // Show after X product views
  cartActionsThreshold: number; // Show after X cart actions
  minTimeBetweenShows: number; // 24 hours default
  maxShowsPerDay: number;
  cooldownAfterDismiss: number; // 2 hours default

  // Product targeting
  enableOnProductView: boolean;
  enableOnCartActions: boolean;
  enableOnWishlistActions: boolean;
  enableOnSearch: boolean;
}

interface ProductModalStore {
  // State
  isModalVisible: boolean;
  lastShownAt: number | null;
  productViewCount: number;
  cartActionCount: number;
  wishlistActionCount: number;
  searchActionCount: number;
  dailyShowCount: number;
  lastResetDate: string;
  userDismissedToday: boolean;
  userPreference: UserPreference;
  config: ProductModalConfig;
  lastProductId: string | null;

  // Actions
  showModal: () => void;
  hideModal: (userDismissed?: boolean) => void;
  trackProductView: (productId: string) => void;
  trackCartAction: (action: "add" | "remove", productId: string) => void;
  trackWishlistAction: (productId: string) => void;
  trackProductSearch: (query: string) => void;
  shouldShowModal: () => boolean;
  setUserPreference: (preference: UserPreference) => void;
  updateConfig: (config: Partial<ProductModalConfig>) => void;
  reset: () => void;
}

const DEFAULT_CONFIG: ProductModalConfig = {
  productViewsThreshold: 5, // Show after viewing 5 products
  cartActionsThreshold: 3, // Show after 3 cart actions
  minTimeBetweenShows: 24 * 60 * 60 * 1000, // 24 hours
  maxShowsPerDay: 1, // Once per day
  cooldownAfterDismiss: 4 * 60 * 60 * 1000, // 4 hours cooldown
  enableOnProductView: true,
  enableOnCartActions: true,
  enableOnWishlistActions: true,
  enableOnSearch: false, // Usually don't interrupt search
};

export const useProductModalStore = create<ProductModalStore>()(
  persist(
    (set, get) => ({
      // Initial state
      isModalVisible: false,
      lastShownAt: null,
      productViewCount: 0,
      cartActionCount: 0,
      wishlistActionCount: 0,
      searchActionCount: 0,
      dailyShowCount: 0,
      lastResetDate: new Date().toDateString(),
      userDismissedToday: false,
      userPreference: "allow",
      config: DEFAULT_CONFIG,
      lastProductId: null,

      showModal: () => {
        const state = get();
        if (state.shouldShowModal()) {
          set({
            isModalVisible: true,
            lastShownAt: Date.now(),
            dailyShowCount: state.dailyShowCount + 1,
          });
        }
      },

      hideModal: (userDismissed = false) => {
        set({
          isModalVisible: false,
          userDismissedToday: userDismissed,
        });
      },

      trackProductView: (productId: string) => {
        const state = get();
        const newViewCount = state.productViewCount + 1;

        set({
          productViewCount: newViewCount,
          lastProductId: productId,
        });

        // Check if should show modal
        if (
          state.config.enableOnProductView &&
          newViewCount >= state.config.productViewsThreshold &&
          state.shouldShowModal()
        ) {
          // Add small delay to not interrupt product viewing
          setTimeout(() => {
            if (get().shouldShowModal()) {
              get().showModal();
            }
          }, 2000);
        }
      },

      trackCartAction: (action: "add" | "remove", productId: string) => {
        const state = get();
        const newCartCount = state.cartActionCount + 1;

        set({
          cartActionCount: newCartCount,
          lastProductId: productId,
        });

        // Show modal after cart actions (good conversion moment)
        if (
          state.config.enableOnCartActions &&
          action === "add" && // Only on add, not remove
          newCartCount >= state.config.cartActionsThreshold &&
          state.shouldShowModal()
        ) {
          // Show after brief delay
          setTimeout(() => {
            if (get().shouldShowModal()) {
              get().showModal();
            }
          }, 1500);
        }
      },

      trackWishlistAction: (productId: string) => {
        const state = get();
        const newWishlistCount = state.wishlistActionCount + 1;

        set({
          wishlistActionCount: newWishlistCount,
          lastProductId: productId,
        });

        // Wishlist actions indicate interest - good time to show modal
        if (
          state.config.enableOnWishlistActions &&
          newWishlistCount >= 2 && // After 2 wishlist actions
          state.shouldShowModal()
        ) {
          setTimeout(() => {
            if (get().shouldShowModal()) {
              get().showModal();
            }
          }, 1000);
        }
      },

      trackProductSearch: (query: string) => {
        const state = get();
        set({ searchActionCount: state.searchActionCount + 1 });

        // Usually don't show modal during search (interrupts flow)
        // But can be enabled in config if needed
      },

      shouldShowModal: () => {
        const state = get();
        const now = Date.now();
        const today = new Date().toDateString();

        // Reset daily counters if new day
        if (state.lastResetDate !== today) {
          set({
            dailyShowCount: 0,
            lastResetDate: today,
            userDismissedToday: false,
          });
        }

        // Check user preference
        if (state.userPreference === "disable") return false;
        if (state.isModalVisible) return false;

        // Check cooldown after dismissal
        if (state.userDismissedToday && state.lastShownAt) {
          const timeSinceDismiss = now - state.lastShownAt;
          if (timeSinceDismiss < state.config.cooldownAfterDismiss) {
            return false;
          }
        }

        // Check daily limit
        const maxShows =
          state.userPreference === "reduce"
            ? Math.max(1, Math.floor(state.config.maxShowsPerDay / 2))
            : state.config.maxShowsPerDay;

        if (state.dailyShowCount >= maxShows) return false;

        // Check time between shows
        if (state.lastShownAt) {
          const timeSinceLastShow = now - state.lastShownAt;
          if (timeSinceLastShow < state.config.minTimeBetweenShows) {
            return false;
          }
        }

        return true;
      },

      setUserPreference: (preference: UserPreference) => {
        set({ userPreference: preference });
      },

      updateConfig: (newConfig: Partial<ProductModalConfig>) => {
        set({
          config: { ...get().config, ...newConfig },
        });
      },

      reset: () => {
        set({
          isModalVisible: false,
          lastShownAt: null,
          productViewCount: 0,
          cartActionCount: 0,
          wishlistActionCount: 0,
          searchActionCount: 0,
          dailyShowCount: 0,
          lastResetDate: new Date().toDateString(),
          userDismissedToday: false,
          userPreference: "allow",
          lastProductId: null,
        });
      },
    }),
    {
      name: "product-modal-storage",
      storage: createJSONStorage(() => AsyncStorage), // <-- add this line

      partialize: (state) => ({
        lastShownAt: state.lastShownAt,
        productViewCount: state.productViewCount,
        cartActionCount: state.cartActionCount,
        wishlistActionCount: state.wishlistActionCount,
        searchActionCount: state.searchActionCount,
        dailyShowCount: state.dailyShowCount,
        lastResetDate: state.lastResetDate,
        userDismissedToday: state.userDismissedToday,
        userPreference: state.userPreference,
        config: state.config,
        lastProductId: state.lastProductId,
      }),
    }
  )
);

// Easy-to-use hook
export const useProductModal = () => {
  const {
    isModalVisible,
    showModal,
    hideModal,
    trackProductView,
    trackCartAction,
    trackWishlistAction,
    trackProductSearch,
    setUserPreference,
    shouldShowModal,
  } = useProductModalStore();

  return {
    isModalVisible,
    showModal,
    hideModal,
    trackProductView,
    trackCartAction,
    trackWishlistAction,
    trackProductSearch,
    setUserPreference,
    shouldShowModal,
  };
};
