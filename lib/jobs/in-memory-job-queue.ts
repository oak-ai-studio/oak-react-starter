import { randomUUID } from "node:crypto"

import {
  type EnqueueJobInput,
  type JobStatusOutput,
} from "@/lib/contracts/jobs"

class InMemoryJobQueue {
  private jobs = new Map<string, JobStatusOutput>()

  enqueue(input: EnqueueJobInput) {
    const jobId = randomUUID()
    const now = new Date().toISOString()

    const job: JobStatusOutput = {
      jobId,
      feature: input.feature,
      brandId: input.brandId,
      status: "queued",
      requestedByUserId: input.requestedByUserId,
      createdAt: now,
      startedAt: null,
      finishedAt: null,
      result: null,
      error: null,
    }

    this.jobs.set(jobId, job)
    return { jobId, status: "queued" as const }
  }

  get(jobId: string) {
    return this.jobs.get(jobId) ?? null
  }

  listByBrand(brandId: string) {
    return Array.from(this.jobs.values()).filter((job) => job.brandId === brandId)
  }

  markRunning(jobId: string) {
    const current = this.jobs.get(jobId)
    if (!current) return null

    const updated: JobStatusOutput = {
      ...current,
      status: "running",
      startedAt: new Date().toISOString(),
    }

    this.jobs.set(jobId, updated)
    return updated
  }

  markSucceeded(jobId: string, result: Record<string, unknown>) {
    const current = this.jobs.get(jobId)
    if (!current) return null

    const updated: JobStatusOutput = {
      ...current,
      status: "succeeded",
      finishedAt: new Date().toISOString(),
      result,
      error: null,
    }

    this.jobs.set(jobId, updated)
    return updated
  }

  markFailed(jobId: string, error: { code: string; message: string }) {
    const current = this.jobs.get(jobId)
    if (!current) return null

    const updated: JobStatusOutput = {
      ...current,
      status: "failed",
      finishedAt: new Date().toISOString(),
      error,
    }

    this.jobs.set(jobId, updated)
    return updated
  }

  cancel(jobId: string) {
    const current = this.jobs.get(jobId)
    if (!current) return null

    if (
      current.status === "succeeded" ||
      current.status === "failed" ||
      current.status === "cancelled"
    ) {
      return current
    }

    const updated: JobStatusOutput = {
      ...current,
      status: "cancelled",
      finishedAt: new Date().toISOString(),
    }

    this.jobs.set(jobId, updated)
    return updated
  }
}

export const inMemoryJobQueue = new InMemoryJobQueue()

