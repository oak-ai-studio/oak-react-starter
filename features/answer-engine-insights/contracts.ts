import { z } from "zod"

export const answerEngineInsightsRunInputSchema = z.object({
  brandId: z.string().min(1),
  querySetId: z.string().min(1),
  engine: z.enum(["chatgpt", "gemini", "claude"]).optional(),
})

export const answerEngineInsightsRunOutputSchema = z.object({
  jobId: z.string(),
  status: z.literal("queued"),
})

