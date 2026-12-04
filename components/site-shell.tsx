"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatPrice } from "@/lib/data"
import { useCartStore } from "@/stores/useCartStore"
import {
  ArrowRight,
  CircleFadingPlay,
  Contact,
  Home,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

const nav = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Track Order", "/track-order"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
]

export function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const items = useCartStore((s) => s.items)
  const open = useCartStore((s) => s.open)
  const cartCount = items.reduce((total, item) => total + item.quantity, 0)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all ${scrolled || solid ? "border-b border-border/90 bg-background/90 shadow-sm backdrop-blur-xl" : "bg-transparent"}`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link
            href="/"
            className="font-display text-3xl font-bold text-primary italic"
          >
            Tiltil
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-semibold text-foreground/75 transition-colors hover:text-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="tel:+8801932918558"
              className="hidden items-center gap-2 text-sm font-semibold text-foreground/75 lg:flex"
            >
              <Phone className="size-4" />
              01932-918558
            </a>
            <a
              href="https://wa.me/8801932918558"
              aria-label="WhatsApp"
              className="text-cream hidden size-9 items-center justify-center rounded-full bg-[#6f8d54] transition-transform hover:scale-105 sm:flex"
            >
              <MessageCircle className="size-4" />
            </a>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={open}
              aria-label="Open Cart"
            >
              <ShoppingCart />
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {items
                    .reduce((a, i) => a + i.quantity, 0)
                    .toLocaleString("en-US")}
                </span>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMenu(true)}
              aria-label="Open menu"
            >
              <Menu />
            </Button>
          </div>
        </div>

        <Sheet open={menu} onOpenChange={setMenu}>
          <SheetContent
            side="bottom"
            className="max-h-[80vh] overflow-y-auto rounded-t-2xl bg-background p-5"
          >
            <SheetHeader className="p-0">
              <SheetTitle className="text-left font-display text-2xl text-primary italic">
                Tiltil
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-8 flex flex-col gap-5">
              {nav.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenu(false)}
                  className="text-lg font-semibold"
                >
                  {label}
                </Link>
              ))}
              <Separator />
              <a href="tel:+8801932918558" className="flex items-center gap-3">
                <Phone className="size-5 text-primary" />
                01932-918558
              </a>
              <a
                href="https://wa.me/8801932918558"
                className="flex items-center gap-3"
              >
                <MessageCircle className="size-5 text-[#6f8d54]" />
                WhatsApp
              </a>
            </nav>
          </SheetContent>
        </Sheet>
      </header>

      <nav
        data-mobile-bottom-nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border/80 bg-background/95 px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(61_43_31/0.08)] backdrop-blur-xl md:hidden"
      >
        {[
          { href: "/", label: "Home", Icon: Home },
          { href: "/products", label: "Shop", Icon: Store },
        ].map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={open}
          className="relative flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ShoppingCart className="size-5" />
          {cartCount > 0 && (
            <span className="absolute top-0 left-1/2 flex size-4 -translate-x-1/2 -translate-y-1/4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
              {cartCount.toLocaleString("en-US")}
            </span>
          )}
          Cart
        </button>
        <Link
          href="/contact"
          className="flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <Contact className="size-5" />
          Contact
        </Link>
      </nav>
    </>
  )
}

export function CartDrawer() {
  const { items, isOpen, close, setQuantity, remove } = useCartStore()
  const subtotal = items.reduce(
    (a, i) => a + (i.salePrice ?? i.price) * i.quantity,
    0
  )
  const progress = Math.min(100, (subtotal / 1500) * 100)
  return (
    <Sheet open={isOpen} onOpenChange={(v) => !v && close()}>
      <SheetContent className="flex w-full flex-col gap-0 bg-background p-4 sm:max-w-xl!">
        <SheetHeader className="border-b border-border p-0 pb-5">
          <SheetTitle className="flex items-center gap-2 text-lg font-semibold">
            Shopping Cart{" "}
            <Badge variant="secondary">
              {items.length.toLocaleString("en-US")} items
            </Badge>
          </SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <div className="flex size-20 items-center justify-center rounded-full bg-secondary text-primary">
              <Leaf className="size-9" />
            </div>
            <h3 className="text-xl font-semibold">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground">
              Start adding some healthy items to your cart.
            </p>
            <Button render={<Link href="/products" onClick={close} />}>
              View Products <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-5">
              <div className="flex flex-col gap-5">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    {item.images[0] ? (
                      <Image
                        width={100}
                        height={100}
                        src={item.images[0]}
                        alt={item.name}
                        className="size-14 rounded bg-secondary object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="size-14 rounded bg-secondary"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="truncate font-semibold">{item.name}</p>
                          <div className="mt-1 flex items-center gap-20">
                            <p className="text-sm text-muted-foreground">
                              {formatPrice(item.salePrice ?? item.price)}
                            </p>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => remove(item.id)}
                              aria-label={`${item.name} Remove from cart`}
                              className="cursor-pointer"
                            >
                              <Trash2 className="size-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center rounded border">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 cursor-pointer"
                              onClick={() =>
                                setQuantity(item.id, item.quantity - 1)
                              }
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="size-3" />
                            </Button>
                            <span className="w-5 text-center text-sm">
                              {item.quantity.toLocaleString("en-US")}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 cursor-pointer"
                              onClick={() =>
                                setQuantity(item.id, item.quantity + 1)
                              }
                              disabled={item.quantity >= item.stock}
                            >
                              <Plus className="size-3" />
                            </Button>
                          </div>
                          {item.quantity >= item.stock && (
                            <p
                              className="text-[10px] text-destructive"
                              aria-label={`${item.name} total price`}
                            >
                              Maximum stock reached
                            </p>
                          )}
                        </div>

                        <span className="shrink-0 text-right text-sm font-semibold whitespace-nowrap">
                          {formatPrice(
                            (item.salePrice ?? item.price) * item.quantity
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border pt-5">
              {Math.max(0, 1500 - subtotal) === 0 ? (
                <p className="mb-2 text-sm text-muted-foreground">
                  You get free delivery! 🎉
                </p>
              ) : (
                <>
                  {" "}
                  <p className="mb-2 text-xs text-muted-foreground">
                    Add {formatPrice(Math.max(0, 1500 - subtotal))} more to get
                    free delivery!
                  </p>
                  <Progress value={progress} />
                </>
              )}

              <div className="mt-5 flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <Button
                render={<Link href="/checkout" />}
                className="mt-5 w-full rounded text-sm font-semibold"
                size="lg"
                onClick={close}
              >
                Check Out <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export function Footer() {
  return (
    <footer id="contact" className="bg-[#F4EDDF] text-primary">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="font-display text-3xl font-bold text-primary italic">
            Tiltil
          </div>
          <div className="mt-1 h-1 w-8 rounded-full bg-[#7A8450]" />
          <p className="mt-5 max-w-xs text-sm leading-7 text-primary/90">
            From nature to your table—pure, nutritious, and lovingly selected
            food.
          </p>
          <p className="mt-4 text-sm font-semibold tracking-widest text-primary">
            YOU DESERVE HEALTHY FOODS
          </p>
        </div>
        <div>
          <h3 className="mb-5 font-semibold">Quick links</h3>
          <div className="flex flex-col gap-3 text-sm text-primary/90">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="transition-colors hover:text-primary"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-5 font-semibold">Contact</h3>
          <div className="flex flex-col gap-3 text-sm text-primary/90">
            <a href="tel:+8801932918558" className="flex items-center gap-2">
              <Phone className="size-4" />
              01932-918558
            </a>
            <a
              href="mailto:anamulhoquewd@gmail.com"
              className="flex items-center gap-2"
            >
              <Mail className="size-4" />
              anamulhoquewd@gmail.com
            </a>
            <span className="flex items-center gap-2">
              <MapPin className="size-4" />
              South Banasree, Dhaka, Bangladesh
            </span>
          </div>
          <div className="mt-5 flex gap-2">
            <Link
              aria-label="facebook"
              href="https://facebook.com/tiltilfood"
              target="_blank"
              rel="noreferrer"
              className="flex size-9 items-center justify-center rounded-full border border-primary/90"
            >
              <svg
                viewBox="0 0 960 960"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
              >
                <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                <g
                  id="SVGRepo_tracerCarrier"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></g>
                <g id="SVGRepo_iconCarrier">
                  {" "}
                  <path
                    d="M549.621 876.405C542.929 875.206 524.752 883.396 524.053 874.107C526.25 776.23 528.148 678.352 530.845 580.474C533.441 569.288 603.354 573.383 618.135 570.187C640.208 566.792 638.11 537.428 643.204 520.649C643.704 495.68 664.478 447.141 625.227 444.844C609.746 440.749 545.426 450.137 543.229 435.955C525.551 388.315 576.887 382.322 611.244 378.427C646.101 374.931 635.813 297.628 641.207 270.961C645.102 228.614 564.203 239.001 536.637 236.305C485.102 237.104 429.571 257.578 407.798 307.815C388.922 344.37 385.926 385.119 381.931 425.268C378.934 433.858 347.074 429.463 337.386 431.76C290.445 431.661 311.019 520.749 307.224 551.81C309.022 585.468 355.164 574.582 378.135 575.281C390.32 581.373 381.531 635.705 384.128 651.286C384.627 651.286 385.027 651.286 385.526 651.286C382.929 721.398 379.434 791.511 375.239 861.623C374.24 868.115 377.836 882.297 366.75 877.903C324.203 874.707 415.489 866.117 374.24 849.738V878.102L525.351 879.101V864.719C487.898 870.412 615.439 871.311 577.586 874.707C568.098 877.204 558.81 875.606 549.621 876.405Z"
                    fill="white"
                  ></path>{" "}
                  <path
                    d="M869.219 530.637C866.822 447.241 862.927 363.845 857.134 280.35C832.665 87.4909 697.134 68.6145 531.741 84.6944C471.516 87.5908 410.492 81.2987 349.768 86.7918C296.934 89.4884 240.705 91.9853 194.263 120.45C143.926 149.913 117.658 204.145 107.471 259.776C98.2826 306.417 90.4924 352.959 89.993 400.699C85.998 462.922 88.1952 525.244 93.5885 587.466C97.983 641.698 103.177 696.33 123.351 747.366C144.824 799.301 187.471 831.361 236.909 850.937C278.158 867.316 324.1 874.907 366.647 878.103C377.733 882.497 374.238 868.415 375.137 861.823C379.331 791.711 382.927 721.698 385.424 651.486C384.924 651.486 384.525 651.486 384.025 651.486C381.429 635.806 390.218 581.573 378.033 575.481C354.962 574.782 308.919 585.668 307.122 552.01C310.917 520.949 290.243 431.86 337.284 431.96C346.972 429.763 378.832 434.158 381.828 425.468C385.823 385.319 388.919 344.57 407.696 308.015C429.469 257.778 484.999 237.304 536.535 236.505C564.1 239.101 644.999 228.814 641.104 271.161C635.811 297.828 645.998 375.131 611.141 378.627C576.784 382.522 525.449 388.515 543.127 436.155C545.324 450.337 609.643 440.949 625.124 445.044C664.375 447.341 643.601 495.98 643.102 520.849C638.008 537.628 640.205 566.992 618.033 570.387C603.251 573.683 533.339 569.588 530.742 580.674C528.045 678.552 526.048 776.43 523.95 874.307C524.65 883.596 542.827 875.306 549.519 876.604C558.807 875.805 567.995 877.403 577.484 875.006C615.336 871.611 654.787 870.712 692.24 865.019C748.27 856.43 799.706 836.954 833.663 781.623C878.407 706.817 872.914 614.532 869.219 530.637Z"
                    fill="#3d2b1f"
                  ></path>{" "}
                </g>
              </svg>
            </Link>
            <Link
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              href="https://instagram.com/tiltilfood"
              className="flex size-9 items-center justify-center rounded-full border border-primary/90"
            >
              <CircleFadingPlay className="size-4" />
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-primary/90">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-xs text-primary sm:flex-row lg:px-8">
          <span>© 2024 Tiltil. All rights reserved.</span>
          <span>Secure payment · Cash on delivery</span>
        </div>
      </div>
    </footer>
  )
}

// export function Storefront() {
//   const add = useCartStore((s) => s.add)
//   const products = useProductStore((s) => s.products)
//   const loading = useProductStore((s) => s.loading)
//   const error = useProductStore((s) => s.error)
//   const fetchProducts = useProductStore((s) => s.fetchProducts)

//   useEffect(() => {
//     void fetchProducts()
//   }, [fetchProducts])

//   return (
//     <>
//       <Header />
//       <main>
//         <section className="relative overflow-hidden pt-28">
//           <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_20%,rgba(201,138,43,0.18),transparent_38%),linear-gradient(180deg,var(--cream),var(--background))]" />
//           <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-12 pb-20 md:grid-cols-[1.05fr_.95fr] md:pb-28 lg:px-8">
//             <div>
//               <Badge
//                 variant="secondary"
//                 className="mb-5 rounded-full px-4 py-2"
//               >
//                 Nature's bounty delivered to your doorstep
//               </Badge>
//               <h1 className="max-w-xl text-5xl leading-[1.12] font-semibold tracking-tight md:text-7xl">
//                 The taste of well-being,
//                 <br />
//                 <span className="text-primary">everyday.</span>
//               </h1>
//               <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
//                 Pure honey, almonds, ghee and seeds—carefully selected
//                 nutritious foods for your family.
//               </p>
//               <div className="mt-8 flex flex-wrap gap-3">
//                 <Button
//                   render={<Link href="/products" />}
//                   size="lg"
//                   className="rounded-full px-7"
//                 >
//                   View Products <ArrowRight data-icon="inline-end" />
//                 </Button>
//                 <Button
//                   render={<Link href="/about" />}
//                   variant="outline"
//                   size="lg"
//                   className="rounded-full"
//                 >
//                   Learn More <ArrowRight data-icon="inline-end" />
//                 </Button>
//               </div>
//             </div>
//             <div className="relative mx-auto w-full max-w-md">
//               <div className="aspect-square rounded-4xl bg-[#e9d7b6] p-5 shadow-[0_24px_80px_rgba(61,43,31,0.14)]">
//                 {products[0]?.images[0] && (
//                   <Image
//                     src={products[0].images[0]}
//                     alt={products[0].name}
//                     className="size-full rounded-3xl object-cover"
//                     width={300}
//                     height={300}
//                   />
//                 )}
//               </div>
//               <div className="absolute -bottom-4 -left-3 rounded-2xl bg-card px-4 py-3 shadow-lg">
//                 <p className="text-xs text-muted-foreground">Our commitment</p>
//                 <p className="font-semibold">Purity · Care · Taste</p>
//               </div>
//             </div>
//           </div>
//         </section>
//         <section id="products" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
//           <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
//             <div>
//               <p className="mb-2 text-sm font-bold tracking-[0.2em] text-primary uppercase">
//                 Our Favorites
//               </p>
//               <h2 className="text-4xl font-semibold">Favorite Products</h2>
//             </div>
//             <Link
//               href="/products"
//               className="text-sm font-semibold text-primary"
//             >
//               View All Products <ArrowRight className="ml-1 inline size-4" />
//             </Link>
//           </div>
//           <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
//             {loading && products.length === 0 && (
//               <p className="col-span-full text-sm text-muted-foreground">
//                 Loading products...
//               </p>
//             )}
//             {error && (
//               <p
//                 role="alert"
//                 className="col-span-full text-sm text-destructive"
//               >
//                 {error}
//               </p>
//             )}
//             {!loading && !error && products.length === 0 && (
//               <p className="col-span-full text-sm text-muted-foreground">
//                 No products available at the moment.
//               </p>
//             )}
//             {products.map((product, index) => (
//               <motion.article
//                 key={product.id}
//                 initial={{ opacity: 0, y: 18 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 viewport={{ once: true, margin: "-50px" }}
//                 transition={{ delay: index * 0.04 }}
//                 className="group rounded-2xl border border-border/90 bg-card p-3 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
//               >
//                 <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
//                   {product.images[0] && (
//                     <Image
//                       src={product.images[0]}
//                       alt={product.name}
//                       width={300}
//                       height={300}
//                       className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
//                     />
//                   )}
//                   {product.salePrice && (
//                     <Badge className="absolute top-3 left-3">Sale</Badge>
//                   )}
//                 </div>
//                 <div className="p-3">
//                   <Link
//                     href={`/products/${product.slug}`}
//                     className="mt-1 block font-semibold"
//                   >
//                     {product.name}
//                   </Link>
//                   <div className="mt-3 flex items-center justify-between">
//                     <div className="flex items-center gap-2">
//                       <span className="font-bold text-primary">
//                         {formatPrice(product.salePrice ?? product.price)}
//                       </span>
//                       {product.salePrice && (
//                         <span className="text-xs text-muted-foreground line-through">
//                           {formatPrice(product.price)}
//                         </span>
//                       )}
//                     </div>
//                     <Button
//                       size="sm"
//                       variant="secondary"
//                       onClick={() => {
//                         add(product)
//                         toast.success("পণ্যটি ব্যাগে যোগ হয়েছে")
//                       }}
//                     >
//                       Add to Cart
//                     </Button>
//                   </div>
//                 </div>
//               </motion.article>
//             ))}
//           </div>
//         </section>
//         <section className="bg-secondary/60">
//           <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-2 md:items-center lg:px-8">
//             <div className="rounded-4xl bg-[#d9c6a5] p-5">
//               {(products[1]?.images[0] ?? products[0]?.images[0]) && (
//                 <Image
//                   width={400}
//                   height={300}
//                   src={products[1]?.images[0] ?? products[0]?.images[0]}
//                   alt={products[1]?.name ?? products[0]?.name ?? "Tiltil"}
//                   className="aspect-4/3 w-full rounded-3xl object-cover"
//                 />
//               )}
//             </div>
//             <div>
//               <p className="mb-2 text-sm font-bold tracking-[0.2em] text-primary uppercase">
//                 About Us
//               </p>
//               <h2 className="text-4xl leading-tight font-semibold">
//                 Food is More Than Just Food,
//                 <br />
//                 It's Care and Love.
//               </h2>
//               <p className="mt-5 leading-8 text-muted-foreground">
//                 Tiltil started with a simple belief—good food doesn't have to
//                 travel far, it just needs to reach the right hands. We are
//                 committed to bringing you the finest, handpicked ingredients
//                 that nourish your body and delight your taste buds.
//               </p>
//               <Button variant="link" className="mt-4 px-0 text-primary">
//                 Learn More <ArrowRight data-icon="inline-end" />
//               </Button>
//             </div>
//           </div>
//         </section>
//       </main>
//       <Footer />
//       <CartDrawer />
//     </>
//   )
// }
