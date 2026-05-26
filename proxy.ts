import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

const REQUEST_ID_HEADER = "x-request-id"
const SESSION_COOKIE_NAME = "oak_session"
const PROTECTED_PREFIX = "/"
const ADMIN_PREFIX = "/admin"
const LOGIN_PATH = "/login"

const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/health",
]

function isPublicPath(pathname: string) {
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/public/")
  ) {
    return true
  }

  return PUBLIC_PATHS.some((path) => pathname === path)
}

export function proxy(request: NextRequest) {
  const requestId =
    request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID()
  const pathname = request.nextUrl.pathname
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value)

  if (!isPublicPath(pathname)) {
    if (!hasSession) {
      const url = request.nextUrl.clone()
      url.pathname = LOGIN_PATH
      url.searchParams.set("next", pathname)
      return NextResponse.redirect(url)
    }
  }

  if (hasSession && pathname === LOGIN_PATH) {
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(REQUEST_ID_HEADER, requestId)
  requestHeaders.set("x-pathname", pathname)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  response.headers.set(REQUEST_ID_HEADER, requestId)

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}

