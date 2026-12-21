/**
 * Validation + normalisation shared by the browser (inline errors) and the
 * API (the real gate). No server-only imports here.
 */
import {
  BEDROOM_OPTIONS,
  CONDITION_OPTIONS,
  CURRENT_USE_OPTIONS,
  FURNISHED_OPTIONS,
  FURNISHING_PLAN_OPTIONS,
  GOAL_OPTIONS,
  HEAR_ABOUT_US_OPTIONS,
  NEEDS_FURNISHING_PLAN,
  OTHER_PROPERTIES_OPTIONS,
  PARKING_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  TIMELINE_OPTIONS,
  type ChoiceOption,
  type EntryRoute,
} from "./form-config";

export interface EnquiryAnswers {
  goal: string;
  condition: string;
  addressLine1: string;
  city: string;
  county: string;
  postcode: string;
  propertyType: string;
  bedrooms: string;
  parking: string;
  otherProperties: string;
  listingUrl: string;
  currentUse: string;
  furnished: string;
  furnishingPlan: string;
  timeline: string;
  hearAboutUs: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  partnerReferralConsent: boolean;
  callNotes: string;
}

export type AnswerField = keyof EnquiryAnswers;
export type FieldErrors = Partial<Record<AnswerField, string>>;

export const EMPTY_ANSWERS: EnquiryAnswers = {
  goal: "",
  condition: "",
  addressLine1: "",
  city: "",
  county: "",
  postcode: "",
  propertyType: "",
  bedrooms: "",
  parking: "",
  otherProperties: "",
  listingUrl: "",
  currentUse: "",
  furnished: "",
  furnishingPlan: "",
  timeline: "",
  hearAboutUs: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  partnerReferralConsent: false,
  callNotes: "",
};

/** Human labels — used for errors, admin, CSV and the Slack preview. */
export const FIELD_LABELS: Record<AnswerField, string> = {
  goal: "Goal",
  condition: "Property condition",
  addressLine1: "Address",
  city: "Town / city",
  county: "County",
  postcode: "Postcode",
  propertyType: "Property type",
  bedrooms: "Bedrooms",
  parking: "Parking",
  otherProperties: "Other properties",
  listingUrl: "Listing link",
  currentUse: "Current use",
  furnished: "Furnished",
  furnishingPlan: "Furnishing plan",
  timeline: "Ready to start",
  hearAboutUs: "How did you hear about us?",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone number",
  partnerReferralConsent: "Partner referral consent",
  callNotes: "Call notes",
};

const CHOICE_FIELDS: Partial<Record<AnswerField, ChoiceOption[]>> = {
  goal: GOAL_OPTIONS,
  condition: CONDITION_OPTIONS,
  propertyType: PROPERTY_TYPE_OPTIONS,
  bedrooms: BEDROOM_OPTIONS,
  parking: PARKING_OPTIONS,
  otherProperties: OTHER_PROPERTIES_OPTIONS,
  currentUse: CURRENT_USE_OPTIONS,
  furnished: FURNISHED_OPTIONS,
  furnishingPlan: FURNISHING_PLAN_OPTIONS,
  timeline: TIMELINE_OPTIONS,
  hearAboutUs: HEAR_ABOUT_US_OPTIONS,
};

