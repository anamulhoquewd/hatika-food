"use client"

import { HeroSection } from "@/components/hero-section"
import { ProductCard } from "@/components/products/product-card"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useProductStore } from "@/stores/useProductStore"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Banknote,
  CircleCheck,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect } from "react"

export default function Page() {
  const products = useProductStore((state) => state.products)
  const loading = useProductStore((state) => state.loading)
  const error = useProductStore((state) => state.error)
  const fetchProducts = useProductStore((state) => state.fetchProducts)
  const featured = products.slice(0, 4)

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  return (
    <>
      <Header />
      <main>
        <HeroSection />
        {/* <section className="border-y border-border/70 bg-card/50">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-7 md:grid-cols-4 lg:px-8">
            {[
              [ShieldCheck, "100% Original"],
              [Banknote, "Cash on Delivery"],
              [Truck, " Nationwide Delivery"],
              [CircleCheck, "Quality Assured"],
            ].map(([Icon, label]) => (
              <div
                key={label as string}
                className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground/75"
              >
                <Icon className="size-5 text-primary" />
                {label as string}
              </div>
            ))}
          </div>
        </section> */}

        <section
          id="products"
          className="mx-auto max-w-7xl px-5 py-12 md:py-18 lg:px-8"
        >
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold tracking-[.18em] text-primary">
                আমাদের পণ্যসমূহ
              </p>
              <h2 className="text-3xl font-bold md:text-4xl">
                যে পণ্যটি আপনি চান
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden items-center gap-2 text-sm font-semibold text-primary sm:flex"
            >
              সকল পণ্য দেখুন <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-6">
            {loading &&
              products.length === 0 &&
              Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="flex flex-col gap-4">
                  <Skeleton className="aspect-4/5 w-full rounded-2xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            {error && (
              <p
                role="alert"
                className="col-span-full text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {!loading && !error && featured.length === 0 && (
              <p className="col-span-full text-sm text-muted-foreground">
                কোনো পণ্য পাওয়া যায়নি।
              </p>
            )}
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <Link
            href="/products"
            className="mt-10 flex items-center justify-center gap-2 text-sm font-semibold text-primary sm:hidden"
          >
            সকল পণ্য দেখুন <ArrowRight className="size-4" />
          </Link>
        </section>
        {/* <section className="bg-secondary/60">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 md:grid-cols-2 lg:px-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -right-5 -bottom-5 size-full rounded-3xl border-2 border-primary/40" />
              {(products[1]?.images[0] ?? products[0]?.images[0]) && (
                <Image
                  src={"/hatika-logo.jpeg"}
                  alt={
                    products[1]?.name ??
                    products[0]?.name ??
                    "A product of Hatika food"
                  }
                  width={1000}
                  height={1000}
                  className="relative aspect-square w-full rounded-3xl border-border object-cover"
                />
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="mb-3 text-sm font-bold tracking-[.18em] text-primary">
                আমাদের সম্পর্কে
              </p>
              <h2 className="text-3xl leading-tight font-bold md:text-5xl">
                একটি ছোট দৃষ্টিভঙ্গি,
                <br />
                একটি বড় প্রতিশ্রুতি
              </h2>
              <p className="mt-6 leading-8 text-muted-foreground">
                Hatika started with a simple belief—good food doesn't have to
                travel far, it just needs to reach the right hands. We are
                committed to bringing you the finest, handpicked ingredients
                that nourish your body and delight your taste buds.
              </p>

              <Button
                render={<Link href="/about" />}
                variant="outline"
                className="mt-8 rounded-full"
              >
                Learn More <ArrowRight data-icon="inline-end" />
              </Button>
            </motion.div>
          </div>
        </section> */}
        <section className="bg-primary">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 px-5 py-16 md:flex-row md:items-center lg:px-8">
            <div>
              <p className="text-sm font-bold tracking-[.18em] text-primary-foreground/70">
                Start Today
              </p>
              <h2 className="mt-2 text-3xl font-bold text-primary-foreground md:text-4xl">
                Your Body, Your Care.
              </h2>
              <p className="mt-2 text-primary-foreground/80">
                Taste the purity of authentic food delivered to your doorstep.
              </p>
            </div>
            <Button
              render={
                <a
                  href="https://wa.me/8801580965762"
                  target="_blank"
                  rel="noreferrer"
                />
              }
              size="lg"
              variant="secondary"
              className="rounded-full"
            >
              <MessageCircle data-icon="inline-start" />
              Order on WhatsApp
            </Button>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
