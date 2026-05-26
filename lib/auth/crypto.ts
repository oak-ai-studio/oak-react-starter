import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto"

const SCRYPT_KEYLEN = 64

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex")
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex")
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHex] = storedHash.split(":")
  if (!salt || !expectedHex) return false

  const actualHex = scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex")
  const actual = Buffer.from(actualHex, "hex")
  const expected = Buffer.from(expectedHex, "hex")

  if (actual.length !== expected.length) return false
  return timingSafeEqual(actual, expected)
}

export function createSessionToken() {
  return randomBytes(32).toString("hex")
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

