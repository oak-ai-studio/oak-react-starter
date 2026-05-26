import { NextRequest } from "next/server"

import { ok } from "@/lib/http/response"
import { signOutCurrentSession } from "@/lib/auth/service"
import { withRequestContext } from "@/lib/with-request-context"

export async function POST(request: NextRequest) {
  return withRequestContext(request, async () => {
    await signOutCurrentSession()
    return ok({ signedOut: true })
  })
}

