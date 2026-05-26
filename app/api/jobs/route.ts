import { NextRequest } from "next/server"

import { enqueueJobInputSchema } from "@/lib/contracts/jobs"
import { fail, ok } from "@/lib/http/response"
import { inMemoryJobQueue } from "@/lib/jobs/in-memory-job-queue"
import { withRequestContext } from "@/lib/with-request-context"

export async function POST(request: NextRequest) {
  return withRequestContext(request, async () => {
    let json: unknown

    try {
      json = await request.json()
    } catch {
      return fail({
        code: "VALIDATION_ERROR",
        message: "Request body must be valid JSON",
      })
    }

    const parsed = enqueueJobInputSchema.safeParse(json)
    if (!parsed.success) {
      return fail({
        code: "VALIDATION_ERROR",
        message: "Invalid job input",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      })
    }

    const job = inMemoryJobQueue.enqueue(parsed.data)
    return ok(job, { status: 202 })
  })
}

