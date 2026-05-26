import { NextResponse } from "next/server"

import type { ApiErrorInput, ApiResponse } from "@/lib/contracts/api-response"
import { getHttpStatusForErrorCode } from "@/lib/contracts/error-codes"
import { getRequestContext } from "@/lib/request-context"

function makeMeta() {
  const context = getRequestContext()

  return {
    requestId: context?.requestId ?? crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...(context?.brandId ? { brandId: context.brandId } : {}),
  }
}

export function ok<TData>(data: TData, init?: ResponseInit) {
  const body: ApiResponse<TData> = {
    ok: true,
    data,
    meta: makeMeta(),
  }

  return NextResponse.json(body, { status: 200, ...init })
}

export function fail(error: ApiErrorInput, init?: ResponseInit) {
  const status = getHttpStatusForErrorCode(error.code)
  const body: ApiResponse<never> = {
    ok: false,
    error,
    meta: makeMeta(),
  }

  return NextResponse.json(body, { status, ...init })
}

