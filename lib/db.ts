import { PrismaClient } from "@prisma/client"

import { env } from "@/lib/env"

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: env.DATABASE_URL,
    },
  },
  log:
    env.NODE_ENV === "development"
      ? ["query", "info", "warn", "error"]
      : ["warn", "error"],
})

export const db = prisma
