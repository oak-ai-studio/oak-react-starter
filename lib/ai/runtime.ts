import { ToolLoopAgent, stepCountIs } from "ai"

import type { AiRuntimeContext } from "@/lib/ai/context"
import { env } from "@/lib/env"
import { getLogger } from "@/lib/logger"
import { buildBaseSystemPrompt } from "@/lib/ai/prompts/system"
import { resolveModel } from "@/lib/ai/provider"
import { getFeatureTools } from "@/lib/ai/tools/registry"

export function createFeatureAgent(context: AiRuntimeContext) {
  const log = getLogger({ scope: "ai-runtime", feature: context.feature })

  const agent = new ToolLoopAgent({
    model: resolveModel(),
    instructions: buildBaseSystemPrompt(context),
    tools: getFeatureTools(context),
    stopWhen: stepCountIs(12),
    onStepFinish(event) {
      log.info(
        {
          response: {
            id: event.response.id,
          },
          finishReason: event.finishReason,
          provider: env.AI_PROVIDER,
          model: env.AI_MODEL_ID,
        },
        "AI step finished",
      )
    },
  })

  return agent
}
