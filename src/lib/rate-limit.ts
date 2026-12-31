/**
 * Rate limits for the public endpoints (team login and the enquiry form).
 *
 * Counts live in Postgres because each serverless instance has its own memory,
 * so an in-memory counter would reset and could be sidestepped.
 */
import crypto from "crypto";
import { ensureDatabaseReady } from "./db";

export interface RateLimitRule {
  /** Separates counters, e.g. "login". */
  name: string;
  max: number;
  windowSeconds: number;
}

/** Cleared after a successful sign-in, so in practice it counts failures. */
export const LOGIN_LIMIT: RateLimitRule = { name: "login", max: 10, windowSeconds: 15 * 60 };

/** Generous on purpose: people on mobile networks can share one address. */
export const ENQUIRY_LIMIT: RateLimitRule = { name: "enquiry", max: 10, windowSeconds: 60 * 60 };

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Netlify sets `x-nf-client-connection-ip` itself, so visitors can't fake it.
 * The `x-forwarded-for` fallback is for local use. On another host, check that
 * its proxy overwrites that header, otherwise the limits can be dodged.
 */
export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-nf-client-connection-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** One IPv6 customer controls a whole /64, so the limit applies to that block. */
export function ipBucket(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  if (!ip.includes(":")) return ip;

  const [head, tail] = ip.toLowerCase().split("%")[0].split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const gap = tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  const groups = [...left, ...Array<string>(gap).fill("0"), ...right];
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/** Hashed, so raw IP addresses are never stored. */
function bucketKey(rule: RateLimitRule, ip: string): string {
  return crypto
    .createHmac("sha256", process.env.ADMIN_SESSION_SECRET?.trim() || "elevate-rate-limit")
    .update(`${rule.name}:${ipBucket(ip)}`)
    .digest("hex");
}

/**
 * Count one attempt and say whether it is allowed. The count is a single atomic
 * statement, so sending many requests at once doesn't get around it.
 */
export async function consumeRateLimit(rule: RateLimitRule, ip: string): Promise<RateLimitResult> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query<{ count: number; retry_after: number }>(
    `INSERT INTO rate_limits AS r (key, count, reset_at)
     VALUES ($1, 1, NOW() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN r.reset_at <= NOW() THEN 1 ELSE r.count + 1 END,
       reset_at = CASE WHEN r.reset_at <= NOW() THEN EXCLUDED.reset_at ELSE r.reset_at END
     RETURNING count, GREATEST(1, CEIL(EXTRACT(EPOCH FROM reset_at - NOW())))::int AS retry_after`,
    [bucketKey(rule, ip), rule.windowSeconds]
  );
  const { count, retry_after } = result.rows[0];

  // Occasional tidy-up so expired rows don't pile up.
  if (crypto.randomInt(50) === 0) {
    await pool.query(`DELETE FROM rate_limits WHERE reset_at <= NOW()`);
  }

  return { allowed: count <= rule.max, retryAfterSeconds: retry_after };
}

export async function clearRateLimit(rule: RateLimitRule, ip: string): Promise<void> {
  const pool = await ensureDatabaseReady();
  await pool.query(`DELETE FROM rate_limits WHERE key = $1`, [bucketKey(rule, ip)]);
}
