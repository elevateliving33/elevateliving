"use client";

/**
 * Marketing-cookie consent (UK GDPR / PECR). The Meta Pixel only loads,
 * and the server-side Meta event only fires, once a visitor says yes.
 */
export type Consent = "granted" | "denied" | null;

const KEY = "elevate-cookie-consent";
const CHANGE = "elevate:consent";
const OPEN = "elevate:consent-open";

export function getConsent(): Consent {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Exclude<Consent, null>) {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* private mode: consent lasts for this page only */
  }
  window.dispatchEvent(new CustomEvent(CHANGE, { detail: value }));
}

export function onConsentChange(cb: (value: Consent) => void) {
  const handler = (e: Event) => cb((e as CustomEvent<Consent>).detail);
  window.addEventListener(CHANGE, handler);
  return () => window.removeEventListener(CHANGE, handler);
}

/** Re-open the cookie banner (footer "Cookie settings" link). */
export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN));
}

export function onConsentSettingsOpen(cb: () => void) {
  window.addEventListener(OPEN, cb);
  return () => window.removeEventListener(OPEN, cb);
}
