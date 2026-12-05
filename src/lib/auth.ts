import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "mh_admin_session";

const MIN_SECRET_LENGTH = 16;

function getRequiredSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return null;
  }
  return secret;
}

export function getAdminCredentials(): { username: string; password: string } | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!username || !password) {
    return null;
  }
  return { username, password };
}

export function isAdminConfigured(): boolean {
  return Boolean(getAdminCredentials() && getRequiredSecret());
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const creds = getAdminCredentials();
  if (!creds) return false;
  const userMatch = timingSafeCompare(username.trim(), creds.username);
  const passMatch = timingSafeCompare(password, creds.password);
  return userMatch && passMatch;
}

export function createSessionToken(username: string): string {
  const secret = getRequiredSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is not configured");
  }
  const payload = `${username}:${Date.now()}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getRequiredSecret();
  if (!token || !secret) return false;

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return false;
    const [username, timestampStr, signature] = parts;
    const timestamp = Number(timestampStr);
    if (!username || Number.isNaN(timestamp)) return false;

    // 7-day session expiration
    if (Date.now() - timestamp > 7 * 24 * 60 * 60 * 1000) {
      return false;
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${username}:${timestampStr}`)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf-8");
    const expBuf = Buffer.from(expected, "utf-8");
    if (sigBuf.length !== expBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
