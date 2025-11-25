import { create } from "zustand";

interface UnsavedChangesStore {
  hasChanges: boolean;
  setHasChanges: (value: boolean) => void;
  reset: () => void;

  pendingNavigation: null | string;
  setPendingNavigation: (path: string | null) => void;
}

export const useUnsavedChangesStore = create<UnsavedChangesStore>((set) => ({
  hasChanges: false,
  setHasChanges: (value) => set({ hasChanges: value }),

  pendingNavigation: null,
  setPendingNavigation: (path) => set({ pendingNavigation: path }),

  reset: () => set({ hasChanges: false, pendingNavigation: null }),
}));