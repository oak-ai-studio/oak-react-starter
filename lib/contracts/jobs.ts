import { z } from "zod"

export const JOB_FEATURES = [
  "prompt_volumes",
  "answer_engine_insights",
  "agent_enhance",
] as const

export const jobFeatureSchema = z.enum(JOB_FEATURES)

export const JOB_STATUSES = [
  "queued",
  "running",
  "succeeded",
  "failed",
  "cancelled",
] as const

export const jobStatusSchema = z.enum(JOB_STATUSES)

export const enqueueJobInputSchema = z.object({
  feature: jobFeatureSchema,
  brandId: z.string().min(1),
  requestedByUserId: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
})

export const enqueueJobOutputSchema = z.object({
  jobId: z.string(),
  status: z.literal("queued"),
})

export const jobStatusOutputSchema = z.object({
  jobId: z.string(),
  feature: jobFeatureSchema,
  brandId: z.string(),
  status: jobStatusSchema,
  requestedByUserId: z.string(),
  createdAt: z.string(),
  startedAt: z.string().nullable(),
  finishedAt: z.string().nullable(),
  result: z.record(z.string(), z.unknown()).nullable(),
  error: z
    .object({
      code: z.string(),
      message: z.string(),
    })
    .nullable(),
})

export type EnqueueJobInput = z.infer<typeof enqueueJobInputSchema>
export type EnqueueJobOutput = z.infer<typeof enqueueJobOutputSchema>
export type JobStatusOutput = z.infer<typeof jobStatusOutputSchema>

