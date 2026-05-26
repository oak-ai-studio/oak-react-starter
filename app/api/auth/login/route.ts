import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"

import { fail, ok } from "@/lib/http/response"
import { signInWithPassword } from "@/lib/auth/service"
import { withRequestContext } from "@/lib/with-request-context"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  return withRequestContext(request, async () => {
    let json: unknown
    try {
      json = await request.json()
    } catch {
      return fail({ code: "VALIDATION_ERROR", message: "Invalid JSON" })
    }

    const parsed = loginSchema.safeParse(json)
    if (!parsed.success) {
      return fail({
        code: "VALIDATION_ERROR",
        message: "Invalid credentials payload",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      })
    }

    const user = await signInWithPassword(parsed.data)
    if (!user) {
      return fail({
        code: "UNAUTHORIZED",
        message: "Invalid email or password",
      })
    }

    return ok({
      userId: user.id,
      email: user.email,
      role: user.role,
    })
  })
}

