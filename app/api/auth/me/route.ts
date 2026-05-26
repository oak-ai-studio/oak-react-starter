import { NextRequest } from "next/server"

import { fail, ok } from "@/lib/http/response"
import { getCurrentUser } from "@/lib/auth/service"
import { withRequestContext } from "@/lib/with-request-context"

export async function GET(request: NextRequest) {
  return withRequestContext(request, async () => {
    const user = await getCurrentUser()
    if (!user) {
      return fail({
        code: "UNAUTHORIZED",
        message: "Not signed in",
      })
    }

    return ok({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })
  })
}

