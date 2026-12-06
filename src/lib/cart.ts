"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { brand } from "./brand";

export type CartItem = { slug: string; size: string; color?: string; qty: number };

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (slug: string, size: string, color?: string) => void;
  setQty: (slug: string, size: string, qty: number, color?: string) => void;
  remove: (slug: string, size: string, color?: string) => void;
  setOpen: (open: boolean) => void;
};

const same = (a: CartItem, slug: string, size: string, color?: string) =>
  a.slug === slug && a.size === size && a.color === color;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (slug, size, color) =>
        set((s) => {
          const existing = s.items.find((i) => same(i, slug, size, color));
          const items = existing
            ? s.items.map((i) => (same(i, slug, size, color) ? { ...i, qty: i.qty + 1 } : i))
            : [...s.items, { slug, size, ...(color ? { color } : {}), qty: 1 }];
          return { items, open: true };
        }),
      setQty: (slug, size, qty, color) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => !same(i, slug, size, color))
              : s.items.map((i) => (same(i, slug, size, color) ? { ...i, qty } : i)),
        })),
      remove: (slug, size, color) => set((s) => ({ items: s.items.filter((i) => !same(i, slug, size, color)) })),
      setOpen: (open) => set({ open }),
    }),
    {
      name: `bag-${brand.id}`,
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);

export const useBagCount = () => useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
