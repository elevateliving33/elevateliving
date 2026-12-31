import { after, NextRequest, NextResponse } from "next/server";
import { sanitiseAttribution } from "@/lib/attribution";
import { getAdminSession } from "@/lib/auth";
import { sanitiseAnswers, validateAnswers } from "@/lib/enquiry-schema";
import type { EntryRoute } from "@/lib/form-config";
import { sendMetaLead } from "@/lib/meta";
import { consumeRateLimit, ENQUIRY_LIMIT, getClientIp } from "@/lib/rate-limit";
import { CONTACT } from "@/lib/site-content";
import { createEnquiry, getEnquiries, updateEnquiry } from "@/lib/store";
import { getWebhookConfig, triggerZapierWebhook } from "@/lib/webhook";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const enquiries = await getEnquiries();
    return NextResponse.json({
      enquiries,
      integrations: { zapier: getWebhookConfig() },
    });
  } catch (error) {
    console.error("Failed to fetch enquiries:", error);
    return NextResponse.json(
      {
        error:
          "Failed to load enquiries. Check that PostgreSQL is running and DATABASE_URL is set.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: {
    answers?: unknown;
    entryRoute?: unknown;
    website?: unknown;
    attribution?: unknown;
    /** Visitor accepted marketing cookies (gates the Meta server event). */
    marketingConsent?: unknown;
    pageUrl?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real people never see or fill the hidden "website" field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ id: "enq_received" }, { status: 201 });
  }

  const route: EntryRoute = body.entryRoute === "internal" ? "internal" : "website";

  // The internal (phone call) route is for the team only.
  let takenBy = "";
  if (route === "internal") {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }
    takenBy = session.username;
  }

  const answers = sanitiseAnswers(body.answers, route);
  const errors = validateAnswers(answers, route);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: "Please check the highlighted answers.", fieldErrors: errors },
      { status: 422 }
    );
  }

  try {
    // Only complete enquiries count, so correcting mistakes never uses up the limit.
    if (route === "website") {
      const limit = await consumeRateLimit(ENQUIRY_LIMIT, getClientIp(request.headers));
      if (!limit.allowed) {
        return NextResponse.json(
          {
            error: `We've had several enquiries from your connection. Please try again later or call us on ${CONTACT.phone}.`,
          },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
        );
      }
    }

    const attribution = route === "website" ? sanitiseAttribution(body.attribution) : null;
    const created = await createEnquiry({ answers, entryRoute: route, takenBy, attribution });

    if (route === "website" && body.marketingConsent === true) {
      const ctx = {
        ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
        fbp: request.cookies.get("_fbp")?.value,
        fbc: request.cookies.get("_fbc")?.value,
        eventSourceUrl:
          typeof body.pageUrl === "string" ? body.pageUrl.slice(0, 500) : undefined,
      };
      // After the response, so Meta never slows the landlord down.
      after(() => sendMetaLead(created, ctx));
    }

    const webhook = await triggerZapierWebhook(created);
    await updateEnquiry(created.id, { webhook });

    if (webhook.status === "failed") {
      console.error(`Zapier delivery failed for ${created.id}: ${webhook.error}`);
    }

    return NextResponse.json(
      route === "internal"
        ? { id: created.id, webhook: webhook.status }
        : { id: created.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create enquiry:", error);
    return NextResponse.json(
      { error: "We couldn't save your enquiry just now. Please try again." },
      { status: 500 }
    );
  }
}
