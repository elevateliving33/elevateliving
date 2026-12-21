import "server-only";
import type { EntryRoute } from "./form-config";
import type { Enquiry, WebhookDelivery } from "./types";
import { buildZapierPayload } from "./zapier-payload";

/**
 * Each entry route can post to its own Zap (matching the two existing Zaps),
 * or both can share ZAPIER_WEBHOOK_URL and branch in Zapier on `entry_route`.
 */
export function getWebhookUrl(route: EntryRoute): string | undefined {
  const specific =
    route === "internal"
      ? process.env.ZAPIER_WEBHOOK_URL_INTERNAL
      : process.env.ZAPIER_WEBHOOK_URL_WEBSITE;
  return specific?.trim() || process.env.ZAPIER_WEBHOOK_URL?.trim() || undefined;
}

export function getWebhookConfig() {
  return {
    website: Boolean(getWebhookUrl("website")),
    internal: Boolean(getWebhookUrl("internal")),
  };
}

const MAX_ATTEMPTS = 2;
const TIMEOUT_MS = 8000;

async function postOnce(url: string, body: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Sends the enquiry to Zapier, retrying once on network errors or 5xx.
 * Never throws — the result is stored on the enquiry so the team can resend
 * from the dashboard if it failed.
 */
export async function triggerZapierWebhook(
  enquiry: Enquiry
): Promise<WebhookDelivery> {
  const url = getWebhookUrl(enquiry.entryRoute);
  if (!url) return { status: "skipped" };

  const body = JSON.stringify(
    buildZapierPayload(enquiry, process.env.APP_URL?.trim())
  );

  let lastError = "Unknown webhook error";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await postOnce(url, body);
      if (response.ok) {
        return { status: "sent", sentAt: new Date().toISOString(), attempts: attempt };
      }
      lastError = `Zapier responded with HTTP ${response.status}`;
      if (response.status < 500) break; // 4xx won't fix itself on retry
    } catch (err) {
      lastError =
        err instanceof Error && err.name === "AbortError"
          ? `Zapier did not respond within ${TIMEOUT_MS / 1000}s`
          : err instanceof Error
            ? err.message
            : lastError;
    }
    if (attempt < MAX_ATTEMPTS) await new Promise((r) => setTimeout(r, 750));
  }

  return { status: "failed", error: lastError, attempts: MAX_ATTEMPTS };
}
