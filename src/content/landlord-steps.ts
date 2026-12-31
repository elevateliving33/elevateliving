/** How it works for landlords. Shared by the landing page, /management and /co-hosting, so they always match. */
export const LANDLORD_STEPS = [
  {
    title: "Requirements gathering",
    body: "Tell us about your property and your goals. We assess it, agree a pricing strategy and send your income estimate within 24 hours.",
    points: ["Your property and your goals", "Pricing strategy", "Income estimate within 24 hours"],
  },
  {
    title: "Property set-up",
    body: "We take care of the photography, the listing, and the cleaning and maintenance schedules. Most homes are live within 7 days.",
    points: ["Professional photography", "Listing creation & optimisation", "Cleaning & maintenance schedules", "Going live on Airbnb & more"],
  },
  {
    title: "Guests stay, you get paid",
    body: "We run bookings, guests and upkeep around the clock. You receive your income, with regular performance reports.",
    points: ["24/7 guest support", "Upkeep between stays", "Regular performance reports"],
  },
] as const;

/** Management and co-hosting only: guaranteed rent is a lease with its own agreed term. */
export const NO_FIXED_CONTRACT = "No fixed contract. Leave any time with 30 days' notice.";
