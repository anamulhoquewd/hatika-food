import type { Context } from "hono"
import { productCategoryZ } from "@/validations"
import { badRequestError, serverError } from "../errors"
import { productService } from "../srevices"

export const register = async (c: Context) => {
  const formData = await c.req.formData()

  // Extract all fields from form data
  const title = formData.get("title") as string
  const slug = formData.get("slug") as string
  const description = formData.get("description") as string
  const isActive = formData.get("isActive") === "true"
  const stock = Number(formData.get("stock"))
  const price = Number(formData.get("price"))
  const prevPriceValue = formData.get("prevPrice")
  const prevPrice =
    typeof prevPriceValue === "string" && prevPriceValue.trim()
      ? Number(prevPriceValue)
      : undefined
  const keyFeatures = JSON.parse(
    (formData.get("keyFeatures") as string) ?? "[]"
  )
  const ingredients = JSON.parse(
    (formData.get("ingredients") as string) ?? "[]"
  )
  const category = productCategoryZ.safeParse(formData.get("category"))
  if (!category.success) {
    return badRequestError(c, { message: "Invalid product category" })
  }

  // Get main images
  const images = (formData.getAll("images") as File[]).map((file, index) => ({
    file,
    position: Number(formData.get(`images[${index}][position]`) ?? index),
    alt: (formData.get(`images[${index}][alt]`) as string) || title,
  }))

  // Prepare body for service
  const body = {
    keyFeatures,
    ingredients,
    title,
    slug,
    description,
    images,
    isActive,
    price,
    prevPrice,
    stock,
    weight: (formData.get("weight") as string) || undefined,
    category: category.data,
  }

  // Call service
  const response = await productService.register({
    body,
  })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 201)
}

export const getProduct = async (c: Context) => {
  const _id = c.req.param("productId") as string

  const response = await productService.getProduct(_id)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

export const getProductBySlug = async (c: Context) => {
  const slug = c.req.param("id") as string

  const response = await productService.getProductBySlug(slug)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// update general info
export const updateProduct = async (c: Context) => {
  const _id = c.req.param("productId")
  if (!_id) {
    return badRequestError(c, { message: "Product ID is required" })
  }

  try {
    // form-data
    const formData = await c.req.parseBody()

    const keyFeatures = formData["keyFeatures"]
      ? JSON.parse(formData["keyFeatures"] as string)
      : []
    const ingredients = formData["ingredients"]
      ? JSON.parse(formData["ingredients"] as string)
      : []

    const stock = Number(formData["stock"])
    const price = Number(formData["price"])
    const prevPriceValue = formData["prevPrice"]
    const prevPrice =
      typeof prevPriceValue === "string" && prevPriceValue.trim()
        ? Number(prevPriceValue)
        : undefined

    const data = {
      title: String(formData["title"] || ""),
      slug: String(formData["slug"] || ""),
      description: String(formData["description"] || ""),
      keyFeatures,
      ingredients,
      price,
      prevPrice,
      stock,
      isActive: formData["isActive"] === "true",
      weight: String(formData["weight"] || ""),
      category: String(formData["category"] || ""),
    }

    const response = await productService.updateProduct({
      _id,
      data,
    })

    if (response.error) {
      return badRequestError(c, response.error)
    }
    if (response.serverError) {
      return serverError(c, response.serverError)
    }

    return c.json(response.success, 200)
  } catch (error: unknown) {
    console.error("Update General Info Error:", error)
    return serverError(c, {
      message: error instanceof Error ? error.message : "Server error",
    })
  }
}

// Update main iamges
export const updateImages = async (c: Context) => {
  const _id = c.req.param("productId")
  if (!_id) return c.json({ message: "Product ID is required" }, 400)

  const formData = await c.req.formData()

  const images = (formData.getAll("images") as File[])
    .filter((file) => file && file.name)
    .map((file, index) => ({
      file,
      position: Number(formData.get(`images[${index}][position]`) ?? index),
      alt: (formData.get(`images[${index}][alt]`) as string) || "product-image",
    }))

  const deleteImageUrls = parseDeleteUrls(formData, "deleteImageUrl")
  const reorderedImageUrlsRaw = formData.get("reorderedImageUrls")
  const reorderedImageUrls = reorderedImageUrlsRaw
    ? JSON.parse(String(reorderedImageUrlsRaw))
    : []

  const response = await productService.updateImages({
    _id,
    data: { images, deleteImageUrls, reorderedImageUrls },
  })

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// Delete product
export const deleteProduct = async (c: Context) => {
  const _id = c.req.param("productId") as string

  const response = await productService.deleteProduct(_id)

  if (response.error) {
    return badRequestError(c, response.error)
  }

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

// // Get all products
export const getProducts = async (c: Context) => {
  const page = parseInt(c.req.query("page") as string, 10) || 1
  const limit = parseInt(c.req.query("limit") as string, 10) || 10
  const sortBy = c.req.query("sortBy") as string
  const sortType = c.req.query("sortType") as string
  const search = c.req.query("search") as string
  const isActive = c.req.query("isActive") as string

  // priceRange in format min-max, e.g., 100-500
  const minPriceQuery = c.req.query("minPrice")
  const maxPriceQuery = c.req.query("maxPrice")
  const priceRange =
    minPriceQuery !== undefined || maxPriceQuery !== undefined
      ? {
          min: parseInt(minPriceQuery ?? "", 10) || 0,
          max: parseInt(maxPriceQuery ?? "", 10) || Number.MAX_SAFE_INTEGER,
        }
      : undefined

  const response = await productService.getProducts({
    page,
    limit,
    sortBy,
    sortType,
    search,
    isActive,
    priceRange,
  })

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json(response.success, 200)
}

export function parseDeleteUrls(
  formData: FormData,
  key = "deleteImageUrl"
): string[] {
  const allValues = formData.getAll(key)

  if (allValues.length === 1) {
    const raw = allValues[0] as string
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      return [raw]
    }
  }

  return allValues.map((v) => v as string)
}
