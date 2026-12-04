"use server"

import { cookies } from "next/headers"

export async function getCookie(name: "accessToken") {
  const cookieStore = await cookies()
  return cookieStore.get(name)?.value
}

export async function deleteCookie(data: { name: "accessToken" }) {
  const cookieStore = await cookies()
  cookieStore.set(data.name, "", {
    domain: process.env.COOKIE_DOMAIN || undefined,
    path: "/",
    maxAge: 0,
  })
}
