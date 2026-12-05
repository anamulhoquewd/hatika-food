"use client"

import api from "@/axios/intercepter"
import { CartDrawer, Footer, Header } from "@/components/site-shell"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatPrice } from "@/lib/data"
import { useCartStore } from "@/stores/useCartStore"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Check, Loader2, ShieldCheck, Truck } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState, useSyncExternalStore } from "react"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"

const districts = [
  "ঢাকা",
  "ফরিদপুর",
  "গাজীপুর",
  "গোপালগঞ্জ",
  "কিশোরগঞ্জ",
  "মাদারীপুর",
  "মানিকগঞ্জ",
  "মুন্সিগঞ্জ",
  "নারায়ণগঞ্জ",
  "নরসিংদী",
  "রাজবাড়ী",
  "শরীয়তপুর",
  "টাঙ্গাইল",
  "বাগেরহাট",
  "চুয়াডাঙ্গা",
  "যশোর",
  "ঝিনাইদহ",
  "খুলনা",
  "কুষ্টিয়া",
  "মাগুরা",
  "মেহেরপুর",
  "নড়াইল",
  "সাতক্ষীরা",
  "বান্দরবান",
  "ব্রাহ্মণবাড়িয়া",
  "চাঁদপুর",
  "চট্টগ্রাম",
  "কুমিল্লা",
  "কক্সবাজার",
  "ফেনী",
  "খাগড়াছড়ি",
  "লক্ষ্মীপুর",
  "নোয়াখালী",
  "রাঙ্গামাটি",
  "বগুড়া",
  "জয়পুরহাট",
  "নওগাঁ",
  "নাটোর",
  "চাঁপাইনবাবগঞ্জ",
  "পাবনা",
  "রাজশাহী",
  "সিরাজগঞ্জ",
  "দিনাজপুর",
  "গাইবান্ধা",
  "কুড়িগ্রাম",
  "লালমনিরহাট",
  "নীলফামারী",
  "পঞ্চগড়",
  "রংপুর",
  "ঠাকুরগাঁও",
  "জামালপুর",
  "ময়মনসিংহ",
  "নেত্রকোণা",
  "শেরপুর",
  "বরগুনা",
  "বরিশাল",
  "ভোলা",
  "ঝালকাঠি",
  "পটুয়াখালী",
  "পিরোজপুর",
  "হবিগঞ্জ",
  "মৌলভীবাজার",
  "সুনামগঞ্জ",
  "সিলেট",
]

const schema = z.object({
  name: z.string().trim().min(2, "কমপক্ষে 2 অক্ষরের নাম লিখুন").max(100),
  phone: z
    .string()
    .regex(/^01[3-9]\d{8}$/, "সঠিক 11 সংখ্যার মোবাইল নাম্বার দিন"),
  email: z.string().email("সঠিক ইমেইল দিন").optional().or(z.literal("")),
  address: z.string().trim().min(8, "সম্পূর্ণ ঠিকানা লিখুন").max(500),
  district: z.string().trim().min(1, "জেলা নির্বাচন করুন").max(100),
  note: z.string().trim().max(500).optional(),
  payment: z.literal("cod"),
})

type FormValues = z.infer<typeof schema>

interface OrderResponse {
  success: boolean
  message?: string
  data?: { _id: string; trackingId?: string }
}

const subscribeToHydration = () => () => {}
const getHydratedSnapshot = () => true
const getServerHydratedSnapshot = () => false
const freeDeliveryThreshold =
  process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD || "1500"

