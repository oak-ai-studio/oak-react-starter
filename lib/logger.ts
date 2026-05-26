import pino from "pino"

import { env } from "@/lib/env"
import { getRequestContext } from "@/lib/request-context"

const isDevelopment = env.NODE_ENV === "development"

export const logger = pino({
  level: env.LOG_LEVEL,
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level(label) {
      return { level: label }
    },
  },
  transport: isDevelopment
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          singleLine: true,
        },
      }
    : undefined,
})

export function getLogger(bindings: Record<string, unknown> = {}) {
  const context = getRequestContext()

  if (!context) {
    return logger.child(bindings)
  }

  return logger.child({
    requestId: context.requestId,
    brandId: context.brandId,
    userId: context.userId,
    ...bindings,
  })
}

