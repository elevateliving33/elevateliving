import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteEnquiry, getEnquiryById, updateEnquiry } from "@/lib/store";
import type { EnquiryStatus } from "@/lib/types";

const VALID_STATUSES: EnquiryStatus[] = ["new", "contacted", "qualified", "archived"];

const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/api/enquiries/[id]">
) {
  if (!(await getAdminSession())) return unauthorized();

  const { id } = await params;
  const enquiry = await getEnquiryById(id);
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ enquiry });
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext<"/api/enquiries/[id]">
) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const { id } = await params;
    const body = (await request.json()) as { status?: unknown; notes?: unknown };
    const patch: { status?: EnquiryStatus; notes?: string } = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status as EnquiryStatus)) {
        return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
      }
      patch.status = body.status as EnquiryStatus;
    }
    if (body.notes !== undefined) {
      patch.notes = String(body.notes).slice(0, 10000);
    }

    const updated = await updateEnquiry(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ enquiry: updated });
  } catch (error) {
    console.error("Failed to update enquiry:", error);
    return NextResponse.json({ error: "Failed to update enquiry" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext<"/api/enquiries/[id]">
) {
  if (!(await getAdminSession())) return unauthorized();

  const { id } = await params;
  const deleted = await deleteEnquiry(id);
  if (!deleted) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
