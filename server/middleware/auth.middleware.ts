import { authenticationError } from "@/server/errors/index"
import type { Context, Next } from "hono"
import { deleteCookie, getSignedCookie } from "hono/cookie"
import { verify } from "hono/jwt"
import { User } from "../models/user.model"
import { configDotenv } from "dotenv"
configDotenv()

//  Check if user is authenticate
export const authenticate = async (c: Context, next: Next) => {
  try {
    const token = await getSignedCookie(
      c,
      process.env.COOKIE_SECRET as string,
      "accessToken"
    )
    console.log("accessToken cookie received:", Boolean(token))

    if (!token) {
      return authenticationError(c)
    }

    const payload = await verify(
      token,
      process.env.JWT_ACCESS_SECRET as string,
      "HS256"
    )
    if (!payload || typeof payload !== "object" || !payload._id) {
      deleteCookie(c, "accessToken", {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        domain:
          process.env.NODE_ENV === "production"
            ? (process.env.DOMAIN as string)
            : undefined,
      })

      return authenticationError(c, "Invalid token payload")
    }

    const user = await User.findById(payload._id)

    if (!user) {
      // Clear cookie using Hono's deleteCookie
      deleteCookie(c, "accessToken", {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        domain:
          process.env.NODE_ENV === "production"
            ? (process.env.DOMAIN as string)
            : undefined,
      })

      return authenticationError(c)
    }

    c.set("user", user)

    return next()
  } catch (error) {
    console.error("error: ", error)
    return authenticationError(c)
  }
}
