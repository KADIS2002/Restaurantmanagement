import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"

export const ADMIN_SESSION_COOKIE = "soof_admin_session"
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8

function secureEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "Admin@123"
}

export function verifyAdminPassword(password: unknown) {
  const expected = process.env.ADMIN_PASSWORD || "Admin@123"
  return typeof password === "string" && secureEqual(password, expected)
}

export function createAdminSession() {
  const issuedAt = Math.floor(Date.now() / 1000).toString()
  const signature = createHmac("sha256", sessionSecret()).update(issuedAt).digest("base64url")
  return `${issuedAt}.${signature}`
}

export function isValidAdminSession(session: string | undefined) {
  if (!session) return false
  const [issuedAt, signature, extra] = session.split(".")
  if (!issuedAt || !signature || extra) return false

  const timestamp = Number(issuedAt)
  const now = Math.floor(Date.now() / 1000)
  if (!Number.isSafeInteger(timestamp) || timestamp > now || now - timestamp > SESSION_MAX_AGE_SECONDS) {
    return false
  }

  const expected = createHmac("sha256", sessionSecret()).update(issuedAt).digest("base64url")
  return secureEqual(signature, expected)
}

export const ADMIN_SESSION_MAX_AGE = SESSION_MAX_AGE_SECONDS
