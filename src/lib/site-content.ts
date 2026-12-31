/** Public contact details, taken from elevatelivingestates.com. */
export const CONTACT = {
  phone: "0333 050 7939",
  phoneHref: "tel:+443330507939",
  email: "enquiries@elevatelivingestates.com",
  emailHref: "mailto:enquiries@elevatelivingestates.com",
  /** Partnerships team: landlord enquiries from the landing page. */
  landlordEmail: "partners@elevatelivingestates.com",
  /** Data protection contact, from the privacy policy. */
  privacyEmail: "hello@elevatelivingestates.com",
  whatsappHref: "https://wa.me/447413673663",
  website: "https://www.elevatelivingestates.com",
  tiktok: "https://www.tiktok.com/@elevatelivingestates",
  instagram: "https://www.instagram.com/elevatelivingstays",
  youtube: "https://www.youtube.com/@elevatelivingestates",
  companyNumber: "15391939",
  address: { street: "20-22 Wenlock Road", city: "London", postcode: "N1 7GU" },
};

/** Guest bookings run through Guesty; enquiries through the team's ClickUp form. */
export const BOOKING = {
  guestyProperty: (id: string) => `https://elevatelivingestates.guestybookings.com/en/properties/${id}`,
  enquiryForm: "https://forms.clickup.com/9012451884/f/8cjy6hc-2992/GA2CLJZYIRPAGDXVYM",
};

/** The landlord estimate form (the landing page). */
export const ESTIMATE_PATH = "/onboarding";

/** Strip across the top of the landing page. Swap in a seasonal offer here. */
export const OFFER_BAR = {
  text: "Free short-let income estimate within 24 hours",
  detail: "Management from 12% · No fixed contract · Most homes live within 7 days",
};

/** Strip across the top of the main site, for guests. */
export const SITE_OFFER_BAR = {
  text: "Staying 7 nights or more? Save up to 12.5%",
  detail: "Book now, pay later available",
  href: "/special-offers",
};

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

/** Landlord services, shown as a menu in the header. */
export const LANDLORD_LINKS: NavLink[] = [
  { label: "Short-let management", href: "/management", description: "Full-service Airbnb management from 12%." },
  { label: "Co-hosting", href: "/co-hosting", description: "Keep some control. We run guests and pricing." },
  { label: "Airbnb management in London", href: "/airbnb-management", description: "Hands-free management across London." },
  { label: "Guaranteed rent", href: "/guaranteed-rent", description: "Fixed monthly rent for up to 5 years." },
];

export const MAIN_NAV: NavLink[] = [
  { label: "Our homes", href: "/properties" },
  { label: "Special offers", href: "/special-offers" },
  { label: "About us", href: "/about-us" },
  { label: "FAQs", href: "/faq-s" },
];

export const FOOTER_NAV: { title: string; links: NavLink[] }[] = [
  {
    title: "Guests",
    links: [
      { label: "Our homes", href: "/properties" },
      { label: "Special offers", href: "/special-offers" },
      { label: "Book now, pay later", href: "/payment-plan" },
      { label: "Refer a guest", href: "/short-stay-referral" },
      { label: "Booking terms", href: "/booking-terms-and-conditions" },
      { label: "Cancellation policy", href: "/cancellation-policy" },
    ],
  },
  {
    title: "Landlords",
    links: [
      { label: "Free income estimate", href: ESTIMATE_PATH },
      ...LANDLORD_LINKS.map(({ label, href }) => ({ label, href })),
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about-us" },
      { label: "FAQs", href: "/faq-s" },
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "GDPR compliance", href: "/gdpr-compliance" },
    ],
  },
];
