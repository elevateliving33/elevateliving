import crypto from "crypto";
import type { Attribution } from "./attribution";
import { ensureDatabaseReady } from "./db";
import type { EntryRoute } from "./form-config";
import type {
  CreateEnquiryInput,
  Enquiry,
  EnquiryStatus,
  WebhookDelivery,
} from "./types";

interface EnquiryRow {
  id: string;
  created_at: Date | string;
  updated_at: Date | string;
  status: EnquiryStatus;
  entry_route: EntryRoute;
  taken_by: string;
  goal: string;
  property_condition: string;
  address_line1: string;
  city: string;
  county: string;
  postcode: string;
  property_type: string;
  bedrooms: string;
  parking: string;
  other_properties: string;
  listing_url: string;
  current_use: string;
  furnished: string;
  furnishing_plan: string;
  start_timeline: string | null;
  hear_about_us: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  partner_referral_consent: boolean;
  call_notes: string;
  notes: string;
  webhook: WebhookDelivery | null;
  attribution: Attribution | null;
}

const toIso = (value: Date | string) =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

function mapRow(row: EnquiryRow): Enquiry {
  return {
    id: row.id,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    status: row.status,
    entryRoute: row.entry_route,
    takenBy: row.taken_by,
    goal: row.goal,
    condition: row.property_condition,
    addressLine1: row.address_line1,
    city: row.city,
    county: row.county,
    postcode: row.postcode,
    propertyType: row.property_type,
    bedrooms: row.bedrooms,
    parking: row.parking,
    otherProperties: row.other_properties,
    listingUrl: row.listing_url,
    currentUse: row.current_use,
    furnished: row.furnished,
    furnishingPlan: row.furnishing_plan,
    timeline: row.start_timeline ?? "",
    hearAboutUs: row.hear_about_us,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    partnerReferralConsent: row.partner_referral_consent,
    callNotes: row.call_notes,
    notes: row.notes,
    webhook: row.webhook ?? { status: "skipped" },
    attribution: row.attribution ?? null,
  };
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query<EnquiryRow>(
    `SELECT * FROM landlord_enquiries ORDER BY created_at DESC LIMIT 1000`
  );
  return result.rows.map(mapRow);
}

export async function getEnquiryById(id: string): Promise<Enquiry | undefined> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query<EnquiryRow>(
    `SELECT * FROM landlord_enquiries WHERE id = $1 LIMIT 1`,
    [id]
  );
  return result.rows[0] ? mapRow(result.rows[0]) : undefined;
}

export async function createEnquiry({
  answers: a,
  entryRoute,
  takenBy = "",
  attribution = null,
}: CreateEnquiryInput): Promise<Enquiry> {
  const pool = await ensureDatabaseReady();
  const id = `enq_${crypto.randomBytes(6).toString("hex")}`;

  const columns: [string, unknown][] = [
    ["id", id],
    ["entry_route", entryRoute],
    ["taken_by", takenBy],
    ["goal", a.goal],
    ["property_condition", a.condition],
    ["address_line1", a.addressLine1],
    ["city", a.city],
    ["county", a.county],
    ["postcode", a.postcode],
    ["property_type", a.propertyType],
    ["bedrooms", a.bedrooms],
    ["parking", a.parking],
    ["other_properties", a.otherProperties],
    ["listing_url", a.listingUrl],
    ["current_use", a.currentUse],
    ["furnished", a.furnished],
    ["furnishing_plan", a.furnishingPlan],
    ["start_timeline", a.timeline],
    ["hear_about_us", a.hearAboutUs],
    ["first_name", a.firstName],
    ["last_name", a.lastName],
    ["email", a.email],
    ["phone", a.phone],
    ["partner_referral_consent", a.partnerReferralConsent],
    ["call_notes", a.callNotes],
    // Call notes seed the editable team notes so they show up in the dashboard.
    ["notes", a.callNotes],
    ["attribution", attribution ? JSON.stringify(attribution) : null],
  ];

  const result = await pool.query<EnquiryRow>(
    `INSERT INTO landlord_enquiries (${columns.map(([c]) => c).join(", ")})
     VALUES (${columns.map((_, i) => `$${i + 1}`).join(", ")})
     RETURNING *`,
    columns.map(([, v]) => v)
  );

  return mapRow(result.rows[0]);
}

export async function updateEnquiry(
  id: string,
  patch: Partial<Pick<Enquiry, "status" | "notes" | "webhook">>
): Promise<Enquiry | null> {
  const pool = await ensureDatabaseReady();

  const sets: string[] = ["updated_at = NOW()"];
  const values: unknown[] = [];

  if (patch.status !== undefined) {
    values.push(patch.status);
    sets.push(`status = $${values.length}`);
  }
  if (patch.notes !== undefined) {
    values.push(patch.notes);
    sets.push(`notes = $${values.length}`);
  }
  if (patch.webhook !== undefined) {
    values.push(JSON.stringify(patch.webhook));
    sets.push(`webhook = $${values.length}::jsonb`);
  }

  values.push(id);
  const result = await pool.query<EnquiryRow>(
    `UPDATE landlord_enquiries SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values
  );

  return result.rows[0] ? mapRow(result.rows[0]) : null;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query(
    `DELETE FROM landlord_enquiries WHERE id = $1`,
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}
