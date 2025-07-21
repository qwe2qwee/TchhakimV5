// stores/useNavLockStore.ts
import { create } from "zustand";

type NavLockStore = {
  isLocked: boolean;
  lock: () => void;
  unlock: () => void;
};

export const useNavLockStore = create<NavLockStore>((set) => ({
  isLocked: false,
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false }),
}));
