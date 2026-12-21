/**
 * Every public page the team can edit SEO for, with the default title and
 * description each one ships with. The admin SEO panel (/admin → SEO) stores
 * overrides in the `page_seo` table; a blank override falls back to these.
 *
 * Adding a page: add it here, then call `pageMetadata("/its-path")` from its
 * `generateMetadata` (see src/lib/seo.ts).
 */
import { LEGAL } from "@/content/legal";
import { PROPERTIES, type Property } from "./properties";
import type { SeoGroup } from "./seo-config";

export interface SeoImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface SeoPageDefaults {
  path: string;
  /** Plain-English name shown in the admin list. */
  label: string;
  group: SeoGroup;
  title: string;
  description: string;
  /** True when `title` is the whole <title> (no " | Elevate Living Estates" suffix). */
  absoluteTitle?: boolean;
  /** Social-share title/description when they differ from the search ones. */
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: SeoImage;
}

const STATIC_PAGES: SeoPageDefaults[] = [
  {
    path: "/",
    label: "Home",
    group: "Main",
    title: "Serviced Accommodation in London & Northampton | Elevate Living Estates",
    absoluteTitle: true,
    description:
      "Fully serviced homes in London and Northampton for business, relocation and family stays, from a few nights to a few months. Plus short-let management for landlords from 12%.",
  },
  {
    path: "/properties",
    label: "Our homes (list)",
    group: "Homes",
    title: "Our homes: serviced houses & apartments",
    description:
      "Fully furnished serviced houses and apartments in Wembley, Brent Cross, Bromley and Northampton. Self check-in, free parking, super-fast Wi-Fi and discounts on longer stays.",
  },
  {
    path: "/about-us",
    label: "About us",
    group: "Main",
    title: "About us",
    description:
      "Elevate Living Estates is a premium serviced accommodation company offering fully furnished homes for business professionals, tourists and relocating families.",
  },
  {
    path: "/faq-s",
    label: "FAQs",
    group: "Main",
    title: "Frequently asked questions",
    description:
      "Answers for guests (check-in, payments, parking, house rules) and for landlords (fees, going live, guaranteed rent).",
  },
  {
    path: "/onboarding",
    label: "Landlord estimate (landing page)",
    group: "Landlords",
    title: "Short-Let Property Management for Landlords | Elevate Living Estates",
    absoluteTitle: true,
    description:
      "Airbnb & serviced accommodation management from 12%. Tell us about your property in 2 minutes and get your short-let income estimate within 24 hours.",
    ogTitle: "More income. Zero hassle. | Elevate Living Estates",
    ogDescription:
      "Short-let management from 12%. See what your property could earn: free estimate within 24 hours.",
  },
  {
    path: "/management",
    label: "Management from 12%",
    group: "Landlords",
    title: "Airbnb & serviced accommodation management from 12%",
    description:
      "Hassle-free short-let management for maximum returns. Listing, pricing, guests, cleaning and maintenance handled, with most homes live within 7 days.",
  },
  {
    path: "/co-hosting",
    label: "Co-hosting from 10%",
    group: "Landlords",
    title: "Short-let co-hosting from 10%",
    description:
      "A trusted co-host for your Airbnb: guest communication, check-ins, pricing and listing optimisation, while you keep control of cleaning and maintenance.",
  },
  {
    path: "/airbnb-management",
    label: "Airbnb management in London",
    group: "Landlords",
    title: "Airbnb management in London",
    description:
      "Hands-free Airbnb and serviced accommodation management for London landlords: guests, bookings, changeovers and enquiries handled. Get a free Airbnb valuation.",
  },
  {
    path: "/guaranteed-rent",
    label: "Guaranteed rent",
    group: "Landlords",
    title: "Guaranteed rent for landlords",
    description:
      "Guaranteed rent on a long-term contract of up to 5 years: no voids, no rent arrears and no agency fees. Get a free guaranteed rent quote.",
  },
  {
    path: "/special-offers",
    label: "Special offers",
    group: "Guests",
    title: "Special offers",
    description:
      "Save up to 12.5% on stays of 7 or 28+ nights, ask for special rates on multiple Monday-to-Friday stays, and spread the cost with Book Now, Pay Later.",
  },
  {
    path: "/payment-plan",
    label: "Book now, pay later",
    group: "Guests",
    title: "Book now, pay later",
    description:
      "Secure your stay today and spread the cost: pay 50% when you book and the rest closer to check-in. Contact us to set up a payment plan.",
  },
  {
    path: "/short-stay-referral",
    label: "Guest referral (earn 5%)",
    group: "Guests",
    title: "Refer a guest and earn 5%",
    description:
      "Know someone who needs a short stay? Refer them to Elevate Living Estates and earn 5% of their total reservation.",
  },
];

const LEGAL_PAGES: SeoPageDefaults[] = [
  {
    path: LEGAL.booking.path,
    label: LEGAL.booking.title,
    group: "Legal",
    title: "Booking terms & conditions",
    description:
      "The terms that apply when you book a stay with Elevate Living Estates: payments, your stay, deposits, charges and house rules.",
  },
  {
    path: LEGAL.cancellation.path,
    label: LEGAL.cancellation.title,
    group: "Legal",
    title: "Cancellation policy",
    description:
      "Refunds, rescheduling and changes for stays booked directly with Elevate Living Estates.",
  },
  {
    path: LEGAL.gdpr.path,
    label: LEGAL.gdpr.title,
    group: "Legal",
    title: "GDPR compliance",
    description:
      "How Elevate Living Estates works in line with GDPR for guests, partners and employees.",
  },
  {
    path: LEGAL.privacy.path,
    label: LEGAL.privacy.title,
    group: "Legal",
    title: "Privacy policy",
    description:
      "How Elevate Living Estates collects, uses and protects your personal information.",
  },
];

/** The default SEO for one home, built from its entry in src/lib/properties.ts. */
export function propertySeoDefaults(p: Property): SeoPageDefaults {
  return {
    path: `/properties/${p.slug}`,
    label: `${p.name}, ${p.area}`,
    group: "Homes",
    title: `${p.name}, ${p.area}: ${p.kind} sleeping ${p.guests}`,
    description: p.summary,
    ogImage: {
      url: p.image.src,
      width: p.image.width,
      height: p.image.height,
      alt: `${p.name}, ${p.area}`,
    },
  };
}

export const SEO_PAGES: SeoPageDefaults[] = [
  ...STATIC_PAGES,
  ...PROPERTIES.map(propertySeoDefaults),
  ...LEGAL_PAGES,
];

const BY_PATH = new Map(SEO_PAGES.map((p) => [p.path, p]));

export function findSeoPage(path: string): SeoPageDefaults | undefined {
  return BY_PATH.get(path);
}
