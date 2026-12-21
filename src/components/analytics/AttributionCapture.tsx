"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution-client";

/**
 * Remembers where this visit came from (UTM tags, ad click IDs, first page) on
 * the main website too, so a landlord who arrives on any page and later fills
 * in the estimate at /onboarding is still credited to the right ad.
 */
export function AttributionCapture() {
  useEffect(() => captureAttribution(), []);
  return null;
}
