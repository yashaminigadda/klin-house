import { create } from "zustand";
import { BEERS } from "@/data/beers";

interface KilnState {
  activeIndex: number;
  dir: 1 | -1;
  hoveredCard: number | null;
  openCard: number | null;
  ready: boolean;
  entered: boolean;
  logoDone: boolean;
  cart: Record<string, number>;
  toast: string | null;
  toastKey: number;

  setActive: (index: number, direction?: 1 | -1) => void;
  next: (direction: 1 | -1) => void;
  setHoveredCard: (index: number | null) => void;
  tapCard: (index: number) => void;
  closeCard: () => void;
  setReady: (ready: boolean) => void;
  setEntered: (entered: boolean) => void;
  setLogoDone: (done: boolean) => void;
  addToCart: (beerId: string, count?: number, quiet?: boolean, customToast?: string) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const n = BEERS.length;

function wrapIndex(idx: number): number {
  return ((idx % n) + n) % n;
}

function shortestDirection(from: number, to: number): 1 | -1 {
  const diff = (to - from + n) % n;
  return diff <= n / 2 ? 1 : -1;
}

export const useKilnStore = create<KilnState>((set, get) => ({
  activeIndex: 0,
  dir: 1,
  hoveredCard: null,
  openCard: null,
  ready: false,
  entered: false,
  logoDone: false,
  cart: {},
  toast: null,
  toastKey: 0,

  setActive: (index, direction) => {
    const nextIdx = wrapIndex(index);
    const cur = get().activeIndex;
    if (nextIdx === cur) return;
    const d = direction ?? shortestDirection(cur, nextIdx);
    set({ activeIndex: nextIdx, dir: d });
  },

  next: (direction) => {
    const cur = get().activeIndex;
    set({ activeIndex: wrapIndex(cur + direction), dir: direction });
  },

  setHoveredCard: (index) => set({ hoveredCard: index }),

  tapCard: (index) =>
    set((state) => ({
      openCard: state.openCard === index ? null : index,
    })),

  closeCard: () => set({ openCard: null }),

  setReady: (ready) => set({ ready }),
  setEntered: (entered) => set({ entered }),
  setLogoDone: (logoDone) => set({ logoDone }),

  addToCart: (beerId, count = 1, quiet = false, customToast) => {
    const beer = BEERS.find((b) => b.id === beerId);
    set((state) => ({
      cart: {
        ...state.cart,
        [beerId]: (state.cart[beerId] ?? 0) + count,
      },
      ...(quiet
        ? {}
        : {
            toast:
              customToast ??
              `Added ${count > 1 ? `${count}× ` : ""}${beer?.name ?? beerId} to your cart`,
            toastKey: state.toastKey + 1,
          }),
    }));
  },

  showToast: (msg) =>
    set((state) => ({ toast: msg, toastKey: state.toastKey + 1 })),

  clearToast: () => set({ toast: null }),
}));

export function syncRootThemeColors(index: number) {
  if (typeof document === "undefined") return;
  const beer = BEERS[wrapIndex(index)];
  const root = document.documentElement;
  root.style.setProperty("--accent", beer.colours.accent);
  root.style.setProperty("--deep", beer.colours.deep);
}
