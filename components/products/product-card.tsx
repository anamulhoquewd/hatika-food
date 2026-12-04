import { formatPrice, Product } from "@/lib/data"
import { useCartStore } from "@/stores/useCartStore"
import { motion } from "framer-motion"
import { ShoppingCartPlus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"

export function ProductCard({
  product,
  image = product.images[0],
}: {
  product: Product
  image?: string
}) {
  const add = useCartStore((s) => s.add)
  const openCart = useCartStore((s) => s.open)
  const sale = product.salePrice !== undefined

  const addToCart = () => {
    add(product)
    toast.success(`${product.name} added to cart`, {
      action: { label: "View cart", onClick: openCart },
    })
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      className="group flex h-full flex-col"
    >
      <Link href={`/products/${product.slug}`} className="mt-4 block">
        <div className="relative overflow-hidden rounded bg-secondary">
          {sale && (
            <Badge className="absolute top-4 left-4 z-10 bg-primary text-primary-foreground">
              Sale
            </Badge>
          )}
          <div className="block aspect-4/5 w-full overflow-hidden">
            {image && (
              <Image
                src={image}
                alt={product.name}
                className="size-full object-cover transition duration-700 group-hover:scale-105 group-hover:opacity-0"
                width={1000}
                height={1000}
              />
            )}
            {product.images[1] && (
              <Image
                width={1000}
                height={1000}
                src={product.images[1]}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 size-full object-cover opacity-0 transition duration-700 group-hover:opacity-100"
              />
            )}
          </div>
        </div>
      </Link>

      <div className="mt-4 flex flex-1 flex-col gap-1">
        <Link href={`/products/${product.slug}`} className="w-fit">
          <h3 className="line-clamp-2 text-base font-semibold group-hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">
              {formatPrice(product.salePrice ?? product.price)}
            </span>
            {sale && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <Button
            className="w-full cursor-pointer rounded p-2 text-sm font-medium sm:text-lg"
            onClick={addToCart}
            disabled={product.stock < 1}
            aria-label={`${product.name} Add to cart`}
            size="lg"
            variant="default"
          >
            <ShoppingCartPlus /> Add to cart
          </Button>
        </div>
      </div>
    </motion.article>
  )
}

export default ProductCard
