import type { ProcessStep } from "@/components/site/ProcessTabs";

/** From the London Airbnb management and guaranteed rent pages on elevatelivingestates.com. */
export const LONDON_PROCESS: ProcessStep[] = [
  {
    title: "Application & approval",
    intro:
      "Once you've completed our free valuation form, we review your application and run a standard background check on your property. That lets us give you a quick, accurate estimate of your potential monthly earnings, including:",
    points: [
      "Setting your property up as a high-performing holiday rental",
      "Flexible letting or fixed-term letting: the best option for you",
      "Your projected average daily rate, based on market trends",
    ],
    outro: "Once we've assessed your property's potential, we'll arrange a viewing at the earliest convenience.",
  },
  {
    title: "Agreement & viewing",
    intro:
      "After our visit, if we're both happy with the property's condition and keen to go ahead, we send over a comprehensive property management contract for you to review. It sets out:",
    points: [
      "Our management approach: how we handle everything from guest communication and bookings to maintenance and admin",
      "A flexible fee structure, tailored to your property, with full clarity on costs",
      "Pre-approved work: if anything needs improving, a clear plan and timeline",
    ],
    outro: "We welcome suggestions from owners, so the partnership works well for both of us.",
  },
  {
    title: "Contract & onboarding",
    intro: "Once you've reviewed and signed the contract, onboarding begins to get your property ready for guests:",
    points: [
      "Property information: floor plans, amenities, high-resolution photos and neighbourhood highlights",
      "Optimisation for short and medium-term stays: furniture, décor and making the most of key spaces",
      "Legal and safety compliance with London regulations and safety standards",
    ],
    outro: "When onboarding is complete, we start marketing your property and securing its first bookings.",
  },
  {
    title: "Marketing & optimisation",
    intro: "With your property set up in our system, we launch a marketing campaign to maximise exposure and attract high-quality guests:",
    points: [
      "Listings set up and continually improved across the major online travel agents, for high visibility and competitive pricing",
      "Professional photography and compelling descriptions that stand out",
      "Promotion across our own channels: Facebook, Instagram, YouTube, TikTok and our email list",
    ],
    outro: "The aim: make your listing a top choice in your area, from South East London to Notting Hill.",
  },
];
