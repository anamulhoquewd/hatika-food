"use client"

import { ProductCard } from "@/components/products/product-card"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { type Product } from "@/lib/data"
import { useProductStore } from "@/stores/useProductStore"
import { motion } from "framer-motion"
import { BadgeCheck, Banknote, MessageCircle, Truck } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

function ProductSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="aspect-4/5 w-full rounded-2xl" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  )
}

export default function ProductsPage() {
  const [selected, setSelected] = useState<Product | null>(null)
  const products = useProductStore((state) => state.products)
  const loading = useProductStore((state) => state.loading)
  const error = useProductStore((state) => state.error)
  const fetchProducts = useProductStore((state) => state.fetchProducts)

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  return (
    <>
      <Header solid />
      <main>
        <section className="relative overflow-hidden px-5 pt-26 pb-2.5 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-lg font-bold tracking-tight md:text-2xl">
                All Products
              </h1>
              <p className="text-xs text-muted-foreground md:text-sm">
                Total {products.length.toLocaleString("en-US")} products
              </p>
            </motion.div>
          </div>
        </section>

        <section
          className="mx-auto max-w-7xl px-5 pb-24 lg:px-8"
          aria-label="All Products"
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
            {loading &&
              products.length === 0 &&
              Array.from({ length: 8 }, (_, index) => (
                <ProductSkeleton key={index} />
              ))}
            {error && (
              <p
                role="alert"
                className="col-span-full text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {!loading && !error && products.length === 0 && (
              <p className="col-span-full text-sm text-muted-foreground">
                No products available at the moment.
              </p>
            )}
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: (index % 4) * 0.08, duration: 0.45 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/60">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="grid grid-cols-3 gap-3 sm:gap-8">
              {[
                [BadgeCheck, "Authentic"],
                [Banknote, "Cash on Delivery"],
                [Truck, "Fast Delivery"],
              ].map(([Icon, label]) => (
                <div
                  key={label as string}
                  className="flex flex-col items-center gap-2 text-center text-xs font-semibold text-foreground/75 sm:flex-row sm:text-sm"
                >
                  <Icon className="size-5 text-primary" />
                  {label as string}
                </div>
              ))}
            </div>
            <Link
              href="https://wa.me/8801932918558"
              target="_blank"
              className="w-full sm:w-auto"
            >
              <Button variant="secondary" className="cursor-pointer">
                <MessageCircle className="size-5" />
                Send a message for custom orders
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}

export { ProductSkeleton }