function OrderSummary({
  items,
  district,
  form,
  loading,
}: {
  items: ReturnType<typeof useCartStore.getState>["items"]
  district: string
  form: any
  loading: boolean
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.salePrice ?? item.price) * item.quantity,
    0
  )
  const delivery =
    subtotal >= parseInt(freeDeliveryThreshold)
      ? 0
      : district === "ঢাকা"
        ? 60
        : 120

  return (
    <Card className="w-full min-w-0 rounded border-border/70 bg-card/80 shadow-sm lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle className="text flex items-center justify-between">
          Your Order{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {items.reduce((s, i) => s + i.quantity, 0).toLocaleString("en-US")}
            Items
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              {item.images[0] ? (
                <Image
                  src={item.images[0]}
                  alt={item.name}
                  className="size-16 rounded object-cover"
                  width={100}
                  height={100}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="size-16 rounded bg-secondary"
                />
              )}
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.id}`}>
                  {" "}
                  <p className="truncate text-sm font-semibold text-primary">
                    {item.name}
                  </p>
                </Link>
                <p className="text-xs text-muted-foreground">
                  Quantity: {item.quantity.toLocaleString("en-US")}
                </p>
              </div>
              <span className="text-sm font-semibold">
                {formatPrice((item.salePrice ?? item.price) * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery Charge</span>
            <span>{formatPrice(delivery)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">
              {formatPrice(subtotal + delivery)}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <Button
          type="submit"
          size="lg"
          disabled={loading || !subtotal}
          className="h-14 w-full cursor-pointer rounded text-base"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Processing Order...
            </>
          ) : (
            <>
              Confirm Order <Check data-icon="inline-end" />
            </>
          )}
        </Button>
        {form.formState.errors.root?.server && (
          <p role="alert" className="text-sm text-destructive">
            {form.formState.errors.root.server.message}
          </p>
        )}
        <p className="text-center text-xs text-muted-foreground">
          Confirming your order will prompt our representative to call you
        </p>
      </CardFooter>
    </Card>
  )
}

function SuccessScreen({ orderId }: { orderId: string }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-24">
      <Card className="w-full max-w-lg border-border/70 bg-card/80 text-center shadow-xl">
        <CardContent className="flex flex-col items-center gap-5 p-8 sm:p-12">
          <div className="flex size-20 items-center justify-center rounded-full bg-[#6f8d54] text-white">
            <Check className="size-10" strokeWidth={3} />
          </div>
          <p className="text-sm font-bold tracking-[0.2em] text-primary">
            Order Successful
          </p>
          <h1 className="text-3xl font-bold">
            Thank you, we have received your order
          </h1>
          <p className="text-muted-foreground">Your Tracking ID</p>
          <p className="rounded-full bg-secondary px-5 py-2 text-sm font-bold text-primary">
            {orderId}
          </p>
          <p className="max-w-sm leading-7 text-muted-foreground">
            We will call you shortly to confirm your order.
          </p>
          <Button
            render={<Link href="/products" />}
            className="mt-2 rounded-full px-7"
          >
            Continue Shopping
          </Button>
          <Button
            variant="outline"
            render={
              <Link
                href={`/track-order?trackingId=${encodeURIComponent(orderId)}`}
              />
            }
            className="rounded-full px-7"
          >
            Track Order
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items)
  const clear = useCartStore((state) => state.clear)
  const [submitted, setSubmitted] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydratedSnapshot
  )
  const [loading, setLoading] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
      district: "",
      note: "",
      payment: "cod",
    },
  })
  const district = useWatch({ control: form.control, name: "district" })
  // const subtotal = useMemo(
  //   () =>
  //     items.reduce(
  //       (sum, item) => sum + (item.salePrice ?? item.price) * item.quantity,
  //       0
  //     ),
  //   [items]
  // )
  async function onSubmit(values: FormValues) {
    setLoading(true)
    form.clearErrors("root.server")

    try {
      const response = await api.post<OrderResponse>("/orders", {
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        address: values.address,
        district: values.district,
        note: values.note || undefined,
        paymentMethod: values.payment,
        items: items.map((item) => ({
          productId: item.id,
          expectedPrice: item.salePrice ?? item.price,
          quantity: item.quantity,
        })),
      })
      const createdOrderId =
        response.data?.data?.trackingId ?? response.data?.data?._id
      if (!response.data?.success || typeof createdOrderId !== "string") {
        throw new Error(response.data?.message ?? "Order creation failed.")
      }

      setOrderId(createdOrderId)
      clear()
      setSubmitted(true)
    } catch (error) {
      const responseData =
        typeof error === "object" && error !== null && "response" in error
          ? error.response
          : null
      const body =
        typeof responseData === "object" &&
        responseData !== null &&
        "data" in responseData
          ? responseData.data
          : null
      const message =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "object" &&
        body.error !== null &&
        "message" in body.error &&
        typeof body.error.message === "string"
          ? body.error.message
          : typeof body === "object" &&
              body !== null &&
              "message" in body &&
              typeof body.message === "string"
            ? body.message
            : error instanceof Error
              ? error.message
              : "Order creation failed. Please try again."

      form.setError("root.server", { message })
    } finally {
      setLoading(false)
    }
  }
  if (!hydrated)
    return (
      <>
        <Header />
        <main className="min-h-[70vh]" />
        <Footer />
        <CartDrawer />
      </>
    )
  if (submitted && orderId)
    return (
      <>
        <Header />
        <SuccessScreen orderId={orderId} />
        <Footer />
        <CartDrawer />
      </>
    )
  if (items.length === 0)
    return (
      <>
        <Header />
        <main className="flex min-h-[70vh] items-center justify-center px-5 py-24">
          <div className="text-center">
            <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-secondary">
              <Truck className="size-9 text-primary" />
            </div>
            <h1 className="text-3xl font-bold">Your Cart is Empty</h1>
            <p className="mt-3 text-muted-foreground">
              Add some products to your cart to place an order.
            </p>
            <Button
              render={<Link href="/products" />}
              className="mt-7 rounded-full"
            >
              View Products <ArrowLeft data-icon="inline-start" />
            </Button>
          </div>
        </main>
        <Footer />
        <CartDrawer />
      </>
    )

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 pt-24 pb-14 lg:px-8">
        <div className="mb-9">
          <Link
            href="/products"
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Continue Shopping
          </Link>
          <h1 className="text-4xl font-bold tracking-tight">Checkout</h1>
          <p className="mt-2 text-muted-foreground">
            Provide your information, and we'll take care of the rest.
          </p>
        </div>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-8 lg:grid-cols-[1fr_400px]"
        >
          <div className="order-2 flex flex-col gap-6 lg:order-1">
            <Card className="rounded border-border/70 bg-card/80">
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    className="rounded p-4"
                    {...form.register("name")}
                    placeholder="Your full name"
                    aria-invalid={!!form.formState.errors.name}
                  />
                  {form.formState.errors.name && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Mobile Number</Label>
                  <Input
                    id="phone"
                    className="rounded p-4"
                    inputMode="tel"
                    {...form.register("phone")}
                    placeholder="019XXXXXXXX"
                    aria-invalid={!!form.formState.errors.phone}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="email">
                    Email{" "}
                    <span className="font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id="email"
                    className="rounded p-4"
                    type="email"
                    {...form.register("email")}
                    placeholder="Your email"
                    aria-invalid={!!form.formState.errors.email}
                  />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="address">Full Address</Label>
                  <textarea
                    id="address"

                    rows={4}
                    {...form.register("address")}
                    placeholder="House, Road, Area, City, Postal Code"
                    aria-invalid={!!form.formState.errors.address}
                    className="w-full rounded border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                  />
                  {form.formState.errors.address && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.address.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>District</Label>
                  <Select
                    value={district}
                    onValueChange={(value) =>
                      form.setValue("district", value ?? "", {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger
                      className="rounded"
                      aria-invalid={!!form.formState.errors.district}
                    >
                      <SelectValue placeholder="Select District" />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.district && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.district.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    * Free delivery on orders of ৳১৫০০ or more; Dhaka: ৳৬০,
                    Outside Dhaka: ৳১২০
                  </p>
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="note">
                    Order Note{" "}
                    <span className="font-normal text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <textarea
                    id="note"
                    rows={3}
                    {...form.register("note")}
                    placeholder="Special instructions if any"
                    className="w-full rounded border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </div>
              </CardContent>
            </Card>
            <Card className="rounded border-border/70 bg-card/80">
              <CardHeader>
                <CardTitle>Payment methods</CardTitle>
              </CardHeader>
              <CardContent>
                <Label
                  htmlFor="cod"
                  className="flex cursor-pointer items-start gap-3 border border-primary bg-primary/5 p-4"
                >
                  <input
                    id="cod"
                    type="radio"
                    value="cod"
                    {...form.register("payment")}
                    className="mt-1 rounded accent-primary"
                  />
                  <span>
                    <span className="font-semibold">Cash on Delivery</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      You can pay with cash or mobile banking (bKash, Nagad,
                      Rocket) upon delivery.
                    </span>
                  </span>
                </Label>
              </CardContent>
            </Card>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Secure Order · Confirmation Call
            </p>
          </div>
          <div className="order-1 flex min-w-0 flex-col gap-5 lg:sticky lg:top-24 lg:order-2">
            <OrderSummary
              items={items}
              district={district}
              form={form}
              loading={loading}
            />
          </div>
        </form>
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
