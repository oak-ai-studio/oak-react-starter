import type { NextRequest } from "next/server"

import { runWithRequestContext } from "@/lib/request-context"

const REQUEST_ID_HEADER = "x-request-id"
const BRAND_ID_HEADER = "x-brand-id"
const USER_ID_HEADER = "x-user-id"

export function withRequestContext<T>(
  request: NextRequest,
  callback: () => T,
): T {
  const requestId =
    request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID()
  const brandId = request.headers.get(BRAND_ID_HEADER) ?? undefined
  const userId = request.headers.get(USER_ID_HEADER) ?? undefined

  return runWithRequestContext(
    {
      requestId,
      brandId,
      userId,
    },
    callback,
  )
}

