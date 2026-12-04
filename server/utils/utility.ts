import { IUser } from "@/validations"
import { Context } from "hono"
import { setSignedCookie } from "hono/cookie"
import { sign } from "hono/jwt"

// Generate Access Token
export const generateAccessToken = async ({
  user,
  days = 30,
}: {
  user: IUser
  days?: number
}) => {
  const token = await sign(
    {
      _id: user._id,
      email: user.email,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * days,
      // exp: Math.floor(Date.now() / 1000) + 120, // 30s
    },
    process.env.JWT_ACCESS_SECRET as string
  )

  if (!token) {
    throw new Error("Token generation failed")
  }

  return token
}

export const setAuthCookie = async (
  c: Context,
  name: string,
  value: string,
  maxAgeSeconds: number
) => {
  // const origin = c.req.header("Origin") || "";

  // const domain = allowedOrigins.find((o) => origin.includes(o));

  return setSignedCookie(c, name, value, process.env.COOKIE_SECRET as string, {
    path: "/",
    domain: process.env.COOKIE_DOMAIN || undefined,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: maxAgeSeconds,
    expires: new Date(Date.now() + maxAgeSeconds * 1000),
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
  })
}
