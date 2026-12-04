export const orderStatuses = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const

export type OrderStatus = (typeof orderStatuses)[number]
export type PaymentStatus = "due" | "paid" | "refunded"

export type OrderItem = {
  productId: string
  name: string
  image: string
  quantity: number
  unitPrice: number
}

export type AdminOrder = {
  id: string
  orderNumber: string
  trackingId: string
  customer: {
    name: string
    phone: string
    email?: string
  }
  address: string
  district: string
  note?: string
  items: OrderItem[]
  paymentMethod: "cod"
  paymentStatus: PaymentStatus
  status: OrderStatus
  subtotal: number
  deliveryFee: number
  total: number
  createdAt: string
}

export const statusLabels: Record<OrderStatus, string> = {
  pending: "পেন্ডিং",
  confirmed: "কনফার্মড",
  shipped: "শিপড",
  delivered: "ডেলিভারড",
  cancelled: "বাতিল",
}

export function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value))
}

export function getWhatsAppUrl(phone: string) {
  const digits = phone.replace(/\D/g, "")
  const international = digits.startsWith("880")
    ? digits
    : `88${digits.startsWith("0") ? digits.slice(1) : digits}`
  return `https://wa.me/${international}`
}

export function makeOrderNumber(id: string, createdAt: string | Date) {
  const date = new Date(createdAt)
  const datePart = [
    String(date.getFullYear()).slice(-2),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("")
  return `ORD-${datePart}-${id.slice(-6).toUpperCase()}`
}
