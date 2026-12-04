"use client"

import api from "@/axios/intercepter"
import type { Product } from "@/lib/data"
import { create } from "zustand"

interface ApiProduct {
  _id: string
  title: string
  slug: string
  description?: string
  keyFeatures?: string[]
  ingredients?: string[]
  images: Array<{ url: string }>
  isActive: boolean
  stock: number
  price: number
  prevPrice?: number
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
  pagination?: {
    total: number
    totalPages: number
  }
}

type ProductState = {
  products: Product[]
  product: Product | null
  loading: boolean
  productLoading: boolean
  error: string | null
  productError: string | null
  fetchProducts: () => Promise<void>
  fetchProductBySlug: (slug: string) => Promise<void>
}

function mapProduct(product: ApiProduct): Product {
  const previousPrice = product.prevPrice
  const isOnSale =
    typeof previousPrice === "number" && previousPrice > product.price

  return {
    id: product._id,
    name: product.title,
    slug: product.slug,
    description: product.description ?? "",
    price: isOnSale ? previousPrice : product.price,
    salePrice: isOnSale ? product.price : undefined,
    images: product.images.map((image) => image.url),
    stock: product.stock,
    keyFeatures: product.keyFeatures ?? [],
    ingredients: product.ingredients ?? [],
    isActive: product.isActive,
  }
}

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response
    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data
      if (typeof data === "object" && data !== null) {
        if ("message" in data && typeof data.message === "string") {
          return data.message
        }
        if (
          "error" in data &&
          typeof data.error === "object" &&
          data.error !== null &&
          "message" in data.error &&
          typeof data.error.message === "string"
        ) {
          return data.error.message
        }
      }
    }
  }

  return error instanceof Error ? error.message : "পণ্য লোড করা যায়নি।"
}

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  product: null,
  loading: false,
  productLoading: false,
  error: null,
  productError: null,

  fetchProducts: async () => {
    set({ loading: true, error: null })
    try {
      const params = {
        limit: 100,
        sortBy: "createdAt",
        sortType: "desc",
        isActive: true,
      }
      const response = await api.get<ApiResponse<ApiProduct[]>>("/products", {
        params: { ...params, page: 1 },
      })

      if (!response.data.success || !Array.isArray(response.data.data)) {
        throw new Error(response.data.message ?? "পণ্য লোড করা যায়নি।")
      }

      const totalPages = response.data.pagination?.totalPages ?? 1
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) =>
          api.get<ApiResponse<ApiProduct[]>>("/products", {
            params: { ...params, page: index + 2 },
          })
        )
      )
      const products = [
        ...response.data.data,
        ...remainingPages.flatMap((page) => {
          if (!page.data.success || !Array.isArray(page.data.data)) {
            throw new Error(page.data.message ?? "পণ্য লোড করা যায়নি।")
          }
          return page.data.data
        }),
      ]

      set({
        products: products
          .filter((product) => product.isActive)
          .map(mapProduct),
        loading: false,
      })
    } catch (error) {
      set({ loading: false, error: getErrorMessage(error) })
    }
  },

  fetchProductBySlug: async (slug) => {
    set({ product: null, productLoading: true, productError: null })
    try {
      const response = await api.get<ApiResponse<ApiProduct>>(
        `/products/slug/${encodeURIComponent(slug)}`
      )

      if (!response.data.success) {
        throw new Error(response.data.message ?? "পণ্য পাওয়া যায়নি।")
      }
      if (!response.data.data?.isActive) {
        throw new Error("পণ্য পাওয়া যায়নি।")
      }

      set({ product: mapProduct(response.data.data), productLoading: false })
    } catch (error) {
      set({ productLoading: false, productError: getErrorMessage(error) })
    }
  },
}))
