import { z } from "zod"

export const promptVolumesRunInputSchema = z.object({
  brandId: z.string().min(1),
  topic: z.string().min(1),
  locale: z.string().default("en-US"),
})

export const promptVolumesRunOutputSchema = z.object({
  jobId: z.string(),
  status: z.literal("queued"),
})

