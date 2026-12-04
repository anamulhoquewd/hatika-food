import { ProductForm } from "@/components/admin/product-form"
import { ArrowLeft, Leaf } from "lucide-react"
import Link from "next/link"

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <Link
        href="/admin/products"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        সব পণ্যে ফিরে যান
      </Link>
      <header className="mb-7 flex items-end gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Leaf className="size-6" />
        </div>
        <div>
          <p className="mb-1 text-sm font-medium text-primary">পণ্য ব্যবস্থাপনা</p>
          <h1 className="text-3xl font-bold tracking-tight">নতুন পণ্য</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            আপনার স্টোরে বিক্রির জন্য নতুন পণ্যের তথ্য যোগ করুন।
          </p>
        </div>
      </header>
      <ProductForm />
    </div>
  )
}
