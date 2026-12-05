"use client"

import api from "@/axios/intercepter"
import { create } from "zustand"

export const productCategories = [
  "nuts",
  "honey",
  "ghee",
  "seeds",
  "spices",
  "organic",
  "gur",
] as const

export type ProductCategory = (typeof productCategories)[number]

export type ProductImage = {
  url: string
  key: string
  alt: string
  position: number
}

export type AdminProduct = {
  id: string
  name: string
  slug: string
  description: string
  keyFeatures: string[]
  ingredients: string[]
  images: ProductImage[]
  price: number
  salePrice?: number
  stock: number
  weight: string
  category: ProductCategory
  isActive: boolean
}

interface ApiProduct {
  _id: string
  title: string
  slug: string
  description?: string
  keyFeatures?: string[]
  ingredients?: string[]
  images: ProductImage[]
  isActive: boolean
  stock: number
  price: number
  prevPrice?: number
  weight?: string
  category?: ProductCategory
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  warning?: string
  data: T
  pagination?: {
    totalPages: number
  }
}

type AdminProductsState = {
  products: AdminProduct[]
  loading: boolean
  error: string | null
  fetchProducts: () => Promise<void>
  fetchProductById: (id: string) => Promise<AdminProduct>
  createProduct: (formData: FormData) => Promise<AdminProduct>
  updateProduct: (
    id: string,
    details: FormData,
    images?: FormData
  ) => Promise<{ product: AdminProduct; cleanupWarning: boolean }>
  deleteProduct: (id: string) => Promise<boolean>
  setProductActive: (id: string, isActive: boolean) => Promise<void>
}

export function mapAdminProduct(product: ApiProduct): AdminProduct {
  const isOnSale =
    typeof product.prevPrice === "number" && product.prevPrice > product.price

  return {
    id: product._id,
    name: product.title,
    slug: product.slug,
    description: product.description ?? "",
    keyFeatures: product.keyFeatures ?? [],
    ingredients: product.ingredients?.filter(Boolean) ?? [],
    images: [...(product.images ?? [])].sort(
      (left, right) => left.position - right.position
    ),
    price: isOnSale ? (product.prevPrice ?? product.price) : product.price,
    salePrice: isOnSale ? product.price : undefined,
    stock: product.stock,
    weight: product.weight ?? "",
    category: product.category ?? "organic",
    isActive: product.isActive,
  }
}

function getApiMessage(error: unknown) {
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
        if ("error" in data) {
          if (typeof data.error === "string") return data.error
          if (
            typeof data.error === "object" &&
            data.error !== null &&
            "message" in data.error &&
            typeof data.error.message === "string"
          ) {
            return data.error.message
          }
        }
        if ("fields" in data && Array.isArray(data.fields)) {
          const fieldMessage = data.fields.find(
            (field): field is { name: string; message: string } =>
              typeof field === "object" &&
              field !== null &&
              "message" in field &&
              typeof field.message === "string"
          )?.message
          if (fieldMessage) return fieldMessage
        }
      }
    }
  }
  return error instanceof Error ? error.message : "পণ্য সংরক্ষণ করা যায়নি।"
}

function assertApiSuccess<T>(response: ApiResponse<T>) {
  if (!response.success) {
    throw new Error(response.message ?? "সার্ভার অনুরোধটি সম্পন্ন করতে পারেনি।")
  }
  return response.data
}

function detailsFormData(product: AdminProduct, isActive = product.isActive) {
  const formData = new FormData()
  formData.append("title", product.name)
  formData.append("slug", product.slug)
  formData.append("description", product.description)
  formData.append("keyFeatures", JSON.stringify(product.keyFeatures))
  formData.append("ingredients", JSON.stringify(product.ingredients))
  formData.append("price", String(product.salePrice ?? product.price))
  if (product.salePrice !== undefined) {
    formData.append("prevPrice", String(product.price))
  } else {
    formData.append("prevPrice", "")
  }
  formData.append("stock", String(product.stock))
  formData.append("isActive", String(isActive))
  formData.append("weight", product.weight)
  formData.append("category", product.category)
  return formData
}

export const getProductErrorMessage = getApiMessage

export const useAdminProductsStore = create<AdminProductsState>((set, get) => ({
  products: [],
  loading: true,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null })
    try {
      const firstResponse = await api.get<ApiResponse<ApiProduct[]>>(
        "/products",
        { params: { page: 1, limit: 100, sortBy: "createdAt", sortType: "desc" } }
      )
      const firstPage = assertApiSuccess(firstResponse.data)
      const totalPages = firstResponse.data.pagination?.totalPages ?? 1
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) =>
          api.get<ApiResponse<ApiProduct[]>>("/products", {
            params: {
              page: index + 2,
              limit: 100,
              sortBy: "createdAt",
              sortType: "desc",
            },
          })
        )
      )
      const products = [
        ...firstPage,
        ...remainingPages.flatMap((response) =>
          assertApiSuccess(response.data)
        ),
      ].map(mapAdminProduct)
      set({ products, loading: false, error: null })
    } catch (error) {
      const message = getApiMessage(error)
      set({ loading: false, error: message })
    }
  },

  fetchProductById: async (id) => {
    const response = await api.get<ApiResponse<ApiProduct>>(
      `/products/${encodeURIComponent(id)}`
    )
    return mapAdminProduct(assertApiSuccess(response.data))
  },

  createProduct: async (formData) => {
    const response = await api.post<ApiResponse<ApiProduct>>(
      "/products/register",
      formData
    )
    const product = mapAdminProduct(assertApiSuccess(response.data))
    set((state) => ({ products: [product, ...state.products] }))
    return product
  },

  updateProduct: async (id, details, images) => {
    const detailsResponse = await api.patch<ApiResponse<ApiProduct>>(
      `/products/${encodeURIComponent(id)}`,
      details
    )
    let product = mapAdminProduct(assertApiSuccess(detailsResponse.data))
    let cleanupWarning = false
    set((state) => ({
      products: state.products.map((item) => (item.id === id ? product : item)),
    }))

    if (images) {
      const imagesResponse = await api.patch<ApiResponse<ApiProduct>>(
        `/products/${encodeURIComponent(id)}/images`,
        images
      )
      product = mapAdminProduct(assertApiSuccess(imagesResponse.data))
      cleanupWarning = Boolean(imagesResponse.data.warning)
      set((state) => ({
        products: state.products.map((item) =>
          item.id === id ? product : item
        ),
      }))
    }
    return { product, cleanupWarning }
  },

  deleteProduct: async (id) => {
    const response = await api.delete<ApiResponse<unknown>>(
      `/products/${encodeURIComponent(id)}`
    )
    assertApiSuccess(response.data)
    set((state) => ({
      products: state.products.filter((product) => product.id !== id),
    }))
    return Boolean(response.data.warning)
  },

  setProductActive: async (id, isActive) => {
    const product = get().products.find((item) => item.id === id)
    if (!product) throw new Error("পণ্যটি তালিকায় পাওয়া যায়নি।")
    const response = await api.patch<ApiResponse<ApiProduct>>(
      `/products/${encodeURIComponent(id)}`,
      detailsFormData(product, isActive)
    )
    const updatedProduct = mapAdminProduct(assertApiSuccess(response.data))
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? updatedProduct : item
      ),
    }))
  },
}))
