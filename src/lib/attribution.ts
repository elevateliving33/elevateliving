/**
 * Where a website enquiry came from (UTM tags, ad click IDs, landing page).
 * Captured in the browser, sent with the enquiry, stored on the record and
 * passed to Zapier, so Meta ad leads can be told apart in Dubsado and Slack.
 * Isomorphic: no browser or server-only APIs at module level.
 */

export interface Attribution {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  /** Meta (Facebook / Instagram) ad click ID. */
  fbclid: string;
  /** Google Ads click ID. */
  gclid: string;
  /** Path + query of the first page seen this visit. */
  landingPage: string;
  referrer: string;
}

export const EMPTY_ATTRIBUTION: Attribution = {
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
  fbclid: "",
  gclid: "",
  landingPage: "",
  referrer: "",
};

const PARAMS: [keyof Attribution, string][] = [
  ["utmSource", "utm_source"],
  ["utmMedium", "utm_medium"],
  ["utmCampaign", "utm_campaign"],
  ["utmContent", "utm_content"],
  ["utmTerm", "utm_term"],
  ["fbclid", "fbclid"],
  ["gclid", "gclid"],
];

const MAX = 500;

export function attributionFromUrl(url: URL, referrer: string): Attribution {
  const a: Attribution = { ...EMPTY_ATTRIBUTION };
  for (const [key, param] of PARAMS) {
    a[key] = (url.searchParams.get(param) ?? "").trim().slice(0, MAX);
  }
  a.landingPage = `${url.pathname}${url.search}`.slice(0, MAX);
  // Internal navigation isn't a referrer worth keeping.
  a.referrer = referrer && !referrer.startsWith(url.origin) ? referrer.slice(0, MAX) : "";
  return a;
}

/** True when the URL carries campaign info (so it should replace what's stored). */
export function hasCampaignData(a: Attribution): boolean {
  return PARAMS.some(([key]) => a[key] !== "");
}

/** Coerce untrusted JSON. Returns null when there's nothing worth storing. */
export function sanitiseAttribution(raw: unknown): Attribution | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as Record<string, unknown>;
  const a: Attribution = { ...EMPTY_ATTRIBUTION };
  for (const key of Object.keys(EMPTY_ATTRIBUTION) as (keyof Attribution)[]) {
    const value = source[key];
    a[key] = typeof value === "string" ? value.trim().slice(0, MAX) : "";
  }
  return Object.values(a).some(Boolean) ? a : null;
}

const META_SOURCES = /^(facebook|fb|instagram|ig|meta|an|messenger)$/i;

/** Plain-English channel, e.g. "Meta ads", "Google ads", "google / organic". */
export function channelLabel(a: Attribution | null | undefined): string {
  if (!a) return "Direct";
  if (a.fbclid || META_SOURCES.test(a.utmSource)) {
    return a.utmMedium && !/^(paid|cpc|ppc|ads?|paid_social)$/i.test(a.utmMedium)
      ? `Meta (${a.utmMedium})`
      : "Meta ads";
  }
  if (a.gclid) return "Google ads";
  if (a.utmSource) return [a.utmSource, a.utmMedium].filter(Boolean).join(" / ");
  if (a.referrer) {
    try {
      return `Referral (${new URL(a.referrer).hostname.replace(/^www\./, "")})`;
    } catch {
      return "Referral";
    }
  }
  return "Direct";
}
