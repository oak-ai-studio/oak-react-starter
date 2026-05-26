import { NextRequest } from "next/server"

import { fail, ok } from "@/lib/http/response"
import { inMemoryJobQueue } from "@/lib/jobs/in-memory-job-queue"
import { withRequestContext } from "@/lib/with-request-context"

type RouteContext = {
  params: Promise<{ jobId: string }>
}

export async function GET(request: NextRequest, context: RouteContext) {
  return withRequestContext(request, async () => {
    const { jobId } = await context.params
    const job = inMemoryJobQueue.get(jobId)

    if (!job) {
      return fail({
        code: "JOB_NOT_FOUND",
        message: "Job not found",
      })
    }

    return ok(job)
  })
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withRequestContext(request, async () => {
    const { jobId } = await context.params
    const job = inMemoryJobQueue.cancel(jobId)

    if (!job) {
      return fail({
        code: "JOB_NOT_FOUND",
        message: "Job not found",
      })
    }

    return ok(job)
  })
}

