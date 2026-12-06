import { orderStatuses, type OrderStatus } from "@/lib/orders"
import { schemaValidationError } from "@/server/errors"
import Order from "@/server/models/orders.model"
import Product from "@/server/models/products.model"
import pagination from "@/server/utils/pagination"
import { orderCreateZ, type OrderCreateInput } from "@/validations"
import dotenv from "dotenv"
import mongoose, { type InferSchemaType } from "mongoose"
import { randomBytes } from "node:crypto"
import { transporter } from "../config/email"
dotenv.config()

type ReservedStock = { productId: string; quantity: number }

class StockConflictError extends Error {}
class PriceConflictError extends Error {}

function conflict(message: string) {
  return { conflict: { message } }
}

function createTrackingId() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "")
  const suffix = randomBytes(12).toString("hex").toUpperCase()
  return `TIL-${date}-${suffix}`
}

function createOrderNumber() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "")
  const suffix = randomBytes(6).toString("hex").toUpperCase()
  return `ORD-${date}-${suffix}`
}

async function restoreStock(reserved: ReservedStock[]) {
  const results = await Promise.allSettled(
    reserved.map(({ productId, quantity }) =>
      Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })
    )
  )

  const failedRollback = results.find(
    (result) =>
      result.status === "rejected" ||
      result.value.matchedCount !== 1 ||
      result.value.modifiedCount !== 1
  )

  if (failedRollback) {
    throw new Error("Failed to restore reserved product stock")
  }
}

export const createOrder = async (body: unknown) => {
  const validation = orderCreateZ.safeParse(body)
  if (!validation.success) {
    return {
      error: schemaValidationError(validation.error, "Invalid order details"),
    }
  }

  const orderData: OrderCreateInput = validation.data
  const reserved: ReservedStock[] = []

  try {
    const productIds = orderData.items.map((item) => item.productId)
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    })
    const productsById = new Map(
      products.map((product) => [product._id.toString(), product])
    )

    if (productsById.size !== orderData.items.length) {
      return conflict("এক বা একাধিক পণ্য আর পাওয়া যাচ্ছে না।")
    }

    const orderItems = orderData.items.map((item) => {
      const product = productsById.get(item.productId)
      if (!product || product.stock < item.quantity) {
        throw new StockConflictError("এক বা একাধিক পণ্যের পর্যাপ্ত স্টক নেই।")
      }
      if (product.price !== item.expectedPrice) {
        throw new PriceConflictError(
          `${product.title}-এর দাম পরিবর্তিত হয়েছে। পণ্যটি আবার কার্টে যোগ করুন।`
        )
      }

      return {
        productId: product._id,
        title: product.title,
        image: product.images[0]?.url ?? "",
        price: product.price,
        quantity: item.quantity,
      }
    })

    for (const item of orderData.items) {
      const product = productsById.get(item.productId)
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      )

      if (!updatedProduct) {
        throw new StockConflictError(
          `${product?.title ?? "একটি পণ্য"}-এর স্টক পরিবর্তিত হয়েছে।`
        )
      }
      reserved.push(item)
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
    const deliveryFee =
      subtotal >=
      parseInt(process.env.NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD as string)
        ? 0
        : orderData.district === "Inside Dhaka" ||
            orderData.district === "ঢাকা"
          ? 60
          : 120
    const order = await Order.create({
      orderNumber: createOrderNumber(),
      trackingId: createTrackingId(),
      customer: {
        name: orderData.name,
        phone: orderData.phone,
        email: orderData.email,
      },
      address: orderData.address,
      district: orderData.district,
      note: orderData.note,
      items: orderItems,
      paymentMethod: orderData.paymentMethod,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
    })

    // send mail to admin for new order
    // Send Email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "New Order Received",
      text: `Hello Admin,\n\nA new order has been created with the following details:\n\nOrder Number: ${order.orderNumber}\nTracking ID: ${order.trackingId}\nCustomer Name: ${order.customer.name}\nCustomer Phone: ${order.customer.phone}\nCustomer Email: ${order.customer.email ?? "N/A"}\nAddress: ${order.address}\nDelivery Area: ${order.district}\nNote: ${order.note ?? "N/A"}\nPayment Method: ${order.paymentMethod}\nSubtotal: ${order.subtotal}\nDelivery Fee: ${order.deliveryFee}\nTotal: ${order.total}\n\nBest regards,\nYour HATIKA E-commerce App`,
    }

    if (orderData.email) {
      mailOptions.to = orderData.email
      mailOptions.subject = "Your Order Confirmation"
      mailOptions.text = `Hello ${order.customer.name},\n\nThank you for your order! Here are the details of your order:\n\nOrder Number: ${order.orderNumber}\nTracking ID: ${order.trackingId}\nAddress: ${order.address}\nDelivery Area: ${order.district}\nNote: ${order.note ?? "N/A"}\nPayment Method: ${order.paymentMethod}\nSubtotal: ${order.subtotal}\nDelivery Fee: ${order.deliveryFee}\nTotal: ${order.total}\n\nYou can track your order using the tracking ID provided above.\n\nBest regards,\nHATIKA E-commerce Team`
    }

    await transporter.sendMail(mailOptions)

    return {
      success: {
        success: true,
        message: "Order created successfully",
        data: order,
      },
    }
  } catch (error) {
    try {
      await restoreStock(reserved)
    } catch (rollbackError) {
      console.error("Order stock rollback failed:", rollbackError)
      return {
        serverError: {
          message: "Order failed and reserved stock could not be restored",
        },
      }
    }

    if (
      error instanceof StockConflictError ||
      error instanceof PriceConflictError
    ) {
      return conflict(error.message)
    }

    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Failed to create order",
      },
    }
  }
}

