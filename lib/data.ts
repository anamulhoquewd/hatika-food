export type Product = {
  id: string
  name: string
  slug: string
  description: string
  price: number
  salePrice?: number
  images: string[]
  stock: number
  keyFeatures: string[]
  ingredients?: string[]
  isActive: boolean
}

export type CartItem = Product & { quantity: number }

export const formatPrice = (value: number) =>
  `৳ ${value.toLocaleString("en-BD")}`
