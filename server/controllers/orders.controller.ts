import type { Context } from "hono"
import { badRequestError, conflictError, serverError } from "@/server/errors"
import { orderService } from "@/server/srevices"

export const createOrder = async (c: Context) => {
  const body = await c.req.json()
  const response = await orderService.createOrder(body)

  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("conflict" in response && response.conflict) {
    return conflictError(c, response.conflict)
  }
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }

  if (!("success" in response) || !response.success) {
    return serverError(c, { message: "Failed to create order" })
  }

  return c.json(response.success, 201)
}

export const trackOrder = async (c: Context) => {
  const trackingId = c.req.param("trackingId")
  if (!trackingId) {
    return c.json({ success: false, message: "ট্র্যাকিং আইডি লিখুন।" }, 400)
  }
  const response = await orderService.trackOrder(trackingId)

  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if (!response.data) {
    return c.json(
      {
        success: false,
        message: "এই ট্র্যাকিং আইডিতে কোনো অর্ডার পাওয়া যায়নি।",
      },
      404
    )
  }

  return c.json({ success: true, data: response.data }, 200)
}

export const getOrders = async (c: Context) => {
  const page = Number.parseInt(c.req.query("page") ?? "1", 10)
  const limit = Number.parseInt(c.req.query("limit") ?? "100", 10)
  const status = c.req.query("status")
  const search = c.req.query("search")
  const response = await orderService.getOrders({
    page,
    limit,
    status,
    search,
  })

  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if (!("data" in response)) {
    return serverError(c, { message: "Failed to fetch orders" })
  }

  return c.json(
    {
      success: true,
      message: "Orders fetched successfully",
      data: response.data,
      pagination: response.pagination,
    },
    200
  )
}

export const getOrderById = async (c: Context) => {
  const response = await orderService.getOrderById(c.req.param("orderId") ?? "")
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("notFound" in response) {
    return c.json({ success: false, message: "অর্ডারটি পাওয়া যায়নি।" }, 404)
  }
  if (!("data" in response)) {
    return serverError(c, { message: "Failed to fetch order" })
  }

  return c.json({ success: true, data: response.data }, 200)
}

export const updateOrderStatus = async (c: Context) => {
  const body: unknown = await c.req.json().catch(() => null)
  const status =
    typeof body === "object" && body !== null && "status" in body
      ? body.status
      : undefined
  const response = await orderService.updateOrderStatus(
    c.req.param("orderId") ?? "",
    status
  )
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("notFound" in response) {
    return c.json({ success: false, message: "অর্ডারটি পাওয়া যায়নি।" }, 404)
  }
  if (!("data" in response)) {
    return serverError(c, { message: "Failed to update order" })
  }

  return c.json(
    {
      success: true,
      message: "Order status updated successfully",
      data: response.data,
    },
    200
  )
}

export const deleteOrder = async (c: Context) => {
  const response = await orderService.deleteOrder(c.req.param("orderId") ?? "")
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("notFound" in response) {
    return c.json({ success: false, message: "অর্ডারটি পাওয়া যায়নি।" }, 404)
  }
  if (!("success" in response)) {
    return serverError(c, { message: "Failed to delete order" })
  }

  return c.json(
    { success: true, message: "Order deleted successfully", data: null },
    200
  )
}
