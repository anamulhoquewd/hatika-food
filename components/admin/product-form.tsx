"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  LoaderCircle,
  MoveUpRight,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react"
import { useRouter } from "next/navigation"
import type { Dispatch, SetStateAction } from "react"
import { useEffect, useRef, useState } from "react"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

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
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  getProductErrorMessage,
  productCategories,
  useAdminProductsStore,
  type AdminProduct,
  type ProductImage,
} from "@/stores/useAdminProductsStore"
import Image from "next/image"

const productFormSchema = z
  .object({
    name: z.string().trim().min(1, "পণ্যের নাম লিখুন।"),
    slug: z
      .string()
      .trim()
      .min(1, "স্লাগ লিখুন।")
      .regex(
        /^[\p{L}\p{N}\u0980-\u09FF]+(?:-[\p{L}\p{N}\u0980-\u09FF]+)*$/u,
        "স্লাগে শুধু অক্ষর, সংখ্যা ও হাইফেন ব্যবহার করুন।"
      ),
    description: z.string().trim().min(1, "পণ্যের বিবরণ লিখুন।"),
    keyFeatures: z.array(
      z.object({ value: z.string().trim().min(1, "বৈশিষ্ট্যটি লিখুন।") })
    ),
    ingredients: z.array(
      z.object({ value: z.string().trim().min(1, "উপাদানটি লিখুন।") })
    ),
    price: z
      .string()
      .regex(/^\d+(?:\.\d{1,2})?$/, "সঠিক মূল্য লিখুন।")
      .refine((value) => Number(value) > 0, "মূল্য শূন্যের বেশি হতে হবে।"),
    salePrice: z
      .string()
      .refine(
        (value) => value === "" || /^\d+(?:\.\d{1,2})?$/.test(value),
        "সঠিক বিক্রয়মূল্য লিখুন।"
      ),
    stock: z.string().regex(/^\d+$/, "মজুতের পরিমাণ সংখ্যা হতে হবে।"),
    weight: z.string().trim().min(1, "পণ্যের ওজন লিখুন।"),
    category: z.enum(productCategories, {
      error: "একটি ক্যাটাগরি নির্বাচন করুন।",
    }),
    isActive: z.boolean(),
  })
  .superRefine((values, context) => {
    if (
      values.salePrice !== "" &&
      Number(values.salePrice) >= Number(values.price)
    ) {
      context.addIssue({
        code: "custom",
        path: ["salePrice"],
        message: "বিক্রয়মূল্য মূল মূল্যের চেয়ে কম হতে হবে।",
      })
    }
  })

type FormValues = z.infer<typeof productFormSchema>
type UploadedImage = {
  id: string
  url: string
  key?: string
  alt: string
  file?: File
  progress: number
  status: "saved" | "pending" | "uploading"
}

const slugify = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\u0980-\u09FF]+/gu, "-")
    .replace(/^-|-$/g, "")

