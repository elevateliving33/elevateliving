/**
 * Meta Conversions API (server-side "Lead" events).
 *
 * The browser Pixel (src/components/analytics/MetaPixel.tsx) fires the same
 * Lead with the same event_id, and Meta de-duplicates the pair. The
 * server-side copy still reaches Meta when an ad blocker or iOS stops the
 * browser one.
 * Runs only when NEXT_PUBLIC_META_PIXEL_ID and META_CAPI_ACCESS_TOKEN are set
 * and the visitor accepted marketing cookies.
 */
import crypto from "crypto";
import type { Enquiry } from "./types";

export interface MetaRequestContext {
  ip?: string;
  userAgent?: string;
  /** _fbp cookie set by the Pixel. */
  fbp?: string;
  /** _fbc cookie set by the Pixel (or built from fbclid). */
  fbc?: string;
  eventSourceUrl?: string;
}

export function getMetaConfig() {
  return {
    pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "",
    token: process.env.META_CAPI_ACCESS_TOKEN?.trim() || "",
    testEventCode: process.env.META_CAPI_TEST_EVENT_CODE?.trim() || "",
    version: process.env.META_GRAPH_API_VERSION?.trim() || "v23.0",
  };
}

const sha256 = (value: string) =>
  crypto.createHash("sha256").update(value).digest("hex");

/** Meta wants lowercase, trimmed values, hashed. Empty values are left out. */
function hashed(value: string, normalise: (v: string) => string = (v) => v) {
  const clean = normalise(value.trim().toLowerCase());
  return clean ? [sha256(clean)] : undefined;
}

export async function sendMetaLead(
  enquiry: Enquiry,
  ctx: MetaRequestContext
): Promise<"sent" | "skipped" | "failed"> {
  const { pixelId, token, testEventCode, version } = getMetaConfig();
  if (!pixelId || !token) return "skipped";

  const fbc =
    ctx.fbc ||
    (enquiry.attribution?.fbclid
      ? `fb.1.${new Date(enquiry.createdAt).getTime()}.${enquiry.attribution.fbclid}`
      : undefined);

  const body = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(new Date(enquiry.createdAt).getTime() / 1000),
        // Same ID the browser Pixel uses, so Meta counts the lead once.
        event_id: enquiry.id,
        action_source: "website",
        event_source_url: ctx.eventSourceUrl || undefined,
        user_data: {
          em: hashed(enquiry.email),
          ph: hashed(enquiry.phone, (v) => v.replace(/\D/g, "")),
          fn: hashed(enquiry.firstName),
          ln: hashed(enquiry.lastName),
          ct: hashed(enquiry.city, (v) => v.replace(/[^a-z]/g, "")),
          zp: hashed(enquiry.postcode, (v) => v.replace(/\s/g, "")),
          country: hashed("gb"),
          external_id: hashed(enquiry.id),
          client_ip_address: ctx.ip || undefined,
          client_user_agent: ctx.userAgent || undefined,
          fbp: ctx.fbp || undefined,
          fbc,
        },
        custom_data: {
          content_name: "Airbnb management enquiry",
          content_category: enquiry.goal,
          property_type: enquiry.propertyType,
          bedrooms: enquiry.bedrooms,
          start_timeline: enquiry.timeline,
        },
      },
    ],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${version}/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(`Meta CAPI ${res.status} for ${enquiry.id}: ${text.slice(0, 300)}`);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error(`Meta CAPI request failed for ${enquiry.id}:`, error);
    return "failed";
  }
}
