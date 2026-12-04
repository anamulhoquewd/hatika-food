"use client"

import type { CartItem, Product } from "@/lib/data"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type CartStore = {
  items: CartItem[]
  isOpen: boolean
  add: (product: Product, quantity?: number) => void
  remove: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clear: () => void
  open: () => void
  close: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (product, quantity = 1) =>
        set((state) => {
          if (product.stock < 1) return state

          const quantityToAdd = Math.max(0, Math.floor(quantity))
          if (quantityToAdd < 1) return state

          const item = state.items.find((item) => item.id === product.id)
          const nextQuantity = Math.min(
            (item?.quantity ?? 0) + quantityToAdd,
            product.stock
          )

          return {
            items: item
              ? state.items.map((cartItem) =>
                  cartItem.id === product.id
                    ? {
                        ...cartItem,
                        stock: product.stock,
                        quantity: nextQuantity,
                      }
                    : cartItem
                )
              : [...state.items, { ...product, quantity: nextQuantity }],
          }
        }),
      remove: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clear: () => set({ items: [], isOpen: false }),
      setQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity < 1 ||
            (state.items.find((item) => item.id === id)?.stock ?? 0) < 1
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        quantity: Math.min(Math.floor(quantity), item.stock),
                      }
                    : item
                ),
        })),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "tiltil-cart",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: () => ({ items: [], isOpen: false }),
    }
  )
)
