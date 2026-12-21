/**
 * The flat JSON body POSTed to Zapier ("Webhooks by Zapier → Catch Hook").
 * Every value is a plain string so each one shows up as its own mappable
 * field in Zapier. Safe to import in the browser (no server deps).
 */
import { channelLabel } from "./attribution";
import { ENTRY_ROUTE_LABELS } from "./form-config";
import { formatAddress, leadSource } from "./enquiry-schema";
import type { Enquiry } from "./types";

export type ZapierPayload = Record<string, string>;

export function buildZapierPayload(
  enquiry: Enquiry,
  appUrl?: string
): ZapierPayload {
  const submitted = new Date(enquiry.createdAt);
  return {
    event: "landlord_enquiry.created",
    enquiry_id: enquiry.id,
    submitted_at: enquiry.createdAt,
    submitted_at_uk: new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Europe/London",
    }).format(submitted),
    entry_route: enquiry.entryRoute,
    entry_route_label: ENTRY_ROUTE_LABELS[enquiry.entryRoute],
    lead_source: leadSource(enquiry.entryRoute, enquiry.hearAboutUs),
    hear_about_us: enquiry.hearAboutUs,
    first_name: enquiry.firstName,
    last_name: enquiry.lastName,
    full_name: `${enquiry.firstName} ${enquiry.lastName}`.trim(),
    email: enquiry.email,
    phone: enquiry.phone,
    address_line_1: enquiry.addressLine1,
    address_city: enquiry.city,
    address_county: enquiry.county,
    address_postcode: enquiry.postcode,
    address_country: "United Kingdom",
    full_address: formatAddress(enquiry),
    property_type: enquiry.propertyType,
    bedrooms: enquiry.bedrooms,
    property_condition: enquiry.condition,
    goal: enquiry.goal,
    parking: enquiry.parking,
    other_properties: enquiry.otherProperties,
    listing_url: enquiry.listingUrl,
    current_use: enquiry.currentUse,
    furnished: enquiry.furnished,
    furnishing_plan: enquiry.furnishingPlan,
    start_timeline: enquiry.timeline,
    partner_referral_consent: enquiry.partnerReferralConsent ? "Yes" : "No",
    call_notes: enquiry.callNotes,
    taken_by: enquiry.takenBy,
    admin_url: appUrl ? `${appUrl.replace(/\/$/, "")}/admin?lead=${enquiry.id}` : "",
    // Website only: where the visitor came from (blank for phone enquiries).
    marketing_channel: enquiry.entryRoute === "website" ? channelLabel(enquiry.attribution) : "",
    utm_source: enquiry.attribution?.utmSource ?? "",
    utm_medium: enquiry.attribution?.utmMedium ?? "",
    utm_campaign: enquiry.attribution?.utmCampaign ?? "",
    utm_content: enquiry.attribution?.utmContent ?? "",
    utm_term: enquiry.attribution?.utmTerm ?? "",
    landing_page: enquiry.attribution?.landingPage ?? "",
  };
}

/**
 * Field guide for remapping the Zaps: old Fillout field → new webhook key.
 * Shown in the admin dashboard and documented in docs/zapier-migration.md.
 */
export const ZAPIER_FIELD_GUIDE: {
  key: string;
  fillout: string;
  example: string;
}[] = [
  { key: "first_name", fillout: "First Name", example: "Hardeep" },
  { key: "last_name", fillout: "Last Name", example: "Kaur" },
  { key: "full_name", fillout: "—", example: "Hardeep Kaur" },
  { key: "phone", fillout: "Phone number", example: "+447507783268" },
  { key: "email", fillout: "Email", example: "hardeep@example.com" },
  { key: "address_line_1", fillout: "Your address → Address", example: "1b The Fairway" },
  { key: "address_city", fillout: "Your address → City", example: "Leicester" },
  { key: "address_county", fillout: "Your address → State", example: "Leicestershire" },
  { key: "address_postcode", fillout: "Your address → Zip Code", example: "LE8 4EN" },
  { key: "address_country", fillout: "Your address → Country", example: "United Kingdom" },
  { key: "full_address", fillout: "—", example: "1b The Fairway, Leicester, LE8 4EN, United Kingdom" },
  { key: "property_type", fillout: "Property type", example: "House" },
  { key: "bedrooms", fillout: "Bedrooms", example: "4" },
  { key: "property_condition", fillout: "What condition is your property in?", example: "Good" },
  { key: "goal", fillout: "Tell us about your goals", example: "Get a short-let Income Estimate" },
  { key: "parking", fillout: "Parking", example: "Private Parking" },
  { key: "other_properties", fillout: "Do you have other properties?", example: "Yes (Up to 5)" },
  { key: "listing_url", fillout: "Share your Listing Link", example: "https://airbnb.co.uk/rooms/…" },
  { key: "current_use", fillout: "What is the property currently being used for?", example: "Vacant" },
  { key: "furnished", fillout: "Is the Property Furnished", example: "Unfurnished" },
  { key: "furnishing_plan", fillout: "— (new)", example: "Elevate to furnish end-to-end" },
  { key: "start_timeline", fillout: "— (new)", example: "Within the next 6 months" },
  { key: "hear_about_us", fillout: "How did you hear about us?", example: "Existing-client referral" },
  { key: "lead_source", fillout: "— (new)", example: "Website, or the hear_about_us answer" },
  { key: "partner_referral_consent", fillout: "If my property isn't right fit…", example: "Yes" },
  { key: "entry_route", fillout: "Entry_Route (URL param)", example: "website / internal" },
  { key: "call_notes", fillout: "— (internal only)", example: "Wants to go live before Easter" },
  { key: "taken_by", fillout: "— (internal only)", example: "sarah" },
  { key: "admin_url", fillout: "—", example: "https://…/admin?lead=enq_…" },
  { key: "enquiry_id", fillout: "—", example: "enq_3f9a1c2b7d4e" },
  { key: "submitted_at_uk", fillout: "—", example: "9 Dec 2026, 13:20" },
  { key: "marketing_channel", fillout: "— (new, website only)", example: "Meta ads" },
  { key: "utm_campaign", fillout: "— (new, website only)", example: "landlords-northampton-dec" },
  { key: "utm_source / utm_medium / utm_content / utm_term", fillout: "— (new, website only)", example: "facebook / paid_social / video-1 / …" },
  { key: "landing_page", fillout: "— (new, website only)", example: "/?utm_source=facebook&…" },
];
