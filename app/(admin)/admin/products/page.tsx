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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatPrice } from "@/lib/data"
import {
  getProductErrorMessage,
  useAdminProductsStore,
  type AdminProduct,
} from "@/stores/useAdminProductsStore"
import {
  ImageIcon,
  MoreHorizontal,
  PackagePlus,
  PackageSearch,
  Pencil,
  Trash2,
} from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

function ProductThumbnail({ product }: { product: AdminProduct }) {
  return product.images[0] ? (
    <Image
      src={product.images[0].url}
      alt={product.name}
      className="size-12 rounded-xl object-cover ring-1 ring-border"
      width={48}
      height={48}
      unoptimized
      priority
    />
  ) : (
    <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
      <ImageIcon className="size-5" />
    </div>
  )
}

function ProductActions({
  product,
  onDelete,
}: {
  product: AdminProduct
  onDelete: (product: AdminProduct) => void
}) {
  const router = useRouter()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${product.name} এর কাজ`}
      >
        <MoreHorizontal className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuItem
          onClick={() => router.push(`/admin/products/${product.id}/edit`)}
        >
          <Pencil />
          সম্পাদনা
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onDelete(product)}
        >
          <Trash2 />
          ডিলিট
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ProductListSkeleton() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 md:block">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-5 border-b border-border/70 px-5 py-4 last:border-0"
          >
            <Skeleton className="size-12 rounded-xl" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="ml-auto h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
          >
            <Skeleton className="size-16 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export default function AdminProductsPage() {
  const router = useRouter()
  const products = useAdminProductsStore((state) => state.products)
  const deleteProduct = useAdminProductsStore((state) => state.deleteProduct)
  const setProductActive = useAdminProductsStore(
    (state) => state.setProductActive
  )
  const loading = useAdminProductsStore((state) => state.loading)
  const error = useAdminProductsStore((state) => state.error)
  const fetchProducts = useAdminProductsStore((state) => state.fetchProducts)
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null)
  const [busyProductId, setBusyProductId] = useState<string | null>(null)

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  async function confirmDelete() {
    if (!pendingDelete) return
    setBusyProductId(pendingDelete.id)
    try {
      const cleanupWarning = await deleteProduct(pendingDelete.id)
      toast.success("পণ্যটি মুছে ফেলা হয়েছে।")
      if (cleanupWarning) {
        toast.warning(
          "পণ্যটি মুছে ফেলা হয়েছে, তবে ছবিগুলো R2 থেকে সরানো যায়নি।"
        )
      }
      setPendingDelete(null)
    } catch (deleteError) {
      toast.error(getProductErrorMessage(deleteError))
    } finally {
      setBusyProductId(null)
    }
  }

  async function toggleActive(product: AdminProduct, isActive: boolean) {
    setBusyProductId(product.id)
    try {
      await setProductActive(product.id, isActive)
      toast.success(
        isActive
          ? "পণ্যটি সক্রিয় করা হয়েছে।"
          : "পণ্যটি নিষ্ক্রিয় করা হয়েছে।"
      )
    } catch (toggleError) {
      toast.error(getProductErrorMessage(toggleError))
    } finally {
      setBusyProductId(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium tracking-wide text-primary">
            স্টোর ম্যানেজমেন্ট
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            পণ্য
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            আপনার স্টোরের পণ্য, মূল্য ও মজুত এক জায়গা থেকে পরিচালনা করুন।
          </p>
        </div>
        <Button
          className="h-11 w-full rounded-xl px-5 shadow-sm transition hover:-translate-y-0.5 sm:w-auto"
          onClick={() => router.push("/admin/products/new")}
        >
          <PackagePlus className="size-4" />
          নতুন পণ্য যোগ করুন
        </Button>
      </header>

      <Card className="rounded-2xl border-0 bg-card/80 shadow-sm ring-1 ring-foreground/10">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70 py-4">
          <div>
            <CardTitle className="text-base">সব পণ্য</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              মোট {products.length.toLocaleString("en-US")}টি পণ্য
            </p>
          </div>
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            {products
              .filter((product) => product.isActive)
              .length.toLocaleString("en-US")}
            টি সক্রিয়
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 md:p-0">
              <ProductListSkeleton />
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
              <Button
                variant="outline"
                className="mt-4 rounded-xl"
                onClick={() => void fetchProducts()}
              >
                আবার চেষ্টা করুন
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                <PackageSearch className="size-7" />
              </div>
              <h2 className="text-lg font-semibold">এখনো কোনো পণ্য নেই</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                প্রথম পণ্যটি যোগ করে আপনার স্টোর সাজানো শুরু করুন।
              </p>
              <Button
                className="mt-5 rounded-xl"
                onClick={() => router.push("/admin/products/new")}
              >
                <PackagePlus />
                নতুন পণ্য যোগ করুন
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-5">পণ্য</TableHead>
                      <TableHead>মূল্য</TableHead>
                      <TableHead>মজুত</TableHead>
                      <TableHead>ছবি</TableHead>
                      <TableHead>অবস্থা</TableHead>
                      <TableHead className="w-14 pr-5 text-right"> </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="min-w-64 pl-5">
                          <div className="flex items-center gap-3">
                            <ProductThumbnail product={product} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">
                                {product.name}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                /{product.slug}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold">
                            {formatPrice(product.salePrice ?? product.price)}
                          </div>
                          {product.salePrice !== undefined && (
                            <div className="text-xs text-muted-foreground line-through">
                              {formatPrice(product.price)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={
                              product.stock <= 10
                                ? "font-semibold text-amber-700 dark:text-amber-300"
                                : "text-foreground"
                            }
                          >
                            {product.stock.toLocaleString("en-US")}{" "}
                            {product.stock <= 10 && "· কম"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <ImageIcon className="size-4" />
                            {product.images.length.toLocaleString("en-US")}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={product.isActive}
                              disabled={busyProductId === product.id}
                              onCheckedChange={(checked) => {
                                void toggleActive(product, checked)
                              }}
                              aria-label={`${product.name} ${product.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}`}
                            />
                            <span className="text-xs text-muted-foreground">
                              {product.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <ProductActions
                            product={product}
                            onDelete={setPendingDelete}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 p-3 md:hidden">
                {products.map((product) => (
                  <article
                    key={product.id}
                    className="rounded-2xl border border-border/80 bg-background/70 p-4 transition hover:border-primary/40"
                  >
                    <div className="flex items-start gap-3">
                      <ProductThumbnail product={product} />
                      <div className="min-w-0 flex-1 pt-0.5">
                        <h2 className="truncate font-semibold">
                          {product.name}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          /{product.slug}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="font-semibold">
                            {formatPrice(product.salePrice ?? product.price)}
                          </span>
                          {product.salePrice !== undefined && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>
                      </div>
                      <ProductActions
                        product={product}
                        onDelete={setPendingDelete}
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                      <div className="flex items-center gap-4 text-sm">
                        <span
                          className={
                            product.stock <= 10
                              ? "font-medium text-amber-700 dark:text-amber-300"
                              : "text-muted-foreground"
                          }
                        >
                          মজুত {product.stock.toLocaleString("en-US")}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <ImageIcon className="size-4" />
                          {product.images.length.toLocaleString("en-US")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {product.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </span>
                        <Switch
                          checked={product.isActive}
                          disabled={busyProductId === product.id}
                          onCheckedChange={(checked) => {
                            void toggleActive(product, checked)
                          }}
                          aria-label={`${product.name} ${product.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}`}
                        />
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
                ? `“${pendingDelete.name}” পণ্যটি মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা যাবে না।`
                : "এই পণ্যটি মুছে ফেলা হবে।"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              ডিলিট করুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
