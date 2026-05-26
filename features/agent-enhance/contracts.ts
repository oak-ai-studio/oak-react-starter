import { z } from "zod"

export const agentEnhanceRunInputSchema = z.object({
  brandId: z.string().min(1),
  targetUrl: z.string().url(),
  objective: z.string().min(1),
})

export const agentEnhanceRunOutputSchema = z.object({
  jobId: z.string(),
  status: z.literal("queued"),
})

