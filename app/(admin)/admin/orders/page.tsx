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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StatusBadge } from "@/components/admin/status-badge"
import {
  formatOrderDate,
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
import { Search, MoreHorizontal, Eye, Trash2, PackageOpen } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

type OrderFilter = "all" | OrderStatus

const filters: Array<{ value: OrderFilter; label: string }> = [
  { value: "all", label: "সব" },
  { value: "pending", label: "পেন্ডিং" },
  { value: "confirmed", label: "কনফার্মড" },
  { value: "shipped", label: "শিপড" },
  { value: "delivered", label: "ডেলিভারড" },
  { value: "cancelled", label: "বাতিল" },
]

function OrderStatusSelect({
  order,
  compact = false,
}: {
  order: AdminOrder
  compact?: boolean
}) {
  const updateStatus = useAdminOrdersStore((state) => state.updateStatus)

  async function changeStatus(value: string | null) {
    if (!value || !orderStatuses.includes(value as OrderStatus)) return
    const nextStatus = value as OrderStatus
    if (nextStatus === order.status) return
    try {
      await updateStatus(order.id, nextStatus)
      toast.success(
        `অর্ডারের স্ট্যাটাস ${statusLabels[nextStatus]} করা হয়েছে।`
      )
    } catch (error) {
      toast.error(getOrderErrorMessage(error))
    }
  }

  return (
    <Select value={order.status} onValueChange={changeStatus}>
      <SelectTrigger
        aria-label={`${order.orderNumber} স্ট্যাটাস পরিবর্তন`}
        className={`rounded-lg ${compact ? "h-7 w-32 text-xs" : "h-8 w-36"}`}
      >
        <SelectValue>{statusLabels[order.status]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {orderStatuses.map((status) => (
          <SelectItem key={status} value={status}>
            {statusLabels[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function OrderActions({
  order,
  onDelete,
}: {
  order: AdminOrder
  onDelete: (order: AdminOrder) => void
}) {
  const router = useRouter()
  const updateStatus = useAdminOrdersStore((state) => state.updateStatus)

  async function changeStatus(status: OrderStatus) {
    if (order.status === status) return
    try {
      await updateStatus(order.id, status)
      toast.success(`অর্ডারের স্ট্যাটাস ${statusLabels[status]} করা হয়েছে।`)
    } catch (error) {
      toast.error(getOrderErrorMessage(error))
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${order.orderNumber} এর কাজ`}
      >
        <MoreHorizontal className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem
          onClick={() => router.push(`/admin/orders/${order.id}`)}
        >
          <Eye />
          বিস্তারিত দেখুন
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>স্ট্যাটাস পরিবর্তন</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {orderStatuses.map((status) => (
              <DropdownMenuItem
                key={status}
                onClick={() => void changeStatus(status)}
              >
                {statusLabels[status]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(order)}>
          <Trash2 />
          ডিলিট
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function AdminOrdersPage() {
  const orders = useAdminOrdersStore((state) => state.orders)
  const loading = useAdminOrdersStore((state) => state.loading)
  const error = useAdminOrdersStore((state) => state.error)
  const fetchOrders = useAdminOrdersStore((state) => state.fetchOrders)
  const deleteOrder = useAdminOrdersStore((state) => state.deleteOrder)
  const [filter, setFilter] = useState<OrderFilter>("all")
  const [search, setSearch] = useState("")
  const [pendingDelete, setPendingDelete] = useState<AdminOrder | null>(null)

  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders])

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase()
    const phoneQuery = query.replace(/\D/g, "")
    return orders.filter((order) => {
      const matchesStatus = filter === "all" || order.status === filter
      const matchesSearch =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        (phoneQuery !== "" &&
          order.customer.phone.replace(/\D/g, "").includes(phoneQuery))
      return matchesStatus && matchesSearch
    })
  }, [filter, orders, search])

  const statusCounts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      confirmed: orders.filter((order) => order.status === "confirmed").length,
      shipped: orders.filter((order) => order.status === "shipped").length,
      delivered: orders.filter((order) => order.status === "delivered").length,
      cancelled: orders.filter((order) => order.status === "cancelled").length,
    }),
    [orders]
  )

  async function confirmDelete() {
    if (!pendingDelete) return
    try {
      await deleteOrder(pendingDelete.id)
      toast.success("অর্ডারটি মুছে ফেলা হয়েছে।")
      setPendingDelete(null)
    } catch (deleteError) {
      toast.error(getOrderErrorMessage(deleteError))
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-sm font-medium tracking-wide text-primary">
            স্টোর ম্যানেজমেন্ট
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            অর্ডার
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            অর্ডারের অগ্রগতি ও গ্রাহকের তথ্য এক জায়গা থেকে দেখুন।
          </p>
        </div>
        <Badge variant="secondary" className="w-fit rounded-full px-3 py-1.5">
          মোট {orders.length.toLocaleString("en-US")}টি অর্ডার
        </Badge>
      </header>

      <Card className="overflow-hidden rounded-2xl border-0 bg-card/80 shadow-sm ring-1 ring-foreground/10">
        <CardHeader className="gap-4 border-b border-border/70">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-base">সব অর্ডার</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                স্ট্যাটাস অনুযায়ী অর্ডার বাছাই বা খুঁজুন।
              </p>
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="অর্ডার নম্বর বা ফোন নম্বর"
                aria-label="অর্ডার নম্বর বা ফোন নম্বর দিয়ে খুঁজুন"
                className="h-10 rounded-xl pl-9"
              />
            </div>
          </div>
          <div className="-mx-1 overflow-x-auto pb-1">
            <Tabs
              value={filter}
              onValueChange={(value) => setFilter(value as OrderFilter)}
            >
              <TabsList aria-label="অর্ডারের স্ট্যাটাস ফিল্টার">
                {filters.map(({ value, label }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="h-8 px-2.5 text-xs sm:px-3 sm:text-sm"
                  >
                    {label}
                    <span className="rounded-full bg-foreground/5 px-1.5 py-0.5 text-[10px] tabular-nums sm:text-xs">
                      {statusCounts[value].toLocaleString("en-US")}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <div className="hidden space-y-4 md:block">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="flex items-center gap-5 py-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="ml-auto h-4 w-20" />
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                ))}
              </div>
              <div className="grid gap-3 md:hidden">
                {Array.from({ length: 4 }, (_, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-xl border border-border/70 p-4"
                  >
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
              <Button
                variant="outline"
                className="mt-4 rounded-xl"
                onClick={() => void fetchOrders()}
              >
                আবার চেষ্টা করুন
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <PackageOpen className="mb-3 size-10 text-muted-foreground" />
              <h2 className="font-semibold">কোনো অর্ডার নেই</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                নতুন অর্ডার এলে এখানে দেখা যাবে।
              </p>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <Search className="mb-3 size-8 text-muted-foreground" />
              <h2 className="font-semibold">কোনো অর্ডার পাওয়া যায়নি</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                অন্য স্ট্যাটাস বা নম্বর দিয়ে খুঁজে দেখুন।
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-5">অর্ডার নম্বর</TableHead>
                      <TableHead>গ্রাহক</TableHead>
                      <TableHead>জেলা</TableHead>
                      <TableHead>সর্বমোট</TableHead>
                      <TableHead>স্ট্যাটাস</TableHead>
                      <TableHead>তারিখ</TableHead>
                      <TableHead className="w-12 pr-5" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="pl-5">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{order.customer.name}</p>
                          <a
                            href={`tel:${order.customer.phone}`}
                            className="text-xs text-muted-foreground hover:text-primary"
                          >
                            {order.customer.phone}
                          </a>
                        </TableCell>
                        <TableCell>{order.district}</TableCell>
                        <TableCell className="font-semibold">
                          {formatPrice(order.total)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col items-start gap-1.5">
                            <StatusBadge status={order.status} />
                            <OrderStatusSelect order={order} compact />
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatOrderDate(order.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <OrderActions
                            order={order}
                            onDelete={setPendingDelete}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="grid gap-3 p-3 md:hidden">
                {visibleOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-xl border border-border/70 bg-background/50 p-4 transition hover:border-primary/40"
                  >
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-1 truncate font-medium">
                          {order.customer.name}
                        </p>
                        <a
                          href={`tel:${order.customer.phone}`}
                          className="text-xs text-muted-foreground"
                        >
                          {order.customer.phone}
                        </a>
                      </div>
                      <OrderActions order={order} onDelete={setPendingDelete} />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                      <div>
                        <p className="text-sm font-semibold">
                          {formatPrice(order.total)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.district} · {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={order.status} />
                        <OrderStatusSelect order={order} compact />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `${pendingDelete.orderNumber} অর্ডারটি মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা যাবে না।`
                : "এই অর্ডারটি মুছে ফেলা হবে।"}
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
    </div>
  )
}
