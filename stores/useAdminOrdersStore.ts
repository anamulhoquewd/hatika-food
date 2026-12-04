"use client"

import api from "@/axios/intercepter"
import {
  makeOrderNumber,
  type AdminOrder,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orders"
import { create } from "zustand"

type ApiOrder = {
  _id: string
  orderNumber?: string
  trackingId?: string
  customer: {
    name: string
    phone: string
    email?: string
  }
  address: string
  district: string
  note?: string
  items: Array<{
    productId: string | { _id?: string; toString: () => string }
    title: string
    image?: string
    price: number
    quantity: number
  }>
  paymentMethod: "cod"
  paymentStatus?: PaymentStatus
  status: OrderStatus
  subtotal: number
  deliveryFee: number
  total: number
  createdAt: string
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
  pagination?: {
    totalPages: number
  }
}

type AdminOrdersState = {
  orders: AdminOrder[]
  loading: boolean
  error: string | null
  fetchOrders: () => Promise<void>
  fetchOrderById: (id: string) => Promise<AdminOrder>
  updateStatus: (id: string, status: OrderStatus) => Promise<AdminOrder>
  deleteOrder: (id: string) => Promise<void>
}

export function mapAdminOrder(order: ApiOrder): AdminOrder {
  const createdAt = new Date(order.createdAt).toISOString()
  return {
    id: order._id,
    orderNumber: order.orderNumber ?? makeOrderNumber(order._id, createdAt),
    trackingId: order.trackingId ?? "",
    customer: order.customer,
    address: order.address,
    district: order.district,
    note: order.note,
    items: order.items.map((item) => ({
      productId:
        typeof item.productId === "string"
          ? item.productId
          : item.productId?._id
            ? String(item.productId._id)
            : String(item.productId),
      name: item.title,
      image: item.image ?? "",
      quantity: item.quantity,
      unitPrice: item.price,
    })),
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus ?? "due",
    status: order.status,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    createdAt,
  }
}

function getApiError(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response
    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response &&
      typeof response.data === "object" &&
      response.data !== null
    ) {
      const data = response.data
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
  return error instanceof Error
    ? error.message
    : "অর্ডার অনুরোধটি সম্পন্ন হয়নি।"
}

function requireSuccess<T>(response: ApiResponse<T>) {
  if (!response.success) {
    throw new Error(response.message ?? "সার্ভার অনুরোধটি সম্পন্ন করতে পারেনি।")
  }
  return response.data
}

export const getOrderErrorMessage = getApiError

export const useAdminOrdersStore = create<AdminOrdersState>((set) => ({
  orders: [],
  loading: true,
  error: null,

  fetchOrders: async () => {
    set({ loading: true, error: null })
    try {
      const firstResponse = await api.get<ApiResponse<ApiOrder[]>>("/orders", {
        params: { page: 1, limit: 100 },
      })
      const firstPage = requireSuccess(firstResponse.data)
      const totalPages = firstResponse.data.pagination?.totalPages ?? 1
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) =>
          api.get<ApiResponse<ApiOrder[]>>("/orders", {
            params: { page: index + 2, limit: 100 },
          })
        )
      )
      const orders = [
        ...firstPage,
        ...remainingPages.flatMap((response) => requireSuccess(response.data)),
      ]
        .map(mapAdminOrder)
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime()
        )
      set({ orders, loading: false, error: null })
    } catch (error) {
      const message = getApiError(error)
      set({ loading: false, error: message })
    }
  },

  fetchOrderById: async (id) => {
    const response = await api.get<ApiResponse<ApiOrder>>(
      `/orders/${encodeURIComponent(id)}`
    )
    const order = mapAdminOrder(requireSuccess(response.data))
    set((state) => ({
      orders: [
        order,
        ...state.orders.filter((existing) => existing.id !== order.id),
      ],
    }))
    return order
  },

  updateStatus: async (id, status) => {
    const response = await api.patch<ApiResponse<ApiOrder>>(
      `/orders/${encodeURIComponent(id)}/status`,
      { status }
    )
    const order = mapAdminOrder(requireSuccess(response.data))
    set((state) => ({
      orders: state.orders.map((existing) =>
        existing.id === order.id ? order : existing
      ),
    }))
    return order
  },

  deleteOrder: async (id) => {
    const response = await api.delete<ApiResponse<unknown>>(
      `/orders/${encodeURIComponent(id)}`
    )
    requireSuccess(response.data)
    set((state) => ({
      orders: state.orders.filter((order) => order.id !== id),
    }))
  },
}))
