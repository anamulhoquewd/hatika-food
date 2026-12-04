import { badRequestError, serverError } from "@/server/errors"
import { messageService } from "@/server/srevices"
import type { Context } from "hono"

export const createMessage = async (c: Context) => {
  const body = await c.req.json()
  const response = await messageService.register(body)

  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }

  if (!("success" in response) || !response.success) {
    return serverError(c, { message: "Failed to create message" })
  }

  return c.json(response.success, 201)
}

export const getMessages = async (c: Context) => {
  const page = Number.parseInt(c.req.query("page") ?? "1", 10)
  const limit = Number.parseInt(c.req.query("limit") ?? "100", 10)
  const sortBy = c.req.query("sortBy") as string
  const sortType = c.req.query("sortType") as string
  const search = c.req.query("search") as string
  const response = await messageService.getMessages({
    page,
    limit,
    sortBy,
    sortType,
    search,
  })

  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if (!("data" in response)) {
    return serverError(c, { message: "Failed to fetch messages" })
  }

  return c.json(
    {
      success: true,
      message: "Messages fetched successfully",
      data: response.data,
      pagination: response.pagination,
    },
    200
  )
}

export const updateMessage = async (c: Context) => {
  const body = await c.req.json()
  const response = await messageService.updateMessage(
    { id: c.req.param("messageId") ?? "", body }
  )

  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }

  if (!("success" in response) || !response.success) {
    return serverError(c, { message: "Failed to update message" })
  }
  return c.json(response.success, 200)
}

export const deleteMessage = async (c: Context) => {
  const response = await messageService.deleteMessage(
    c.req.param("messageId") ?? ""
  )
  if ("serverError" in response && response.serverError) {
    return serverError(c, response.serverError)
  }
  if ("error" in response && response.error) {
    return badRequestError(c, response.error)
  }
  if ("notFound" in response) {
    return c.json({ success: false, message: "বার্তা পাওয়া যায়নি।" }, 404)
  }
  if (!("success" in response)) {
    return serverError(c, { message: "Failed to delete message" })
  }

  return c.json(
    { success: true, message: "Message deleted successfully", data: null },
    200
  )
}
