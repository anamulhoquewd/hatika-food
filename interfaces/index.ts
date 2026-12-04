export interface IImage {
  alt: string
  url: string
  position: number
  key: string
}

export interface IProduct {
  _id: string
  title: string
  slug: string
  description?: string
  keyFeatures?: string[]
  ingredients?: string[]
  images: IImage[]
  specifications?: Map<string, string>
  isActive: boolean
  stock: number
  price: number
  prevPrice?: number
  weight?: string
  category?: string

  createdAt: Date
  updatedAt: Date
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  nextPage?: number;
  prevPage?: number;
}