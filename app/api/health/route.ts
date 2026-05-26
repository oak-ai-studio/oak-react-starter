import { NextResponse, type NextRequest } from "next/server"

import { env } from "@/lib/env"
import { getLogger } from "@/lib/logger"
import { getRequestContext } from "@/lib/request-context"
import { withRequestContext } from "@/lib/with-request-context"

export function GET(request: NextRequest) {
  return withRequestContext(request, () => {
    const context = getRequestContext()
    const log = getLogger({ scope: "health" })

    log.info("Health check request received")

    return NextResponse.json({
      ok: true,
      requestId: context?.requestId ?? null,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    })
  })
}

