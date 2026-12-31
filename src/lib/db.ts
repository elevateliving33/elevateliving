import { Pool } from "pg";

declare global {
  var __elevatePgPool: Pool | undefined;
  var __elevateDbInitialized: Promise<void> | undefined;
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL in your environment or .env.local."
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!globalThis.__elevatePgPool) {
    globalThis.__elevatePgPool = new Pool({
      connectionString: getDatabaseUrl(),
      // Fail rather than hang: pages fall back to their built-in SEO text, but a
      // connection that never answers would time out the whole build.
      connectionTimeoutMillis: 8_000,
      query_timeout: 10_000,
      ssl:
        process.env.DATABASE_SSL === "true"
          ? { rejectUnauthorized: false }
          : undefined,
    });
  }
  return globalThis.__elevatePgPool;
}

// Keep in sync with db/schema.sql
const INIT_SQL = `
-- One server at a time: parallel CREATE TABLEs on a new database can clash.
-- The lock is released when this batch finishes.
SELECT pg_advisory_xact_lock(727274001);

CREATE TABLE IF NOT EXISTS landlord_enquiries (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'new',
  entry_route TEXT NOT NULL DEFAULT 'website',   -- 'website' | 'internal'
  taken_by TEXT NOT NULL DEFAULT '',

  goal TEXT NOT NULL DEFAULT '',
  property_condition TEXT NOT NULL DEFAULT '',
  address_line1 TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  county TEXT NOT NULL DEFAULT '',
  postcode TEXT NOT NULL DEFAULT '',
  property_type TEXT NOT NULL DEFAULT '',
  bedrooms TEXT NOT NULL DEFAULT '',
  parking TEXT NOT NULL DEFAULT '',
  other_properties TEXT NOT NULL DEFAULT '',
  listing_url TEXT NOT NULL DEFAULT '',
  current_use TEXT NOT NULL DEFAULT '',
  furnished TEXT NOT NULL DEFAULT '',
  furnishing_plan TEXT NOT NULL DEFAULT '',
  start_timeline TEXT NOT NULL DEFAULT '',
  hear_about_us TEXT NOT NULL DEFAULT '',

  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  partner_referral_consent BOOLEAN NOT NULL DEFAULT FALSE,
  call_notes TEXT NOT NULL DEFAULT '',

  notes TEXT NOT NULL DEFAULT '',
  webhook JSONB NOT NULL DEFAULT '{"status":"skipped"}'::jsonb,
  attribution JSONB
);

-- Columns added after the first release (Dec 2026). Safe to re-run.
ALTER TABLE landlord_enquiries ADD COLUMN IF NOT EXISTS start_timeline TEXT NOT NULL DEFAULT '';
ALTER TABLE landlord_enquiries ADD COLUMN IF NOT EXISTS attribution JSONB;

CREATE INDEX IF NOT EXISTS idx_landlord_enquiries_created_at ON landlord_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_landlord_enquiries_status ON landlord_enquiries (status);
CREATE INDEX IF NOT EXISTS idx_landlord_enquiries_entry_route ON landlord_enquiries (entry_route);

-- Per-page SEO overrides edited from /admin. A blank field falls back to the
-- default written in src/lib/seo-pages.ts.
CREATE TABLE IF NOT EXISTS page_seo (
  path TEXT PRIMARY KEY,                 -- '/about-us', '/properties/oak-house'
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  canonical TEXT NOT NULL DEFAULT '',
  noindex BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT NOT NULL DEFAULT ''
);

-- Attempt counters for sign-in and the enquiry form (src/lib/rate-limit.ts).
-- Keys are hashed; no IP addresses are stored.
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);
`;

export async function ensureDatabaseReady(): Promise<Pool> {
  const pool = getPool();
  if (!globalThis.__elevateDbInitialized) {
    globalThis.__elevateDbInitialized = pool
      .query(INIT_SQL)
      .then(() => undefined)
      .catch((err) => {
        globalThis.__elevateDbInitialized = undefined;
        throw err;
      });
  }
  await globalThis.__elevateDbInitialized;
  return pool;
}
