import { tool, type ToolSet } from "ai"
import { z } from "zod"

import type { AiRuntimeContext } from "@/lib/ai/context"

function buildSharedTools(context: AiRuntimeContext): ToolSet {
  return {
    getWorkspaceContext: tool({
      description: "Get the current brand workspace and operator context",
      inputSchema: z.object({}),
      execute: async () => {
        return {
          brandId: context.brandId,
          userId: context.userId,
          requestId: context.requestId,
          feature: context.feature,
        }
      },
    }),
  }
}

export function getFeatureTools(context: AiRuntimeContext): ToolSet {
  const sharedTools = buildSharedTools(context)

  switch (context.feature) {
    case "prompt_volumes":
      return {
        ...sharedTools,
      }
    case "answer_engine_insights":
      return {
        ...sharedTools,
      }
    case "agent_enhance":
      return {
        ...sharedTools,
      }
    default:
      return sharedTools
  }
}