const MAX_LENGTH: Partial<Record<AnswerField, number>> = {
  addressLine1: 200,
  city: 100,
  county: 100,
  postcode: 10,
  listingUrl: 500,
  firstName: 80,
  lastName: 80,
  email: 254,
  phone: 30,
  callNotes: 4000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UK_POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i;

export function needsFurnishingPlan(furnished: string): boolean {
  return NEEDS_FURNISHING_PLAN.has(furnished);
}

export function normalisePostcode(raw: string): string {
  const compact = raw.replace(/\s+/g, "").toUpperCase();
  if (compact.length < 5) return compact;
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

/**
 * UK numbers are converted to E.164 (+447…) so Dubsado and Slack get one
 * consistent format. Anything else is kept as typed.
 */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  if (/^0\d{10}$/.test(digits)) return `+44${digits.slice(1)}`;
  if (/^44\d{10}$/.test(digits)) return `+${digits}`;
  if (/^\+44\d{10}$/.test(digits)) return digits;
  if (/^0044\d{10}$/.test(digits)) return `+${digits.slice(2)}`;
  return trimmed;
}

function phoneLooksValid(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function normaliseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function urlLooksValid(raw: string): boolean {
  try {
    const url = new URL(normaliseUrl(raw));
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

/** Which fields apply for a given route and set of answers. */
export function requiredFields(
  answers: Pick<EnquiryAnswers, "furnished">,
  route: EntryRoute
): AnswerField[] {
  const fields: AnswerField[] = [
    "goal",
    "condition",
    "addressLine1",
    "city",
    "postcode",
    "propertyType",
    "bedrooms",
    "parking",
    "otherProperties",
    "currentUse",
    "furnished",
    "timeline",
    "firstName",
    "lastName",
    "email",
    "phone",
  ];
  if (needsFurnishingPlan(answers.furnished)) fields.push("furnishingPlan");
  if (route === "internal") fields.push("hearAboutUs");
  return fields;
}

/** Validate a subset of fields (one step of the flow) or everything. */
export function validateAnswers(
  answers: EnquiryAnswers,
  route: EntryRoute,
  only?: AnswerField[]
): FieldErrors {
  const errors: FieldErrors = {};
  const required = new Set(requiredFields(answers, route));
  const check = (field: AnswerField) => !only || only.includes(field);

  for (const field of Object.keys(FIELD_LABELS) as AnswerField[]) {
    if (!check(field)) continue;
    const value = answers[field];
    if (typeof value !== "string") continue;
    const trimmed = value.trim();

    if (required.has(field) && !trimmed) {
      errors[field] = CHOICE_FIELDS[field]
        ? "Please choose an option"
        : `Please enter your ${FIELD_LABELS[field].toLowerCase()}`;
      continue;
    }
    if (!trimmed) continue;

    const max = MAX_LENGTH[field];
    if (max && trimmed.length > max) {
      errors[field] = `Please keep this under ${max} characters`;
      continue;
    }

    const choices = CHOICE_FIELDS[field];
    if (choices && !choices.some((o) => o.value === trimmed)) {
      errors[field] = "Please choose one of the options";
    }
  }

  if (check("email") && answers.email.trim() && !EMAIL_RE.test(answers.email.trim())) {
    errors.email = "Please enter a valid email address";
  }
  if (check("phone") && answers.phone.trim() && !phoneLooksValid(answers.phone)) {
    errors.phone = "Please enter a valid phone number";
  }
  if (
    check("postcode") &&
    answers.postcode.trim() &&
    !UK_POSTCODE_RE.test(answers.postcode.trim())
  ) {
    errors.postcode = "Please enter a valid UK postcode";
  }
  if (
    check("listingUrl") &&
    answers.listingUrl.trim() &&
    !urlLooksValid(answers.listingUrl)
  ) {
    errors.listingUrl = "Please enter a valid link, e.g. airbnb.co.uk/rooms/…";
  }

  return errors;
}

/**
 * Coerce untrusted JSON into answers, trimming strings, normalising formats
 * and dropping fields that don't apply to this route.
 */
export function sanitiseAnswers(raw: unknown, route: EntryRoute): EnquiryAnswers {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (key: AnswerField) =>
    typeof source[key] === "string" ? (source[key] as string).trim() : "";

  const answers: EnquiryAnswers = {
    ...EMPTY_ANSWERS,
    goal: str("goal"),
    condition: str("condition"),
    addressLine1: str("addressLine1"),
    city: str("city"),
    county: str("county"),
    postcode: normalisePostcode(str("postcode")),
    propertyType: str("propertyType"),
    bedrooms: str("bedrooms"),
    parking: str("parking"),
    otherProperties: str("otherProperties"),
    listingUrl: normaliseUrl(str("listingUrl")),
    currentUse: str("currentUse"),
    furnished: str("furnished"),
    furnishingPlan: str("furnishingPlan"),
    timeline: str("timeline"),
    hearAboutUs: route === "internal" ? str("hearAboutUs") : "",
    firstName: str("firstName"),
    lastName: str("lastName"),
    email: str("email").toLowerCase(),
    phone: normalisePhone(str("phone")),
    partnerReferralConsent: source.partnerReferralConsent === true,
    callNotes: route === "internal" ? str("callNotes") : "",
  };

  if (!needsFurnishingPlan(answers.furnished)) answers.furnishingPlan = "";
  return answers;
}

export function formatAddress(
  a: Pick<EnquiryAnswers, "addressLine1" | "city" | "county" | "postcode">
): string {
  return [a.addressLine1, a.city, a.county, a.postcode, "United Kingdom"]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/** "Lead source" as Dubsado's Project Source would want it. */
export function leadSource(route: EntryRoute, hearAboutUs: string): string {
  return route === "internal" ? hearAboutUs || "Phone call" : "Website";
}