export const getOrders = async ({
  page,
  limit,
  status,
  search,
}: {
  page: number
  limit: number
  status?: string
  search?: string
}) => {
  try {
    const query: mongoose.QueryFilter<InferSchemaType<typeof Order.schema>> = {}
    if (status && orderStatuses.includes(status as OrderStatus)) {
      query.status = status
    }

    const normalizedSearch = search?.trim().slice(0, 100)
    if (normalizedSearch) {
      const escapedSearch = normalizedSearch.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      )
      const phoneSearch = normalizedSearch.replace(/\D/g, "")
      query.$or = [
        { orderNumber: { $regex: escapedSearch, $options: "i" } },
        { trackingId: { $regex: escapedSearch, $options: "i" } },
        { "customer.phone": { $regex: phoneSearch || escapedSearch } },
      ]
    }

    const safePage = Number.isInteger(page) && page > 0 ? page : 1
    const safeLimit = Number.isInteger(limit)
      ? Math.min(Math.max(limit, 1), 100)
      : 100
    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      Order.countDocuments(query),
    ])

    return {
      data: orders,
      pagination: pagination({
        page: safePage,
        limit: safeLimit,
        total,
      }),
    }
  } catch (error) {
    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Unable to fetch orders",
      },
    }
  }
}

export const getOrderById = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: { message: "অর্ডার আইডি সঠিক নয়।" } }
  }

  try {
    const order = await Order.findById(id).lean()
    if (!order) return { notFound: true as const }
    return { data: order }
  } catch (error) {
    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Unable to fetch order",
      },
    }
  }
}

export const updateOrderStatus = async (id: string, value: unknown) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: { message: "অর্ডার আইডি সঠিক নয়।" } }
  }
  if (
    typeof value !== "string" ||
    !orderStatuses.includes(value as OrderStatus)
  ) {
    return { error: { message: "অর্ডারের স্ট্যাটাস সঠিক নয়।" } }
  }

  try {
    const order = await Order.findByIdAndUpdate(
      id,
      { $set: { status: value } },
      { new: true, runValidators: true }
    ).lean()
    if (!order) return { notFound: true as const }
    return { data: order }
  } catch (error) {
    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Unable to update order",
      },
    }
  }
}

export const deleteOrder = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: { message: "অর্ডার আইডি সঠিক নয়।" } }
  }

  try {
    const result = await Order.findByIdAndDelete(id)
    if (!result) return { notFound: true as const }
    return { success: true as const }
  } catch (error) {
    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Unable to delete order",
      },
    }
  }
}

export const trackOrder = async (trackingId: string) => {
  try {
    const normalizedTrackingId = trackingId.trim().toUpperCase()
    if (normalizedTrackingId.length > 40) return { data: null }
    const order = await Order.findOne(
      { trackingId: normalizedTrackingId },
      { trackingId: 1, status: 1, createdAt: 1 }
    ).lean()

    if (!order) return { data: null }

    return {
      data: {
        trackingId: order.trackingId ?? normalizedTrackingId,
        status: order.status,
        createdAt: order.createdAt,
      },
    }
  } catch (error) {
    return {
      serverError: {
        message:
          error instanceof Error ? error.message : "Unable to track order",
      },
    }
  }
}
