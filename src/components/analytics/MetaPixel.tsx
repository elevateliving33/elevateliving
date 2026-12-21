"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { getConsent, onConsentChange, onConsentSettingsOpen, setConsent } from "@/lib/consent";
import { loadPixel, PIXEL_ID, revokePixel } from "@/lib/pixel";

/**
 * Loads the Meta Pixel after consent and shows the cookie banner.
 * Renders nothing when NEXT_PUBLIC_META_PIXEL_ID isn't set.
 */
export function MetaPixel() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!PIXEL_ID) return;
    const current = getConsent();
    if (current === "granted") loadPixel();
    queueMicrotask(() => setOpen(current === null));
    const offChange = onConsentChange((value) => {
      if (value === "granted") loadPixel();
      else revokePixel();
      setOpen(false);
    });
    const offOpen = onConsentSettingsOpen(() => setOpen(true));
    return () => {
      offChange();
      offOpen();
    };
  }, []);

  if (!PIXEL_ID || !open) return null;

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      // Stays usable above the full-screen estimate form.
      data-overlay-keep
      className="fixed inset-x-3 bottom-3 z-[70] animate-fade-up rounded-3xl bg-white p-4 shadow-2xl shadow-navy-900/20 ring-1 ring-navy-900/10 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-sm sm:p-5"
    >
      <p className="flex items-center gap-2 text-[15px] font-semibold text-navy-900">
        <Cookie className="h-4 w-4 text-brand-500" aria-hidden />
        Cookies
      </p>
      <p className="mt-1.5 text-sm leading-normal text-muted">
        We&apos;d like to use Meta (Facebook &amp; Instagram) cookies to see which of our ads bring guests and
        landlords to us. The site works the same either way.{" "}
        <Link href="/privacy-policy" className="text-navy-900 underline decoration-brand-300 underline-offset-2">
          Privacy policy
        </Link>
      </p>
      <div className="mt-3.5 flex gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="h-10 flex-1 rounded-full bg-navy-900 px-4 text-sm font-semibold text-white transition hover:bg-navy-800"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="h-10 flex-1 rounded-full px-4 text-sm font-semibold text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
