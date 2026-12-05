"use client"

import { ProductCard } from "@/components/products/product-card"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice, type Product } from "@/lib/data"
import { useCartStore } from "@/stores/useCartStore"
import { useProductStore } from "@/stores/useProductStore"
import { AnimatePresence, motion } from "framer-motion"
import {
  Banknote,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock3,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  ShoppingCartPlus,
  Truck,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

export function ProductDetailPage({ slug }: { slug: string }) {
  const product = useProductStore((state) => state.product)
  const products = useProductStore((state) => state.products)
  const loading = useProductStore((state) => state.productLoading)
  const error = useProductStore((state) => state.productError)
  const fetchProductBySlug = useProductStore(
    (state) => state.fetchProductBySlug
  )
  const fetchProducts = useProductStore((state) => state.fetchProducts)

  useEffect(() => {
    void fetchProductBySlug(slug)
  }, [fetchProductBySlug, slug])

  useEffect(() => {
    if (products.length === 0) void fetchProducts()
  }, [fetchProducts, products.length])

  if (loading) {
    return (
      <>
        <Header />
        <main className="mx-auto grid min-h-[70vh] max-w-7xl gap-10 px-5 py-32 lg:grid-cols-2 lg:px-8">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="flex flex-col gap-5">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-28 w-full" />
          </div>
        </main>
        <Footer />
        <CartDrawer />
      </>
    )
  }

  if (!product) {
    return (
      <>
        <Header />
        <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-5 pt-20 text-center">
          <h1 className="text-3xl font-bold">
            {error ?? "পণ্য পাওয়া যায়নি।"}
          </h1>
          <Button render={<Link href="/products" />}>সব পণ্য দেখুন</Button>
        </main>
        <Footer />
        <CartDrawer />
      </>
    )
  }

  return (
    <ProductDetail
      key={product.id}
      product={product}
      relatedProducts={products}
    />
  )
}

const freeDeliveryThreshold =
  process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD || "1500"

function DeliveryInfo() {
  const items = [
    [Clock3, "Inside Dhaka", "1-2 days"],
    [Truck, "Outside Dhaka", "3-4 days"],
    [Banknote, "Payment", "Cash on Delivery"],
    [
      PackageCheck,
      "Delivery Charge",
      `${process.env.DHAKA_DELIVERY_CHARGE}, Outside ${process.env.OUTSIDE_DHAKA_DELIVERY_CHARGE}; ${freeDeliveryThreshold}+ Free`,
    ],
  ] as const
  return (
    <Card className="rounded-2xl border-border/70 bg-card/70">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm tracking-[.18em]">
          Delivery & Payment Information
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        {items.map(([Icon, label, value]) => (
          <div key={label} className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-0.5 text-sm font-semibold">{value}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function ProductDetail({
  product,
  relatedProducts,
}: {
  product: Product
  relatedProducts: Product[]
}) {
  const [activeImage, setActiveImage] = useState(0)
  const [imageDirection, setImageDirection] = useState(1)
  const [thumbnailStart, setThumbnailStart] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const pointerStartX = useRef<number | null>(null)
  const add = useCartStore((state) => state.add)
  const openCart = useCartStore((state) => state.open)
  const salePrice = product.salePrice ?? product.price
  const savings = product.price - salePrice
  const related = relatedProducts
    .filter((item) => item.id !== product.id)
    .slice(0, 4)

  const addToCart = () => {
    add(product, quantity)
    toast.success(`${product.name} added to cart`, {
      action: { label: "View cart", onClick: openCart },
    })
  }
  const selectImage = (
    index: number,
    direction = index > activeImage ? 1 : -1
  ) => {
    if (index === activeImage) return
    setImageDirection(direction)
    setActiveImage(index)
    if (index < thumbnailStart) setThumbnailStart(index)
    else if (index >= thumbnailStart + 4) setThumbnailStart(index - 3)
  }
  const showPreviousImage = () => {
    selectImage(
      (activeImage - 1 + product.images.length) % product.images.length,
      -1
    )
  }
  const showNextImage = () => {
    selectImage((activeImage + 1) % product.images.length, 1)
  }
  const showPreviousThumbnails = () =>
    setThumbnailStart((start) => Math.max(0, start - 1))
  const showNextThumbnails = () =>
    setThumbnailStart((start) => Math.min(product.images.length - 4, start + 1))

  console.log("Product", product.ingredients)

  return (
    <>
      <Header />
      <main className="pt-20 pb-14 md:pt-24 md:pb-16">
        <section className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="min-w-0"
            >
              {/* bredcome */}
              <Breadcrumb className="mb-2">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<a href="/" />}>
                      Home
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<a href="/products" />}>
                      Products
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-4">
                <div className="items flex min-h-0 flex-col gap-2 py-2 sm:py-3">
                  {product.images.length > 4 && (
                    <button
                      type="button"
                      onClick={showPreviousThumbnails}
                      disabled={thumbnailStart === 0}
                      aria-label="Show previous product images"
                      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:invisible"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                  )}
                  {product.images
                    .slice(thumbnailStart, thumbnailStart + 4)
                    .map((image, visibleIndex) => {
                      const index = thumbnailStart + visibleIndex
                      return (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          onClick={() => selectImage(index)}
                          aria-label={`${product.name} Image ${index + 1}`}
                          aria-current={activeImage === index}
                          className={`aspect-11/12 w-full shrink-0 overflow-hidden rounded border bg-background p-0.5 transition sm:p-1 ${activeImage === index ? "border-primary" : "border-border hover:border-primary/50"}`}
                        >
                          <Image
                            width={100}
                            height={100}
                            src={image}
                            alt=""
                            aria-hidden="true"
                            className="size-full object-cover"
                          />
                        </button>
                      )
                    })}
                  {product.images.length > 4 && (
                    <button
                      type="button"
                      onClick={showNextThumbnails}
                      disabled={thumbnailStart >= product.images.length - 4}
                      aria-label="Show more product images"
                      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:invisible"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  )}
                </div>

                <div
                  className="group relative aspect-11/12 min-w-0 cursor-grab touch-pan-y overflow-hidden rounded-md border border-border bg-background active:cursor-grabbing"
                  role="region"
                  aria-roledescription="carousel"
                  aria-label={`${product.name} images`}
                  onPointerDown={(event) => {
                    if (event.pointerType === "mouse" && event.button !== 0) {
                      return
                    }
                    if (
                      event.target instanceof Element &&
                      event.target.closest("button")
                    ) {
                      return
                    }
                    pointerStartX.current = event.clientX
                    event.currentTarget.setPointerCapture(event.pointerId)
                  }}
                  onPointerUp={(event) => {
                    if (pointerStartX.current === null) return
                    const distance = event.clientX - pointerStartX.current
                    pointerStartX.current = null
                    if (Math.abs(distance) < 40 || product.images.length < 2) {
                      return
                    }
                    if (distance > 0) showPreviousImage()
                    else showNextImage()
                  }}
                  onPointerCancel={() => {
                    pointerStartX.current = null
                  }}
                >
                  {product.images[activeImage] ? (
                    <AnimatePresence initial={false} custom={imageDirection}>
                      <motion.img
                        key={activeImage}
                        custom={imageDirection}
                        src={product.images[activeImage]}
                        alt={product.name}
                        draggable={false}
                        variants={{
                          enter: (direction: number) => ({
                            x: direction > 0 ? "100%" : "-100%",
                          }),
                          center: { x: "0%" },
                          exit: (direction: number) => ({
                            x: direction > 0 ? "-100%" : "100%",
                          }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: 0.65,
                          ease: [0.22, 0.61, 0.36, 1],
                        }}
                        className="absolute inset-0 size-full overflow-hidden object-cover p-2 select-none sm:p-5"
                      />
                    </AnimatePresence>
                  ) : (
                    <div className="size-full" />
                  )}
                  <div className="pointer-events-none absolute inset-x-4 top-4 flex justify-end">
                    {product.stock > 0 ? (
                      <Badge className="rounded-full bg-primary text-primary-foreground">
                        In Stock
                      </Badge>
                    ) : (
                      <Badge className="text-destructive-foreground rounded-full bg-destructive">
                        Out of Stock
                      </Badge>
                    )}
                  </div>
                  {product.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={showPreviousImage}
                        aria-label="Previous product image"
                        className="absolute top-1/2 left-2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/90 text-primary shadow-sm transition hover:bg-background sm:left-3"
                      >
                        <ChevronLeft className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={showNextImage}
                        aria-label="Next product image"
                        className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/90 text-primary shadow-sm transition hover:bg-background sm:right-3"
                      >
                        <ChevronRight className="size-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="lg:sticky lg:top-28 lg:self-start"
            >
              <h1 className="mt- text-lg leading-tight font-bold md:text-3xl">
                {product.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold text-primary">
                  {formatPrice(salePrice)}
                </span>
                {product.salePrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary"
                    >
                      Save {formatPrice(savings)}
                    </Badge>
                  </>
                )}
              </div>
              {/* <p className="mt-5 line-clamp-3 leading-8 whitespace-pre-line text-muted-foreground">
                {product.description}
              </p> */}
              <div className="mt-7 flex items-center gap-3">
                <span className="text-sm font-semibold">Quantity</span>
                <div className="flex items-center rounded border border-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer rounded-full"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus />
                  </Button>
                  <span className="min-w-9 text-center font-semibold">
                    {quantity.toLocaleString("en-US")}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer rounded-full"
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button
                  size="lg"
                  className="cursor-pointer rounded"
                  onClick={addToCart}
                  disabled={product.stock < 1}
                >
                  Add to Cart <ShoppingCartPlus data-icon="inline-end" />
                </Button>
                <Button
                  render={<Link href="/checkout" />}
                  size="lg"
                  variant="outline"
                  className="cursor-pointer rounded"
                  onClick={() => add(product, quantity)}
                  disabled={product.stock < 1}
                >
                  Buy Now
                </Button>
              </div>
              <div className="mt-2 grid items-center justify-center">
                <Button
                  variant="ghost"
                  size="lg"
                  className="w-fit justify-center rounded"
                >
                  <Link
                    href="https://wa.me/8801580965762"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 text-base font-semibold text-primary"
                  >
                    <MessageCircle />
                    Order on WhatsApp
                  </Link>
                </Button>
              </div>
              <div className="mt-8">
                <DeliveryInfo />
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto mt-20 max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 border-t border-border/70 pt-12 lg:grid-cols-[.9fr_1.1fr]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-sm font-bold tracking-[.18em] text-primary">
                Key Features
              </p>
              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                What Makes This Product Special
              </h2>
              {product.keyFeatures.length > 0 ? (
                <div className="mt-7 gap-4">
                  {product.keyFeatures.map((feature) => (
                    <div
                      key={feature}
                      className="grid items-center gap-3 not-first:pt-4"
                    >
                      <p className="font-sans leading-8 whitespace-pre-line">
                        {feature}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-7 text-sm text-muted-foreground">
                  Product features have not been added yet.
                </p>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-sm font-bold tracking-[.18em] text-primary">
                Details
              </p>
              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                About the Product
              </h2>
              <p className="mt-6 leading-8 whitespace-pre-line">
                {product.description ||
                  "Product details have not been added yet."}
              </p>
            </motion.div>
          </div>
        </section>

        {product.ingredients && product.ingredients.length > 0 ? (
          <section className="mx-auto mt-12 max-w-7xl px-5 lg:px-8">
            <Card className="rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle className="text-xl">Ingredients</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 sm:grid-cols-2">
                {product.ingredients.map((ingredient, index) => (
                  <p key={index} className="leading-8 text-muted-foreground">
                    {ingredient}
                  </p>
                ))}
              </CardContent>
            </Card>
          </section>
        ) : null}
        {related.length > 0 && (
          <section className="mx-auto mt-20 max-w-7xl px-5 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-sm font-bold tracking-[.18em] text-primary">
                  More Like This
                </p>
                <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                  You Might Like
                </h2>
              </div>
              <Link
                href="/products"
                className="hidden text-sm font-semibold text-primary sm:block"
              >
                View All Products
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-background/95 px-5 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-bold text-primary">{formatPrice(salePrice)}</p>
        </div>
        <Button
          className="flex-1 rounded-full"
          onClick={addToCart}
          disabled={product.stock < 1}
        >
          Add to Cart <ShoppingCartPlus data-icon="inline-end" />
        </Button>
      </div>
      <Footer />
      <CartDrawer />
    </>
  )
}
