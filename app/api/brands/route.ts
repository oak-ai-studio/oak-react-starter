import { NextRequest } from "next/server"

import { getAccessibleBrandIds } from "@/lib/auth/authorization"
import { getCurrentUser } from "@/lib/auth/service"
import { db } from "@/lib/db"
import { fail, ok } from "@/lib/http/response"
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

    const brandIds = await getAccessibleBrandIds(user.id, user.role)
    const brands =
      brandIds.length === 0
        ? []
        : await db.brand.findMany({
            where: { id: { in: brandIds } },
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              name: true,
              slug: true,
            },
          })

    return ok({
      brands,
      activeBrandId: user.preference?.activeBrandId ?? null,
    })
  })
}

