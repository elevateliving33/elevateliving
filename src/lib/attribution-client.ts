"use client";

import {
  attributionFromUrl,
  hasCampaignData,
  sanitiseAttribution,
  type Attribution,
} from "./attribution";

const KEY = "elevate-attribution";

/**
 * Call once on page load. A visit with campaign tags (utm_*, fbclid, gclid)
 * replaces what's stored. Otherwise the first page of the visit is kept.
 */
export function captureAttribution(): void {
  try {
    const current = attributionFromUrl(new URL(window.location.href), document.referrer);
    const stored = window.sessionStorage.getItem(KEY);
    if (!stored || hasCampaignData(current)) {
      window.sessionStorage.setItem(KEY, JSON.stringify(current));
    }
  } catch {
    /* storage blocked: attribution is best-effort */
  }
}

export function readAttribution(): Attribution | null {
  try {
    return sanitiseAttribution(JSON.parse(window.sessionStorage.getItem(KEY) ?? "null"));
  } catch {
    return null;
  }
}
