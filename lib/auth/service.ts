import { cookies } from "next/headers"

import { db } from "@/lib/db"
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth/crypto"
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/constants"
import { getCurrentSession } from "@/lib/auth/session"

export async function signInWithPassword(input: {
  email: string
  password: string
}) {
  const user = await db.user.findUnique({
    where: { email: input.email.toLowerCase() },
  })

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    return null
  }
  if (user.status !== "ACTIVE") {
    return null
  }

  const token = createSessionToken()
  const tokenHash = hashSessionToken(token)
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000)

  await db.userSession.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  })

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  })

  return user
}

export async function signOutCurrentSession() {
  const session = await getCurrentSession()
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (token) {
    await db.userSession.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    })
  } else if (session) {
    await db.userSession.delete({
      where: { tokenHash: session.tokenHash },
    })
  }

  cookieStore.delete(SESSION_COOKIE_NAME)
}

export async function getCurrentUser() {
  const session = await getCurrentSession()
  return session?.user ?? null
}

export async function seedPasswordHash(password: string) {
  return hashPassword(password)
}
