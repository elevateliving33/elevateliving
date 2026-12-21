import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getEnquiryById, updateEnquiry } from "@/lib/store";
import { triggerZapierWebhook } from "@/lib/webhook";

/** Re-send an enquiry to Zapier (e.g. after a failed delivery or a Zap fix). */
export async function POST(
  _request: NextRequest,
  { params }: RouteContext<"/api/enquiries/[id]/resend">
) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const enquiry = await getEnquiryById(id);
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  const webhook = await triggerZapierWebhook(enquiry);
  if (webhook.status === "skipped") {
    return NextResponse.json(
      { error: "No Zapier webhook URL is configured for this entry route." },
      { status: 400 }
    );
  }

  const updated = await updateEnquiry(id, { webhook });
  return NextResponse.json({ enquiry: updated });
}
