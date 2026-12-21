/**
 * Single source of truth for the Landlord Enquiry form.
 *
 * Mirrors the original Fillout "Airbnb Management Form" (njDo9X1rykus) question
 * for question, plus what the client added since: the furnishing-plan
 * follow-up, a start timeline, a Driveway parking option and an
 * Owner-occupied use (from her 3D prototype Loom, Dec 2026).
 * Used by: the landing-page flow, the internal call intake, API validation,
 * the admin dashboard and the Zapier payload — so a change here changes all of
 * them together.
 */

export const ENTRY_ROUTES = ["website", "internal"] as const;
export type EntryRoute = (typeof ENTRY_ROUTES)[number];

export const ENTRY_ROUTE_LABELS: Record<EntryRoute, string> = {
  website: "Website",
  internal: "Internal (phone call)",
};

export interface ChoiceOption {
  value: string;
  /** Short supporting line shown under the option where there is room. */
  hint?: string;
}

const opts = (...values: string[]): ChoiceOption[] =>
  values.map((value) => ({ value }));

export const GOAL_OPTIONS: ChoiceOption[] = [
  {
    value: "Take the hassle out of managing my property",
    hint: "Hand over guests, cleaning and maintenance",
  },
  {
    value: "Get a short-let Income Estimate",
    hint: "See what your property could earn",
  },
  {
    value: "Turn one of my long-let properties into short let",
    hint: "Switch from an AST to serviced accommodation",
  },
  {
    value: "Manage multiple properties on short-lets",
    hint: "One partner for your whole portfolio",
  },
];

/** Ordered from least to most finished — the index drives the room illustration. */
export const CONDITION_OPTIONS: ChoiceOption[] = [
  { value: "Basic", hint: "Functional, could do with updating" },
  { value: "Average", hint: "Clean and tidy, a few dated bits" },
  { value: "Good", hint: "Recently decorated, guest-ready" },
  { value: "Luxury", hint: "High-spec finish throughout" },
];

export const PROPERTY_TYPE_OPTIONS = opts("House", "Apartment", "Other");

export const BEDROOM_OPTIONS = opts("Studio", "1", "2", "3", "4", "5", "6", "7+");

export const PARKING_OPTIONS: ChoiceOption[] = [
  { value: "Street Parking", hint: "Kerbside on the street" },
  { value: "Private Parking", hint: "Allocated off-street bay" },
  { value: "Driveway", hint: "Space in front of the property" },
  { value: "Paid Parking", hint: "Pay-to-park nearby" },
  { value: "No Parking", hint: "Pedestrian access only" },
];

export const OTHER_PROPERTIES_OPTIONS = opts(
  "No",
  "Yes (Up to 5)",
  "Yes (More than 5)"
);

export const CURRENT_USE_OPTIONS = opts(
  "Vacant",
  "Tenanted",
  "Owner-occupied",
  "Already on Airbnb",
  "Under refurbishment",
  "Other"
);

export const FURNISHED_OPTIONS: ChoiceOption[] = [
  { value: "Fully furnished", hint: "Ready for guests as it is" },
  { value: "Partly furnished", hint: "Some furniture in place" },
  { value: "Unfurnished", hint: "An empty canvas" },
];

/** New: asked only when the property is partly furnished or unfurnished. */
export const FURNISHING_PLAN_OPTIONS: ChoiceOption[] = [
  {
    value: "I'll furnish it myself",
    hint: "I'll source and set up the furniture",
  },
  {
    value: "Elevate to furnish end-to-end",
    hint: "Design, sourcing, install and styling handled for me",
  },
  {
    value: "Not sure yet",
    hint: "I'd like advice on the best option",
  },
];

/** New: asked near the end of the flow (client wanted it at step 6–7, not 2). */
export const TIMELINE_OPTIONS: ChoiceOption[] = [
  { value: "Ready to start now", hint: "The property is ready, or nearly" },
  { value: "Within the next 6 months", hint: "Planning ahead" },
  { value: "In 6–12 months", hint: "Exploring my options" },
  { value: "I don't have a property yet", hint: "Buying or researching first" },
];

/** Internal route only (matches the Fillout `Entry_Route=internal` logic). */
export const HEAR_ABOUT_US_OPTIONS = opts(
  "Phone call",
  "Email",
  "Estate-agent referral",
  "Existing-client referral",
  "Linked in Inbound",
  "Co-Hosting Marketplace",
  "Networking",
  "Other"
);

export const DEFAULT_INTERNAL_SOURCE = "Phone call";

export const NEEDS_FURNISHING_PLAN = new Set(["Partly furnished", "Unfurnished"]);

/** Steps of the public landing-page flow, in order. */
export const FLOW_STEPS = [
  { id: "goal", label: "Goal" },
  { id: "condition", label: "Condition" },
  { id: "property", label: "Property" },
  { id: "details", label: "Details" },
  { id: "situation", label: "Current use" },
  { id: "timeline", label: "Timing" },
  { id: "contact", label: "Your details" },
] as const;

export type FlowStepId = (typeof FLOW_STEPS)[number]["id"];

/** "Why we ask" notes shown under each step of the website flow. */
export const WHY_WE_ASK: Record<FlowStepId, string> = {
  goal: "Landlords come to us for different reasons. Knowing yours means the first call is about what matters to you, not a script.",
  condition: "Finish and furnishing are the biggest drivers of nightly rate and reviews, so they shape your income estimate more than anything else.",
  property: "Location, type and bedroom count tell us which guests your home suits and what comparable short-lets nearby are earning.",
  details: "Parking matters to contractors and families, two of our best-paying guest groups. A listing link lets us benchmark your current performance.",
  situation: "It tells us how quickly you could go live, and whether you'll need help with furniture before the first guest arrives.",
  timeline: "So we can plan onboarding around you. If you're still buying, we can help you judge which properties work as short-lets.",
  contact: "This is where your estimate goes, usually within 24 hours. We only pass your enquiry to a partner if you tick the box to say we can.",
};
