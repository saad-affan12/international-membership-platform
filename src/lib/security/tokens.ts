import { createHash, randomBytes } from "node:crypto";

/**
 * Generates a cryptographically secure random token for sessions, email verification,
 * or password reset links. Only the SHA-256 hash is ever persisted to PostgreSQL.
 */
export function generateOpaqueToken(byteLength: number = 32): string {
  return randomBytes(byteLength).toString("hex");
}

/**
 * Hashes an opaque token with SHA-256 so raw tokens are never stored at rest.
 */
export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
