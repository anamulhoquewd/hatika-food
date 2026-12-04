import type { Metadata } from "next"
import { ProductDetailPage } from "./product-detail"

type ProductRouteProps = { params: Promise<{ slug: string }> }

export const metadata: Metadata = {
  title: "Product | Tiltil",
}

export default async function ProductPage({ params }: ProductRouteProps) {
  const { slug } = await params
  return <ProductDetailPage slug={slug} />
}
