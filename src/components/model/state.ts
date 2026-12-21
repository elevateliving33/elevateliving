/**
 * What the 3D model should show, derived from the landlord's answers.
 * Pure and isomorphic: safe for server rendering (no three.js here).
 */
import type { EnquiryAnswers } from "@/lib/enquiry-schema";
import type { FlowStepId } from "@/lib/form-config";

export type BuildingType = "house" | "apartment" | "other";
export type ParkingKind = "street" | "private" | "driveway" | "paid" | "none" | "unset";
export type Furnishing = "full" | "partial" | "none";
export type FurnishingPlan = "elevate" | "self" | "";
export type UseKind = "vacant" | "lived-in" | "airbnb" | "refurb" | "";
/** exterior = the home itself, site = the whole plot (parking), interior = inside. */
export type Focus = "exterior" | "site" | "interior";

export interface ModelState {
  type: BuildingType;
  /** 0 = studio … 7 = 7+. */
  bedrooms: number;
  /** 0 Basic · 1 Average · 2 Good · 3 Luxury. */
  finish: number;
  parking: ParkingKind;
  /** 0 = just this property, 1 = up to 5, 2 = more than 5. */
  portfolio: number;
  use: UseKind;
  furnishing: Furnishing;
  plan: FurnishingPlan;
  focus: Focus;
  /** Shown after a successful submission. */
  celebrate: boolean;
}

export const DEFAULT_MODEL_STATE: ModelState = {
  type: "house",
  bedrooms: 2,
  finish: 2,
  parking: "unset",
  portfolio: 0,
  use: "",
  furnishing: "full",
  plan: "",
  focus: "exterior",
  celebrate: false,
};

const FINISH: Record<string, number> = { Basic: 0, Average: 1, Good: 2, Luxury: 3 };
const TYPE: Record<string, BuildingType> = { House: "house", Apartment: "apartment", Other: "other" };
const PARKING: Record<string, ParkingKind> = {
  "Street Parking": "street",
  "Private Parking": "private",
  Driveway: "driveway",
  "Paid Parking": "paid",
  "No Parking": "none",
};
const USE: Record<string, UseKind> = {
  Vacant: "vacant",
  Tenanted: "lived-in",
  "Owner-occupied": "lived-in",
  "Already on Airbnb": "airbnb",
  "Under refurbishment": "refurb",
};

/** Steps where looking inside the property is the point. */
const INTERIOR_STEPS = new Set<FlowStepId>(["condition", "situation"]);
/** Steps about the plot around the home (parking, other properties). */
const SITE_STEPS = new Set<FlowStepId>(["details"]);

export function modelStateFromAnswers(
  a: Pick<
    EnquiryAnswers,
    | "goal"
    | "condition"
    | "propertyType"
    | "bedrooms"
    | "parking"
    | "otherProperties"
    | "currentUse"
    | "furnished"
    | "furnishingPlan"
  >,
  step: FlowStepId | "done"
): ModelState {
  const bedrooms =
    a.bedrooms === "Studio" ? 0 : a.bedrooms ? Math.min(parseInt(a.bedrooms, 10) || 2, 7) : 2;

  let portfolio = 0;
  if (a.otherProperties === "Yes (Up to 5)") portfolio = 1;
  else if (a.otherProperties === "Yes (More than 5)") portfolio = 2;
  else if (!a.otherProperties && a.goal === "Manage multiple properties on short-lets") portfolio = 1;

  return {
    type: TYPE[a.propertyType] ?? "house",
    bedrooms,
    finish: FINISH[a.condition] ?? 2,
    parking: PARKING[a.parking] ?? "unset",
    portfolio,
    use: USE[a.currentUse] ?? "",
    furnishing:
      a.furnished === "Unfurnished" ? "none" : a.furnished === "Partly furnished" ? "partial" : "full",
    plan:
      a.furnishingPlan === "Elevate to furnish end-to-end"
        ? "elevate"
        : a.furnishingPlan === "I'll furnish it myself"
          ? "self"
          : "",
    focus: step === "done" ? "exterior" : INTERIOR_STEPS.has(step) ? "interior" : SITE_STEPS.has(step) ? "site" : "exterior",
    celebrate: step === "done",
  };
}

/** One-line caption under the model, e.g. "House · 3 bedrooms · Good finish · Driveway". */
export function describeModel(
  a: Pick<EnquiryAnswers, "propertyType" | "bedrooms" | "condition" | "parking" | "furnished" | "otherProperties" | "goal">
): string {
  const parts: string[] = [];
  parts.push(a.propertyType || "Your property");
  if (a.bedrooms) parts.push(a.bedrooms === "Studio" ? "Studio" : `${a.bedrooms} bedroom${a.bedrooms === "1" ? "" : "s"}`);
  if (a.condition) parts.push(`${a.condition} finish`);
  if (a.furnished) parts.push(a.furnished);
  if (a.parking) parts.push(a.parking);
  if (a.otherProperties?.startsWith("Yes") || (!a.otherProperties && a.goal === "Manage multiple properties on short-lets")) {
    parts.push("Portfolio view");
  }
  return parts.join(" · ");
}