const makeId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`

function FieldError({ children }: { children?: string }) {
  if (!children) return null
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
      {children}
    </p>
  )
}

function productDetailsFormData(values: FormValues) {
  const formData = new FormData()
  formData.append("title", values.name)
  formData.append("slug", values.slug)
  formData.append("description", values.description)
  formData.append(
    "keyFeatures",
    JSON.stringify(values.keyFeatures.map((item) => item.value.trim()))
  )
  formData.append(
    "ingredients",
    JSON.stringify(values.ingredients.map((item) => item.value.trim()))
  )
  formData.append("price", String(values.salePrice || values.price))
  formData.append("prevPrice", values.salePrice ? values.price : "")
  formData.append("stock", values.stock)
  formData.append("isActive", String(values.isActive))
  formData.append("weight", values.weight)
  formData.append("category", values.category)
  return formData
}

function appendImageFiles(
  formData: FormData,
  images: UploadedImage[],
  title: string
) {
  let fileIndex = 0
  images.forEach((image, position) => {
    if (!image.file) return
    formData.append("images", image.file, image.file.name)
    formData.append(`images[${fileIndex}][position]`, String(position))
    formData.append(`images[${fileIndex}][alt]`, title)
    fileIndex += 1
  })
}

function productImageFormData(
  product: AdminProduct,
  images: UploadedImage[],
  title: string
) {
  const currentImages = images.filter((image) => !image.file)
  const deletedImages = product.images.filter(
    (original) => !currentImages.some((image) => image.url === original.url)
  )
  const originalOrder = product.images
    .filter((original) =>
      currentImages.some((image) => image.url === original.url)
    )
    .map((image) => image.url)
  const nextOrder = currentImages.map((image) => image.url)
  const hasNewImages = images.some((image) => Boolean(image.file))
  const hasChanges =
    hasNewImages ||
    deletedImages.length > 0 ||
    originalOrder.some((url, index) => url !== nextOrder[index])

  if (!hasChanges) return undefined

  const formData = new FormData()
  formData.append(
    "deleteImageUrl",
    JSON.stringify(deletedImages.map((image) => image.url))
  )
  formData.append(
    "reorderedImageUrls",
    JSON.stringify(
      images.map((image, index) =>
        image.file ? `pending-image-${index}` : image.url
      )
    )
  )
  appendImageFiles(formData, images, title)
  return formData
}

function ProductImageUploader({
  images,
  onChange,
  error,
}: {
  images: UploadedImage[]
  onChange: Dispatch<SetStateAction<UploadedImage[]>>
  error: string | null
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const draggedImageId = useRef<string | null>(null)
  const [draggingOver, setDraggingOver] = useState(false)

  function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList)
    const imageFiles = files.filter(
      (file) =>
        ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
        file.size <= 5 * 1024 * 1024
    )
    if (imageFiles.length !== files.length) {
      toast.error("JPEG, PNG বা WebP ছবি ৫ MB-এর মধ্যে হতে হবে।")
    }
    if (!imageFiles.length) return

    const newImages = imageFiles.map((file) => ({
      id: makeId(),
      url: URL.createObjectURL(file),
      alt: file.name,
      file,
      progress: 0,
      status: "pending" as const,
    }))
    onChange((currentImages) => [...currentImages, ...newImages])
  }

  function reorder(draggedId: string, targetId: string) {
    if (draggedId === targetId) return
    const from = images.findIndex((image) => image.id === draggedId)
    const to = images.findIndex((image) => image.id === targetId)
    if (from < 0 || to < 0) return
    const reordered = [...images]
    const [moved] = reordered.splice(from, 1)
    reordered.splice(to, 0, moved)
    onChange(reordered)
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files)
            void addFiles(event.currentTarget.files)
          event.currentTarget.value = ""
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDraggingOver(true)
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDraggingOver(false)
          void addFiles(event.dataTransfer.files)
        }}
        className={`flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-7 text-center transition ${
          draggingOver
            ? "border-primary bg-primary/10"
            : "border-border bg-background/50 hover:border-primary/60 hover:bg-muted/40"
        }`}
      >
        <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UploadCloud className="size-5" />
        </span>
        <span className="text-sm font-semibold">ছবি এখানে টেনে আনুন</span>
        <span className="mt-1 text-xs text-muted-foreground">
          অথবা ব্রাউজ করতে ক্লিক করুন · একাধিক ছবি
        </span>
      </button>
      {error && <FieldError>{error}</FieldError>}
      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.id}
              data-uploaded-image
              draggable={image.status !== "uploading"}
              onDragStart={() => {
                draggedImageId.current = image.id
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                if (draggedImageId.current) {
                  reorder(draggedImageId.current, image.id)
                }
                draggedImageId.current = null
              }}
              onDragEnd={() => {
                draggedImageId.current = null
              }}
              className="group relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border"
            >
              {image.url ? (
                <Image
                  width={200}
                  height={200}
                  src={image.url}
                  alt={`পণ্যের ছবি ${index + 1}`}
                  draggable={false}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <ImagePlus className="size-6" />
                </div>
              )}
              {image.status === "uploading" && (
                <div className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-2">
                  <div className="h-1 overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${image.progress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-center text-[10px] text-white">
                    R2-তে আপলোড হচ্ছে
                  </p>
                </div>
              )}
              {image.status === "pending" && (
                <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 py-1 text-center text-[10px] text-white">
                  সংরক্ষণে R2-তে যাবে
                </span>
              )}
              {index === 0 && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-semibold shadow">
                  প্রধান
                </span>
              )}
              <div className="absolute top-1 right-1 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() =>
                    reorder(image.id, images[index - 1]?.id ?? image.id)
                  }
                  aria-label="ছবিটি আগে আনুন"
                  className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-sm disabled:opacity-40"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === images.length - 1}
                  onClick={() =>
                    reorder(image.id, images[index + 1]?.id ?? image.id)
                  }
                  aria-label="ছবিটি পরে নিন"
                  className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-sm disabled:opacity-40"
                >
                  <ArrowDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (image.file) URL.revokeObjectURL(image.url)
                    onChange(images.filter((item) => item.id !== image.id))
                  }}
                  aria-label="ছবি সরান"
                  className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-destructive shadow-sm"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        প্রথম ছবিটি পণ্যের প্রধান ছবি হিসেবে দেখানো হবে। ছবিগুলো টেনে সাজান।
      </p>
    </div>
  )
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter()
  const products = useAdminProductsStore((state) => state.products)
  const createProduct = useAdminProductsStore((state) => state.createProduct)
  const updateProduct = useAdminProductsStore((state) => state.updateProduct)
  const deleteProduct = useAdminProductsStore((state) => state.deleteProduct)
  const [images, setImages] = useState<UploadedImage[]>(
    () =>
      product?.images.map((image: ProductImage, index) => ({
        id: `${product.id}-image-${index}`,
        url: image.url,
        key: image.key,
        alt: image.alt,
        progress: 100,
        status: "saved",
      })) ?? []
  )
  const [imageError, setImageError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [slugEdited, setSlugEdited] = useState(false)
  const previousName = useRef(product?.name ?? "")
  const {
    register,
    control,
    setValue,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.slug ?? "",
      description: product?.description ?? "",
      keyFeatures: product?.keyFeatures.map((value) => ({ value })) ?? [],
      ingredients: product?.ingredients.map((value) => ({ value })) ?? [],
      price: product ? String(product.price) : "",
      salePrice:
        product?.salePrice !== undefined ? String(product.salePrice) : "",
      stock: product ? String(product.stock) : "0",
      weight: product?.weight ?? "",
      category: product?.category ?? "nuts",
      isActive: product?.isActive ?? true,
    },
  })
  const name = useWatch({ control, name: "name" })
  const featureFields = useFieldArray({ control, name: "keyFeatures" })
  const ingredientFields = useFieldArray({ control, name: "ingredients" })

  useEffect(() => {
    if (name !== previousName.current && !slugEdited) {
      setValue("slug", slugify(name ?? ""), { shouldValidate: true })
    }
    previousName.current = name ?? ""
  }, [name, setValue, slugEdited])

  async function onSubmit(values: FormValues) {
    if (images.length === 0) {
      setImageError("অন্তত একটি পণ্যের ছবি যোগ করুন।")
      return
    }
    const slugTaken = products.some(
      (item) => item.slug === values.slug && item.id !== product?.id
    )
    if (slugTaken) {
      setError("slug", {
        type: "validate",
        message: "এই স্লাগটি আগে থেকেই ব্যবহৃত হয়েছে।",
      })
      return
    }

    setIsSaving(true)
    setImages((currentImages) =>
      currentImages.map((image) =>
        image.file ? { ...image, status: "uploading", progress: 5 } : image
      )
    )
    const uploadTimer = window.setInterval(() => {
      setImages((currentImages) =>
        currentImages.map((image) =>
          image.file && image.status === "uploading"
            ? { ...image, progress: Math.min(image.progress + 8, 90) }
            : image
        )
      )
    }, 250)
    try {
      const details = productDetailsFormData(values)
      let cleanupWarning = false
      if (product) {
        const imageData = productImageFormData(product, images, values.name)
        const result = await updateProduct(product.id, details, imageData)
        cleanupWarning = result.cleanupWarning
      } else {
        appendImageFiles(details, images, values.name)
        await createProduct(details)
      }
      toast.success(
        product ? "পণ্যের তথ্য আপডেট হয়েছে।" : "নতুন পণ্য যোগ হয়েছে।"
      )
      if (cleanupWarning) {
        toast.warning(
          "পণ্যের তথ্য সংরক্ষিত হয়েছে, তবে পুরোনো ছবি R2 থেকে সরানো যায়নি।"
        )
      }
      images.forEach((image) => {
        if (image.file) URL.revokeObjectURL(image.url)
      })
      router.push("/admin/products")
    } catch (error) {
      setImages((currentImages) =>
        currentImages.map((image) =>
          image.file ? { ...image, status: "pending", progress: 0 } : image
        )
      )
      toast.error(getProductErrorMessage(error))
    } finally {
      window.clearInterval(uploadTimer)
      setIsSaving(false)
    }
  }

  async function removeProduct() {
    if (!product) return
    try {
      const cleanupWarning = await deleteProduct(product.id)
      toast.success("পণ্যটি মুছে ফেলা হয়েছে।")
      if (cleanupWarning) {
        toast.warning(
          "পণ্যটি মুছে ফেলা হয়েছে, তবে ছবিগুলো R2 থেকে সরানো যায়নি।"
        )
      }
      router.push("/admin/products")
    } catch (error) {
      toast.error(getProductErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="pb-24">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)]">
        <div className="space-y-5">
          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="text-base">পণ্যের তথ্য</CardTitle>
              <p className="text-sm text-muted-foreground">
                পণ্যের পরিচিতি ও গ্রাহকের জন্য প্রয়োজনীয় তথ্য লিখুন।
              </p>
            </CardHeader>
            <CardContent className="space-y-5 pt-5">
              <div>
                <Label htmlFor="product-name">পণ্যের নাম</Label>
                <Input
                  id="product-name"
                  placeholder="যেমন: সুন্দরবনের খাঁটি মধু"
                  className="mt-2 h-10 rounded-xl"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                <FieldError>{errors.name?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="product-slug">স্লাগ</Label>
                <div className="mt-2 flex items-center rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring/40">
                  <span className="pl-3 text-sm text-muted-foreground">/</span>
                  <Input
                    id="product-slug"
                    className="h-10 border-0 bg-transparent focus-visible:ring-0 dark:bg-transparent"
                    aria-invalid={Boolean(errors.slug)}
                    {...register("slug", {
                      onChange: () => {
                        setSlugEdited(true)
                      },
                    })}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  পণ্যের নাম থেকে স্বয়ংক্রিয়ভাবে তৈরি হয়; চাইলে পরিবর্তন
                  করুন।
                </p>
                <FieldError>{errors.slug?.message}</FieldError>
              </div>

              <div>
                <Label htmlFor="product-description">বিবরণ</Label>
                <textarea
                  id="product-description"
                  rows={5}
                  placeholder="পণ্যটি সম্পর্কে বিস্তারিত লিখুন..."
                  aria-invalid={Boolean(errors.description)}
                  className="mt-2 w-full resize-y rounded-xl border border-input bg-transparent px-3 py-2.5 text-sm leading-7 transition outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 dark:bg-input/30"
                  {...register("description")}
                />
                <FieldError>{errors.description?.message}</FieldError>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border/70">
              <div>
                <CardTitle className="text-base">মূল বৈশিষ্ট্য</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  পণ্যের গুরুত্বপূর্ণ দিকগুলো সংক্ষেপে তুলে ধরুন।
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 rounded-lg"
                onClick={() => featureFields.append({ value: "" })}
              >
                <Plus />
                যোগ করুন
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 pt-5">
              {featureFields.fields.length === 0 && (
                <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                  এখনো কোনো বৈশিষ্ট্য যোগ করা হয়নি।
                </p>
              )}
              {featureFields.fields.map((field, index) => (
                <div key={field.id}>
                  <div className="flex items-start gap-2">
                    <Input
                      placeholder={`বৈশিষ্ট্য ${(index + 1).toLocaleString(
                        "en-US"
                      )}`}
                      className="h-10 rounded-xl"
                      {...register(`keyFeatures.${index}.value`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => featureFields.remove(index)}
                      aria-label="বৈশিষ্ট্য সরান"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <FieldError>
                    {errors.keyFeatures?.[index]?.value?.message}
                  </FieldError>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border/70">
              <div>
                <CardTitle className="text-base">
                  উপাদান / Ingredients
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  পণ্যে ব্যবহৃত উপাদানগুলো যোগ করুন (ঐচ্ছিক)।
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 rounded-lg"
                onClick={() => ingredientFields.append({ value: "" })}
              >
                <Plus />
                যোগ করুন
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 pt-5">
              {ingredientFields.fields.length === 0 && (
                <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                  প্রয়োজনে পণ্যের উপাদান যোগ করুন।
                </p>
              )}
              {ingredientFields.fields.map((field, index) => (
                <div key={field.id}>
                  <div className="flex items-start gap-2">
                    <Input
                      placeholder={`উপাদান ${(index + 1).toLocaleString(
                        "en-US"
                      )}`}
                      className="h-10 rounded-xl"
                      {...register(`ingredients.${index}.value`)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => ingredientFields.remove(index)}
                      aria-label="উপাদান সরান"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <FieldError>
                    {errors.ingredients?.[index]?.value?.message}
                  </FieldError>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-5">
          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="text-base">পণ্যের ছবি</CardTitle>
              <p className="text-sm text-muted-foreground">
                স্পষ্ট, ভালো মানের ছবি ব্যবহার করুন।
              </p>
            </CardHeader>
            <CardContent className="pt-5">
              <ProductImageUploader
                images={images}
                onChange={(nextImages) => {
                  setImages(nextImages)
                  setImageError(null)
                }}
                error={imageError}
              />
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-foreground/10">
            <CardHeader className="border-b border-border/70">
              <CardTitle className="text-base">মূল্য ও মজুত</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="product-price">মূল্য (৳)</Label>
                  <Input
                    id="product-price"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="৮৫০"
                    className="mt-2 h-10 rounded-xl"
                    aria-invalid={Boolean(errors.price)}
                    {...register("price")}
                  />
                  <FieldError>{errors.price?.message}</FieldError>
                </div>
                <div>
                  <Label htmlFor="product-sale-price">বিক্রয়মূল্য</Label>
                  <Input
                    id="product-sale-price"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="ঐচ্ছিক"
                    className="mt-2 h-10 rounded-xl"
                    aria-invalid={Boolean(errors.salePrice)}
                    {...register("salePrice")}
                  />
                  <FieldError>{errors.salePrice?.message}</FieldError>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="product-stock">স্টক</Label>
                  <Input
                    id="product-stock"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    className="mt-2 h-10 rounded-xl"
                    aria-invalid={Boolean(errors.stock)}
                    {...register("stock")}
                  />
                  <FieldError>{errors.stock?.message}</FieldError>
                </div>
                <div>
                  <Label htmlFor="product-weight">ওজন</Label>
                  <Input
                    id="product-weight"
                    placeholder="৫০০ গ্রাম"
                    className="mt-2 h-10 rounded-xl"
                    aria-invalid={Boolean(errors.weight)}
                    {...register("weight")}
                  />
                  <FieldError>{errors.weight?.message}</FieldError>
                </div>
              </div>
              <div>
                <Label htmlFor="product-category">ক্যাটাগরি</Label>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                    >
                      <SelectTrigger
                        id="product-category"
                        className="mt-2 h-10 w-full rounded-xl capitalize"
                        aria-invalid={Boolean(errors.category)}
                      >
                        <SelectValue placeholder="ক্যাটাগরি নির্বাচন করুন" />
                      </SelectTrigger>
                      <SelectContent>
                        {productCategories.map((category) => (
                          <SelectItem
                            className="capitalize"
                            key={category}
                            value={category}
                          >
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError>{errors.category?.message}</FieldError>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3">
                <div>
                  <Label htmlFor="product-active">সক্রিয়</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    সক্রিয় পণ্য স্টোরে দেখা যাবে।
                  </p>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      id="product-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-label="পণ্য সক্রিয় করুন"
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {product && (
        <Card className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/3 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base text-destructive">
                বিপজ্জনক অঞ্চল
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                এই পণ্যটি স্থায়ীভাবে মুছে ফেলা হবে।
              </p>
            </div>
            <Button
              type="button"
              variant="destructive"
              className="shrink-0 rounded-xl"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
              পণ্য ডিলিট করুন
            </Button>
          </CardHeader>
        </Card>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-border/80 bg-background/90 px-4 py-3 backdrop-blur-xl md:-mx-6 md:px-6">
        <p className="hidden text-sm text-muted-foreground sm:block">
          {product
            ? "পরিবর্তনগুলো সংরক্ষণ করতে প্রস্তুত?"
            : "পণ্য যোগ করতে প্রস্তুত?"}
        </p>
        <div className="ml-auto flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-xl px-4"
            onClick={() => router.push("/admin/products")}
          >
            বাতিল
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="h-10 min-w-40 rounded-xl px-5 shadow-sm"
          >
            {isSaving ? (
              <>
                <LoaderCircle className="animate-spin" />
                সংরক্ষণ হচ্ছে
              </>
            ) : (
              <>
                সংরক্ষণ করুন
                <MoveUpRight data-icon="inline-end" />
              </>
            )}
          </Button>
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
            <AlertDialogDescription>
              “{product?.name}” পণ্যটি মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা যাবে
              না।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={removeProduct}>
              পণ্য ডিলিট করুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}
