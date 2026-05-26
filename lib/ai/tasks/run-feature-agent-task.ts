import { z } from "zod"

import { aiRuntimeContextSchema } from "@/lib/ai/context"
import { createFeatureAgent } from "@/lib/ai/runtime"
import { getLogger } from "@/lib/logger"

const runFeatureAgentTaskInputSchema = z.object({
  context: aiRuntimeContextSchema,
  prompt: z.string().min(1),
})

export type RunFeatureAgentTaskInput = z.infer<typeof runFeatureAgentTaskInputSchema>

export async function runFeatureAgentTask(input: RunFeatureAgentTaskInput) {
  const parsed = runFeatureAgentTaskInputSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error("Invalid AI task input")
  }

  const { context, prompt } = parsed.data
  const log = getLogger({ scope: "ai-task", feature: context.feature })
  const agent = createFeatureAgent(context)

  log.info("Starting AI task execution")

  const result = await agent.generate({
    prompt,
  })

  log.info(
    {
      finishReason: result.finishReason,
      totalTokens: result.totalUsage.totalTokens,
    },
    "AI task execution finished",
  )

  return {
    text: result.text,
    finishReason: result.finishReason,
    usage: result.totalUsage,
  }
}

