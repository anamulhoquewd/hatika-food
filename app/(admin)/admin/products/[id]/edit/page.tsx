"use client"

import { ProductForm } from "@/components/admin/product-form"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  getProductErrorMessage,
  useAdminProductsStore,
  type AdminProduct,
} from "@/stores/useAdminProductsStore"
import { ArrowLeft, CircleAlert } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>()
  const fetchProductById = useAdminProductsStore(
    (state) => state.fetchProductById
  )
  const [productState, setProductState] = useState<{
    id: string
    product: AdminProduct
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    id: string
    message: string
  } | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const product = productState?.id === id ? productState.product : null
  const loadError = errorState?.id === id ? errorState.message : null
  const loading = loadedId !== id

  useEffect(() => {
    let active = true
    fetchProductById(id)
      .then((result) => {
        if (active) setProductState({ id, product: result })
      })
      .catch((error: unknown) => {
        if (!active) return
        const message = getProductErrorMessage(error)
        setErrorState({ id, message })
        toast.error(message)
      })
      .finally(() => {
        if (active) setLoadedId(id)
      })

    return () => {
      active = false
    }
  }, [fetchProductById, id])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-16 w-72 rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-[1.45fr_0.8fr]">
          <Skeleton className="h-136 rounded-2xl" />
          <Skeleton className="h-112 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (loadError || !product) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <CircleAlert className="size-7" />
        </div>
        <h1 className="text-2xl font-bold">
          {loadError ? "পণ্য লোড করা যায়নি" : "পণ্যটি পাওয়া যায়নি"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {loadError ?? "পণ্যটি হয়তো মুছে ফেলা হয়েছে অথবা লিংকটি সঠিক নয়।"}
        </p>
        <Button
          render={<Link href="/admin/products" />}
          className="mt-5 rounded-xl"
        >
          <ArrowLeft />
          পণ্যের তালিকায় ফিরুন
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Link
        href="/admin/products"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        সব পণ্যে ফিরে যান
      </Link>
      <header className="mb-7">
        <p className="mb-1 text-sm font-medium text-primary">পণ্য ব্যবস্থাপনা</p>
        <h1 className="text-3xl font-bold tracking-tight">পণ্য সম্পাদনা</h1>
        <p className="mt-1 text-sm text-muted-foreground">{product.name}</p>
      </header>
      <ProductForm key={product.id} product={product} />
    </div>
  )
}
