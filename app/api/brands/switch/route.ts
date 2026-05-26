import { NextRequest } from "next/server"
import { z } from "zod"

import { canAccessBrand } from "@/lib/auth/authorization"
import { getCurrentUser } from "@/lib/auth/service"
import { db } from "@/lib/db"
import { fail, ok } from "@/lib/http/response"
import { withRequestContext } from "@/lib/with-request-context"

const switchBrandSchema = z.object({
  brandId: z.string().min(1),
})

export async function POST(request: NextRequest) {
  return withRequestContext(request, async () => {
    const user = await getCurrentUser()
    if (!user) {
      return fail({
        code: "UNAUTHORIZED",
        message: "Not signed in",
      })
    }

    let json: unknown
    try {
      json = await request.json()
    } catch {
      return fail({ code: "VALIDATION_ERROR", message: "Invalid JSON" })
    }

    const parsed = switchBrandSchema.safeParse(json)
    if (!parsed.success) {
      return fail({
        code: "VALIDATION_ERROR",
        message: "Invalid brand switch input",
      })
    }

    const allowed = await canAccessBrand(user.id, user.role, parsed.data.brandId)
    if (!allowed) {
      return fail({
        code: "BRAND_ACCESS_DENIED",
        message: "No access to this brand",
      })
    }

    await db.userPreference.upsert({
      where: { userId: user.id },
      update: { activeBrandId: parsed.data.brandId },
      create: {
        userId: user.id,
        activeBrandId: parsed.data.brandId,
      },
    })

    return ok({
      activeBrandId: parsed.data.brandId,
    })
  })
}

