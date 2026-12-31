import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "elevate_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  username: string;
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET must be set in production.");
  }
  return "elevate-local-dev-secret-change-in-production";
}

function getConfiguredCredentials(): { username: string; password: string } | null {
  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envPass = process.env.ADMIN_PASSWORD;

  if (envUser && envPass) {
    return { username: envUser, password: envPass };
  }

  if (process.env.NODE_ENV !== "production") {
    return { username: "admin", password: "admin" };
  }

  return null;
}

/**
 * Sessions are signed with the secret *and* the current login, so changing the
 * username or password signs everyone out. Null when no login is configured.
 */
function getSigningKey(): Buffer | null {
  const creds = getConfiguredCredentials();
  if (!creds) return null;
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(JSON.stringify([creds.username, creds.password]))
    .digest();
}

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyCredentials(username: string, password: string): boolean {
  const creds = getConfiguredCredentials();
  if (!creds) return false;
  return (
    safeEqual(username.trim(), creds.username) &&
    safeEqual(password, creds.password)
  );
}

export function createSessionToken(username: string): string {
  const key = getSigningKey();
  if (!key) throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be set.");

  const payload = Buffer.from(
    JSON.stringify({
      u: username,
      exp: Date.now() + SESSION_TTL_SECONDS * 1000,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const key = getSigningKey();
  if (!key) return null;

  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { u?: string; exp?: number };

    if (!decoded.u || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }

    return { username: decoded.u };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function setAdminSessionCookie(
  response: NextResponse,
  username: string
): void {
  const token = createSessionToken(username);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
