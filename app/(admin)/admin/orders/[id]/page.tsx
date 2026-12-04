"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusBadge } from "@/components/admin/status-badge"
import Image from "next/image"
import {
  formatOrderDate,
  getWhatsAppUrl,
  orderStatuses,
  statusLabels,
  type AdminOrder,
  type OrderStatus,
} from "@/lib/orders"
import { formatPrice } from "@/lib/data"
import {
  getOrderErrorMessage,
  useAdminOrdersStore,
} from "@/stores/useAdminOrdersStore"
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  PackageCheck,
  Printer,
  ShieldAlert,
  Truck,
  UserRound,
  X,
} from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const deliverySteps: Array<{
  status: Exclude<OrderStatus, "cancelled">
  label: string
  icon: typeof Clock3
}> = [
  { status: "pending", label: "পেন্ডিং", icon: Clock3 },
  { status: "confirmed", label: "কনফার্মড", icon: CheckCircle2 },
  { status: "shipped", label: "শিপড", icon: Truck },
  { status: "delivered", label: "ডেলিভারড", icon: PackageCheck },
]

function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 text-rose-800 dark:text-rose-300">
        <span className="flex size-10 items-center justify-center rounded-full bg-rose-500/10">
          <X className="size-5" />
        </span>
        <div>
          <p className="font-semibold">অর্ডারটি বাতিল করা হয়েছে</p>
          <p className="mt-0.5 text-sm opacity-80">
            এই অর্ডারের ডেলিভারি প্রক্রিয়া বন্ধ রয়েছে।
          </p>
        </div>
      </div>
    )
  }

  const activeIndex = deliverySteps.findIndex((step) => step.status === status)

  return (
    <ol className="grid grid-cols-4">
      {deliverySteps.map(({ status: stepStatus, label, icon: Icon }, index) => {
        const complete = index <= activeIndex
        const current = index === activeIndex
        return (
          <li
            key={stepStatus}
            className="relative flex min-w-0 flex-col items-center text-center"
          >
            {index < deliverySteps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-5 left-1/2 h-0.5 w-full ${
                  index < activeIndex ? "bg-primary" : "bg-border"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex size-10 items-center justify-center rounded-full ring-4 ring-card transition ${
                current
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : complete
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {index < activeIndex ? (
                <Check className="size-4" />
              ) : (
                <Icon className="size-4" />
              )}
            </span>
            <span
              className={`mt-2 text-xs ${
                current ? "font-bold text-foreground" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function OrderPrintSlip({ order }: { order: AdminOrder }) {
  return (
    <section
      id="order-print-slip"
      aria-label="প্রিন্ট অর্ডার স্লিপ"
      className="hidden print:block"
    >
      <header className="flex items-start justify-between border-b border-black/20 pb-5">
        <div>
          <p className="font-display text-3xl font-bold text-[#3d2b1f] italic">
            Tiltil
          </p>
          <p className="mt-1 text-sm text-gray-600">অর্ডার স্লিপ</p>
        </div>
        <div className="text-right">
          <p className="font-bold">{order.orderNumber}</p>
          <p className="mt-1 text-sm text-gray-600">
            {formatOrderDate(order.createdAt)}
          </p>
          <p className="mt-1 text-xs text-gray-600">
            ট্র্যাকিং ID: {order.trackingId || "পুরোনো অর্ডারে নেই"}
          </p>
        </div>
      </header>
      <div className="grid grid-cols-2 gap-8 border-b border-black/20 py-5 text-sm">
        <div>
          <p className="mb-1 font-bold">গ্রাহক</p>
          <p>{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          {order.customer.email && <p>{order.customer.email}</p>}
        </div>
        <div>
          <p className="mb-1 font-bold">ডেলিভারি ঠিকানা</p>
          <p>{order.address}</p>
          <p>{order.district}</p>
        </div>
      </div>
      <table className="mt-5 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-black/20 text-left">
            <th className="py-2">পণ্য</th>
            <th className="py-2 text-right">পরিমাণ</th>
            <th className="py-2 text-right">একক মূল্য</th>
            <th className="py-2 text-right">মোট</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId} className="border-b border-black/10">
              <td className="py-2">{item.name}</td>
              <td className="py-2 text-right">
                {item.quantity.toLocaleString("en-US")}
              </td>
              <td className="py-2 text-right">{formatPrice(item.unitPrice)}</td>
              <td className="py-2 text-right">
                {formatPrice(item.unitPrice * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-5 ml-auto w-64 space-y-2 text-sm">
        <p className="flex justify-between">
          <span>সাবটোটাল</span>
          <span>{formatPrice(order.subtotal)}</span>
        </p>
        <p className="flex justify-between">
          <span>ডেলিভারি চার্জ</span>
          <span>{formatPrice(order.deliveryFee)}</span>
        </p>
        <p className="flex justify-between border-t border-black/20 pt-2 text-base font-bold">
          <span>সর্বমোট</span>
          <span>{formatPrice(order.total)}</span>
        </p>
      </div>
      <p className="mt-8 border-t border-black/20 pt-4 text-center text-xs text-gray-600">
        Tiltil-এ অর্ডার করার জন্য ধন্যবাদ।
      </p>
    </section>
  )
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const order = useAdminOrdersStore((state) =>
    state.orders.find((item) => item.id === id)
  )
  const updateStatus = useAdminOrdersStore((state) => state.updateStatus)
  const deleteOrder = useAdminOrdersStore((state) => state.deleteOrder)
  const fetchOrderById = useAdminOrdersStore((state) => state.fetchOrderById)
  const [loadError, setLoadError] = useState<{
    id: string
    message: string
  } | null>(null)
  const [statusChoice, setStatusChoice] = useState<{
    id: string
    status: OrderStatus
  } | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const selectedStatus =
    statusChoice?.id === id ? statusChoice.status : (order?.status ?? "pending")

  useEffect(() => {
    if (order) return
    let active = true
    void fetchOrderById(id).catch((error: unknown) => {
      if (active) {
        setLoadError({ id, message: getOrderErrorMessage(error) })
      }
    })
    return () => {
      active = false
    }
  }, [fetchOrderById, id, order])

  if (!order) {
    if (!loadError || loadError.id !== id) {
      return (
        <div className="mx-auto max-w-7xl space-y-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-14 w-72 rounded-2xl" />
          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      )
    }
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <PackageCheck className="mb-4 size-10 text-muted-foreground" />
        <h1 className="text-2xl font-bold">অর্ডারটি পাওয়া যায়নি</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {loadError.message}
        </p>
        <Button
          render={<Link href="/admin/orders" />}
          className="mt-5 rounded-xl"
        >
          <ArrowLeft />
          অর্ডারের তালিকায় ফিরুন
        </Button>
      </div>
    )
  }

  async function saveStatus() {
    if (!order || selectedStatus === order.status) return
    try {
      await updateStatus(order.id, selectedStatus)
      setStatusChoice(null)
      toast.success(
        `অর্ডারের স্ট্যাটাস ${statusLabels[selectedStatus]} করা হয়েছে।`
      )
    } catch (error) {
      toast.error(getOrderErrorMessage(error))
    }
  }

  async function confirmDelete() {
    if (!order) return
    try {
      await deleteOrder(order.id)
      toast.success("অর্ডারটি মুছে ফেলা হয়েছে।")
      router.push("/admin/orders")
    } catch (error) {
      toast.error(getOrderErrorMessage(error))
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            সব অর্ডারে ফিরে যান
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {order.orderNumber}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            অর্ডার করা হয়েছে {formatOrderDate(order.createdAt)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            ট্র্যাকিং ID:{" "}
            <span className="font-semibold text-foreground">
              {order.trackingId || "পুরোনো অর্ডারে নেই"}
            </span>
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={() => window.print()}
        >
          <Printer />
          প্রিন্ট করুন
        </Button>
      </div>

      <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
        <CardHeader className="flex flex-col gap-3 border-b border-border/70 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">অর্ডারের অগ্রগতি</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              বর্তমান স্ট্যাটাস এবং ডেলিভারি ধাপ।
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <Select
              value={selectedStatus}
              onValueChange={(value) => {
                if (value && orderStatuses.includes(value as OrderStatus)) {
                  setStatusChoice({
                    id: order.id,
                    status: value as OrderStatus,
                  })
                }
              }}
            >
              <SelectTrigger
                aria-label="অর্ডারের নতুন স্ট্যাটাস"
                className="h-10 min-w-36 flex-1 rounded-xl sm:flex-none"
              >
                <SelectValue>{statusLabels[selectedStatus]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {orderStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {statusLabels[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              onClick={saveStatus}
              disabled={selectedStatus === order.status}
              className="h-10 rounded-xl px-4"
            >
              আপডেট করুন
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-4 py-6 sm:px-7">
          <OrderTimeline status={order.status} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <div className="space-y-5">
          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="text-base">
                অর্ডারের পণ্য{" "}
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  ({order.items.length.toLocaleString("en-US")}টি)
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/70">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 py-4 first:pt-4 last:pb-4 sm:gap-4"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-xl bg-muted object-cover ring-1 ring-border/70"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {formatPrice(item.unitPrice)} ×{" "}
                      {item.quantity.toLocaleString("en-US")}
                    </p>
                  </div>
                  <p className="shrink-0 text-right font-semibold">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
              <div className="space-y-2 border-t border-border/70 py-4 text-sm">
                <p className="flex justify-between text-muted-foreground">
                  <span>সাবটোটাল</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </p>
                <p className="flex justify-between text-muted-foreground">
                  <span>ডেলিভারি চার্জ</span>
                  <span>{formatPrice(order.deliveryFee)}</span>
                </p>
                <p className="flex justify-between border-t border-border/70 pt-3 text-base font-bold text-foreground">
                  <span>সর্বমোট</span>
                  <span className="text-primary">
                    {formatPrice(order.total)}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
          {order.note && (
            <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageCircle className="size-4 text-primary" />
                  গ্রাহকের নোট
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="rounded-xl bg-muted/50 p-4 leading-7">
                  {order.note}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-5">
          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="size-4 text-primary" />
                গ্রাহকের তথ্য
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <p className="text-xs text-muted-foreground">নাম</p>
                <p className="mt-0.5 font-semibold">{order.customer.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ফোন</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    {order.customer.phone}
                  </a>
                  <a
                    href={getWhatsAppUrl(order.customer.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600/10 px-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600/15 dark:text-emerald-300"
                  >
                    <MessageCircle className="size-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
              {order.customer.email && (
                <div>
                  <p className="text-xs text-muted-foreground">ইমেইল</p>
                  <a
                    href={`mailto:${order.customer.email}`}
                    className="mt-0.5 block text-sm font-medium break-all hover:text-primary"
                  >
                    {order.customer.email}
                  </a>
                </div>
              )}
              <div className="border-t border-border/70 pt-4">
                <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" />
                  ডেলিভারি ঠিকানা
                </p>
                <p className="leading-6">{order.address}</p>
                <Badge variant="secondary" className="mt-2 rounded-full">
                  {order.district}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="flex items-center gap-2 text-base">
                <Badge className="size-5 rounded-full p-0 text-[10px]">৳</Badge>
                পেমেন্ট
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3 pt-4">
              <div>
                <p className="font-semibold">ক্যাশ অন ডেলিভারি</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  পণ্য হাতে পেয়ে মূল্য পরিশোধ
                </p>
              </div>
              <Badge variant="outline" className="rounded-full">
                {order.paymentStatus === "paid"
                  ? "পরিশোধিত"
                  : order.paymentStatus === "refunded"
                    ? "ফেরত"
                    : "বকেয়া"}
              </Badge>
            </CardContent>
          </Card>
        </aside>
      </div>

      <Card className="rounded-2xl border border-destructive/30 bg-destructive/[0.03] shadow-none">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <ShieldAlert className="size-4" />
            </span>
            <div>
              <CardTitle className="text-base text-destructive">
                বিপজ্জনক অঞ্চল
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                অর্ডারটি মুছে ফেললে আর ফিরিয়ে আনা যাবে না।
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="destructive"
            className="rounded-xl"
            onClick={() => setDeleteOpen(true)}
          >
            <X />
            অর্ডার ডিলিট করুন
          </Button>
        </CardHeader>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
            <AlertDialogDescription>
              {order.orderNumber} অর্ডারটি মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা
              যাবে না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              অর্ডার ডিলিট করুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <OrderPrintSlip order={order} />
    </div>
  )
}
