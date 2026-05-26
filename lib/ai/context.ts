import { z } from "zod"

export const aiRuntimeContextSchema = z.object({
  brandId: z.string().min(1),
  userId: z.string().min(1),
  requestId: z.string().min(1),
  feature: z.enum([
    "prompt_volumes",
    "answer_engine_insights",
    "agent_enhance",
  ]),
})

export type AiRuntimeContext = z.infer<typeof aiRuntimeContextSchema>

