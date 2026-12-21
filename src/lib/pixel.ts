"use client";

import { getConsent } from "./consent";

/**
 * Meta Pixel helpers. Everything is a no-op until NEXT_PUBLIC_META_PIXEL_ID
 * is set and the visitor has accepted marketing cookies.
 */
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let initialised = false;

export function pixelReady() {
  return Boolean(PIXEL_ID) && getConsent() === "granted";
}

/** Inject Meta's fbevents.js (their standard snippet) and send a PageView. */
export function loadPixel() {
  if (!PIXEL_ID || initialised || typeof window === "undefined") return;
  initialised = true;
  if (!window.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  window.fbq!("consent", "grant");
  window.fbq!("init", PIXEL_ID);
  window.fbq!("track", "PageView");
}

export function revokePixel() {
  window.fbq?.("consent", "revoke");
}

/** Standard event, e.g. Lead. `eventId` lets Meta de-duplicate with the server event. */
export function trackEvent(name: string, params: Record<string, unknown> = {}, eventId?: string) {
  if (!pixelReady() || !window.fbq) return;
  window.fbq("track", name, params, eventId ? { eventID: eventId } : undefined);
}

export function trackCustom(name: string, params: Record<string, unknown> = {}) {
  if (!pixelReady() || !window.fbq) return;
  window.fbq("trackCustom", name, params);
}
