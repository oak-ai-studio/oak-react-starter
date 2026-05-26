import { cookies } from "next/headers"

import { db } from "@/lib/db"
import { hashSessionToken } from "@/lib/auth/crypto"
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants"

export async function getCurrentSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null

  const tokenHash = hashSessionToken(token)
  const session = await db.userSession.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          preference: true,
        },
      },
    },
  })

  if (!session) return null
  if (session.expiresAt <= new Date()) return null
  if (session.user.status !== "ACTIVE") return null

  return session
}
