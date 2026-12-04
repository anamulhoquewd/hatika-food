import {
  IUpdateProductImage,
  mongoIdZ,
  ProductCreateInput,
  type ProductDetails,
  productDetailsZ,
  productSchemaZ,
  updateProductImagesZ,
} from "@/validations"
import mongoose from "mongoose"
import type { IProduct } from "@/interfaces"
import type { IImage } from "@/interfaces"
import { deleteMultipleFiles, uploadMultipleFiles } from "../utils/r2"
import { schemaValidationError } from "./../errors"
import Product from "./../models/products.model"
import pagination from "./../utils/pagination"

function getErrorDetails(error: unknown) {
  return {
    message:
      error instanceof Error
        ? error.message
        : "Unexpected product service error",
    stack:
      process.env.NODE_ENV === "production"
        ? null
        : error instanceof Error
          ? error.stack
          : null,
  }
}

async function deleteR2Files(keys: string[]) {
  if (!keys.length) return undefined

  try {
    const result = await deleteMultipleFiles(keys)
    if ("error" in result && result.error) return result.error.message
    if ("serverError" in result && result.serverError) {
      return result.serverError.message
    }
    return undefined
  } catch (error: unknown) {
    return getErrorDetails(error).message
  }
}

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  )
}

function toPlainImage(image: {
  url: string
  key: string
  alt?: string
  position?: number
  toObject?: () => Record<string, unknown>
}) {
  const plain =
    typeof image.toObject === "function"
      ? (image.toObject() as {
          url: string
          key: string
          alt?: string
        })
      : image

  return {
    url: plain.url,
    key: plain.key,
    alt: plain.alt ?? "",
  }
}

function orderImages<
  T extends { url: string; key: string; alt?: string; position?: number },
>(images: T[], reorderedUrls: string[]) {
  const positions = new Map(reorderedUrls.map((url, index) => [url, index]))

  return images
    .map((image, index) => ({
      ...toPlainImage(image),
      position: positions.get(image.url) ?? image.position ?? index,
    }))
    .sort((left, right) => left.position - right.position)
    .map((image, index) => ({ ...image, position: index }))
}

