import { createAnthropic } from "@ai-sdk/anthropic"
import { createOpenAI } from "@ai-sdk/openai"

import { env } from "@/lib/env"

type ProviderModel = ReturnType<ReturnType<typeof createOpenAI>> | ReturnType<ReturnType<typeof createAnthropic>>

function resolveBaseUrlForProvider(provider: "openai" | "anthropic") {
  if (provider === "openai") {
    return env.OPENAI_BASE_URL || env.AI_BASE_URL || undefined
  }

  return env.ANTHROPIC_BASE_URL || env.AI_BASE_URL || undefined
}

export function resolveModel(): ProviderModel {
  if (env.AI_PROVIDER === "openai") {
    const openai = createOpenAI({
      apiKey: env.OPENAI_API_KEY,
      baseURL: resolveBaseUrlForProvider("openai"),
    })

    return openai(env.AI_MODEL_ID)
  }

  const anthropic = createAnthropic({
    apiKey: env.ANTHROPIC_API_KEY,
    baseURL: resolveBaseUrlForProvider("anthropic"),
  })

  return anthropic(env.AI_MODEL_ID)
}

