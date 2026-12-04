import { NextResponse, type NextRequest } from "next/server"

// Add new unauthenticated page roots here; nested pages inherit the same access.
const PUBLIC_ROUTES = [
  "/",
  "/auth/sign-in",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/products",
  "/checkout",
  "/track-order",
  "/about",
  "/contact",
]

// Add every page root that requires a signed-in user here.
const PRIVATE_ROUTES = ["/admin"]

function matchesRoute(pathname: string, route: string) {
  if (route === "/") {
    return pathname === route
  }

  return pathname === route || pathname.startsWith(`${route}/`)
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    matchesRoute(pathname, route)
  )
  const isPrivateRoute = PRIVATE_ROUTES.some((route) =>
    matchesRoute(pathname, route)
  )
  const routeAccess = isPrivateRoute
    ? "private"
    : isPublicRoute
      ? "public"
      : "unlisted"

  if (routeAccess !== "private") {
    return NextResponse.next()
  }

  if (!request.cookies.has("accessToken")) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