// Register new product
export const register = async ({
  body,
}: {
  body: ProductCreateInput & {
    images: { file: File; position: number; alt: string }[]
  }
}) => {
  let rootImages: {
    url: string
    alt: string
    position: number
    key: string
  }[] = []

  // Step 1: validate fields (skip file validation here)
  const validData = productSchemaZ.safeParse(body)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body!"),
    }
  }

  // Step 2: slug uniqueness (friendly check; unique index is the real guarantee)
  const existingProduct = await Product.findOne({
    slug: validData.data.slug,
  })

  console.log("Existing product check:", existingProduct)

  if (existingProduct) {
    return {
      error: {
        message: "Sorry! This product already exists.",
        fields: [
          {
            name: "slug",
            message: "Slug must be unique",
          },
        ],
      },
    }
  }

  try {
    // -------------------------------
    // Step 3: Upload Root Images
    // -------------------------------
    const rootUpload = await uploadMultipleFiles(
      validData.data.images,
      `products/${validData.data.slug}`
    )

    if (rootUpload.error) throw new Error(rootUpload?.error?.message)
    if (rootUpload.serverError)
      throw new Error(rootUpload?.serverError?.message)

    rootImages = rootUpload?.success?.data ?? []

    const imageObjects = rootImages.map((image) => ({
      ...image,
      alt: image.alt || validData.data.title,
    }))

    // -------------------------------
    // Step 5: Save in DB
    // -------------------------------
    const product = new Product({
      ...validData.data,
      images: imageObjects,
    })

    const docs = await product.save()

    return {
      success: {
        success: true,
        message: "Product created successfully",
        data: docs,
      },
    }
  } catch (error: unknown) {
    console.error("Error in register product:", error)
    // Rollback root images
    if (rootImages.length > 0) {
      const cleanupError = await deleteR2Files(
        rootImages.map((image) => image.key)
      )
      if (cleanupError) {
        console.error(
          "Unable to clean up uploaded product images:",
          cleanupError
        )
      }
    }
    // Handle duplicate-key race (two concurrent requests, same slug)
    if (isDuplicateKeyError(error)) {
      return {
        error: {
          message: "Sorry! This product already exists.",
          fields: [{ name: "slug", message: "Slug must be unique" }],
        },
      }
    }

    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Update general info (non-images)
export const updateProduct = async ({
  _id,
  data,
}: {
  _id: string
  data: unknown
}) => {
  // Validate ID
  const idValidation = mongoIdZ.safeParse({ _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }
  const validData = productDetailsZ.safeParse(data)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  try {
    // Validate product existence and slug uniqueness
    const product = await Product.findById(idValidation.data._id)
    if (!product) {
      return {
        error: {
          message: `Product not found!`,
        },
      }
    }

    const existingProduct = await Product.findOne({
      slug: validData.data.slug,
      _id: { $ne: product._id }, // exclude current product itself
    })

    if (existingProduct) {
      return {
        error: {
          message: "Sorry! This slug already used.",
          fields: [
            {
              name: "slug",
              message: "Slug must be unique",
            },
          ],
        },
      }
    }

    // Update fields
    updateProductFields(product, validData.data)

    const updated = await product.save()
    return {
      success: {
        success: true,
        message: "Product general info updated successfully!",
        data: updated,
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Update images
export const updateImages = async ({
  _id,
  data,
}: {
  _id: string
  data: IUpdateProductImage
}) => {
  const idValidation = mongoIdZ.safeParse({ _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }

  const validData = updateProductImagesZ.safeParse(data)

  if (!validData.success) {
    return {
      error: schemaValidationError(validData.error, "Invalid request body"),
    }
  }

  const uploadedImages: { url: string; key: string }[] = []
  let imagesToDelete: { url: string; key: string }[] = []
  try {
    const product = await Product.findById(idValidation.data._id)
    if (!product) return { error: { message: "Product not found!" } }

    /** Keep old files until the updated image list is saved successfully. */
    if (validData.data.deleteImageUrls.length) {
      imagesToDelete = product.images
        .filter((img: IImage) =>
          validData.data.deleteImageUrls.includes(img.url)
        )
        .map((image: IImage) => ({ url: image.url, key: image.key }))
      product.images = product.images.filter(
        (img: IImage) => !validData.data.deleteImageUrls.includes(img.url)
      )
    }

    /** Upload new images */
    if (validData.data.images.length) {
      const res = await uploadMultipleFiles(
        validData.data.images,
        `products/root/${product.slug}`
      )

      if (res.error) throw new Error(res?.error?.message)
      if (res.serverError) throw new Error(res?.serverError?.message)
      if (!res.success) throw new Error("Failed to upload images")

      const newImages = res.success?.data || []
      uploadedImages.push(...newImages)

      const existingImageSet = new Set(
        product.images.map((img: IImage) => img.url)
      )
      const uniqueNewImages = newImages.filter(
        (img) => !existingImageSet.has(img.url)
      )

      product.images.push(
        ...uniqueNewImages.map((img) => ({ ...img, alt: product.title }))
      )
    }

    const reorderedUrls = validData.data.reorderedImageUrls.filter(Boolean)

    if (reorderedUrls.length > 0 || product.images.length > 0) {
      product.images = orderImages(
        product.images,
        reorderedUrls
      ) as typeof product.images
    }

    product.markModified("images")
    const updated = await product.save()
    const cleanupWarning = await deleteR2Files(
      imagesToDelete.map((image) => image.key).filter(Boolean)
    )

    return {
      success: {
        success: true,
        message: "Main images updated successfully!",
        ...(cleanupWarning ? { warning: cleanupWarning } : {}),
        data: updated,
      },
    }
  } catch (error: unknown) {
    /** Rollback uploaded images */
    if (uploadedImages.length) {
      const cleanupError = await deleteR2Files(
        uploadedImages.map((img) => img.key)
      )
      if (cleanupError) {
        console.error(
          "Unable to clean up uploaded product images:",
          cleanupError
        )
      }
    }

    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Get all products
export const getProducts = async (queryParams: {
  page: number
  limit: number
  sortBy: string
  sortType: string
  search: string
  isActive: string
  priceRange?: { min: number; max: number }
}) => {
  const { sortBy, search, isActive, priceRange } = queryParams

  try {
    // Build query
    const query: mongoose.QueryFilter<IProduct> = {}

    if (priceRange) {
      query.price = {
        $gte: priceRange.min,
        $lte: priceRange.max,
      }
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ]

      if (mongoose.Types.ObjectId.isValid(queryParams.search)) {
        query.$or.push({
          _id: queryParams.search,
        })
      }
    }
    if (isActive === "true" || isActive === "false") {
      query.isActive = isActive === "true"
    }

    // Allowable sort fields
    const sortField = ["createdAt", "updatedAt", "title"].includes(sortBy)
      ? sortBy
      : "createdAt"
    const sortDirection =
      queryParams.sortType.toLocaleLowerCase() === "asc" ? 1 : -1

    // Fetch products
    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ [sortField]: sortDirection })
        .skip((queryParams.page - 1) * queryParams.limit)
        .limit(queryParams.limit)
        .exec(),
      Product.countDocuments(query),
    ])

    // Pagination
    const createPagination = pagination({
      page: queryParams.page,
      limit: queryParams.limit,
      total,
    })

    return {
      success: {
        success: true,
        message: "Products fetched successfully!",
        data: products,
        pagination: createPagination,
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Get product by ID
export const getProduct = async (_id: string) => {
  // Validate ID
  const idValidation = mongoIdZ.safeParse({ _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }

  try {
    // Check if product exists
    const product = await Product.findById(idValidation.data._id)

    if (!product) {
      return {
        error: {
          message: `Product not found!`,
        },
      }
    }

    return {
      success: {
        success: true,
        message: `Product fetched successfully!`,
        data: product,
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Get product by slug
export const getProductBySlug = async (slug: string) => {
  // Validate slug

  try {
    // Check if product exists
    const product = await Product.findOne({ slug })

    if (!product) {
      return {
        error: {
          message: `Product not found!`,
        },
      }
    }

    return {
      success: {
        success: true,
        message: `Product fetched successfully!`,
        data: product,
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Delete product
export const deleteProduct = async (_id: string) => {
  // Validate ID
  const idValidation = mongoIdZ.safeParse({ _id })
  if (!idValidation.success) {
    return { error: schemaValidationError(idValidation.error, "Invalid ID") }
  }

  try {
    const product = await Product.findById(idValidation.data._id)

    if (!product) {
      return {
        error: {
          message: `Product not found!`,
        },
      }
    }

    /** Delete product from DB */
    await product.deleteOne()
    const cleanupWarning = await deleteR2Files(
      product.images.map((image: IImage) => image.key).filter(Boolean)
    )

    // Response
    return {
      success: {
        success: true,
        message: "Product deleted successfully!",
        ...(cleanupWarning ? { warning: cleanupWarning } : {}),
      },
    }
  } catch (error: unknown) {
    return {
      serverError: {
        success: false,
        ...getErrorDetails(error),
      },
    }
  }
}

// Halper function
function updateProductFields(
  product: mongoose.HydratedDocument<IProduct>,
  data: ProductDetails
) {
  const updatableFields = [
    "title",
    "slug",
    "price",
    "prevPrice",
    "stock",
    "description",
    "isActive",
    "keyFeatures",
    "ingredients",
    "weight",
    "category",
  ] as const

  updatableFields.forEach((key) => {
    if (key in data) {
      product.set(key, data[key])
    }
  })
}
