import type { Context } from "hono"
import { badRequestError, serverError } from "../errors"
import { heroService } from "../srevices"

export async function getSettings(c: Context) {
  const response = await heroService.getHeroSettings()

  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json({ success: true, data: response.success }, 200)
}

export async function updateSettings(c: Context) {
  let body: unknown
  try {
    body = await c.req.json()
  } catch {
    return badRequestError(c, { message: "Request body must be valid JSON" })
  }

  const response = await heroService.updateHeroSettings(body)

  if (response.error) {
    return badRequestError(c, response.error)
  }
  if (response.serverError) {
    return serverError(c, response.serverError)
  }

  return c.json({ success: true, data: response.success }, 200)
}
