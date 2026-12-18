import "server-only";

import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const COOKIE_NAME = "impression_reviewer";
export const SESSION_DURATION = 30 * 24 * 60 * 60;

function getSecret(): string {
  const secret = process.env.REVIEWER_SESSION_SECRET;
  if (!secret) throw new Error("Missing reviewer session secret.");
  return secret;
}

function signSession(payload: string): string {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

export function createReviewerSession(): string {
  const sessionId = randomBytes(32).toString("hex");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION;
  const payload = `${sessionId}.${expiresAt}`;

  return `${payload}.${signSession(payload)}`;
}

export function verifyReviewerSession(
  token: string | undefined
): string | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [sessionId, expiry, signature] = parts;

  if (!/^[a-f0-9]{64}$/.test(sessionId)) return null;
  if (!/^\d+$/.test(expiry)) return null;
  if (!/^[a-f0-9]{64}$/.test(signature)) return null;

  const expiresAt = Number(expiry);
  const now = Math.floor(Date.now() / 1000);

  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) return null;
  if (expiresAt > now + SESSION_DURATION) return null;

  const payload = `${sessionId}.${expiry}`;
  const expected = signSession(payload);

  if (!timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
  )) {
    return null;
  }

  return sessionId;
}
