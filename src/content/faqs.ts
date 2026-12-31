/**
 * FAQs. Guest answers are drawn from the booking terms and the homes' listings;
 * guaranteed rent answers are Elevate's own, from elevatelivingestates.com.
 * Separate paragraphs in an answer with a blank line ("\n\n").
 */
export interface FaqItem {
  q: string;
  a: string;
}

export const GUEST_FAQS: FaqItem[] = [
  {
    q: "What time are check-in and check-out?",
    a: "Check-in is from 3pm and check-out is by 10am. Early check-in or late check-out can often be arranged in advance, subject to availability and a small fee.",
  },
  {
    q: "How do I get into the property?",
    a: "Every home has 24/7 self check-in, through a lockbox or KeyNest. We send you the check-in details and directions before you arrive.",
  },
  {
    q: "What do you need from me before I arrive?",
    a: "The lead guest completes our short reservation form, agrees to our booking terms and provides a UK government-issued photo ID or passport. We also place a £200 pre-authorisation on your card. It's a hold, not a payment, and we only charge it if there's damage, loss or a breach of our terms.",
  },
  {
    q: "Can I stay for a month or longer?",
    a: "Yes. All our homes welcome stays of 28 nights or more, and longer stays come with discounts of up to 12.5%. Bookings of more than three months are agreed directly with our director.",
  },
  {
    q: "Can I spread the cost of my stay?",
    a: "Yes. With Book Now, Pay Later you can pay 50% when you book and the rest closer to your check-in date. Get in touch and we'll set up a plan that works for you.",
  },
  {
    q: "Is there parking and Wi-Fi?",
    a: "Every home has free parking, either on site or on the street, and free super-fast Wi-Fi (over 516 Mbps). Crescent House in Bromley has secured parking for two cars or vans.",
  },
  {
    q: "Are pets allowed?",
    a: "Pets aren't allowed, except assistance dogs or where we've agreed it with you in advance.",
  },
  {
    q: "Can I smoke in the property?",
    a: "No. All our homes are strictly non-smoking. Evidence of smoking inside leads to a £1,000 charge to cover specialist cleaning.",
  },
  {
    q: "I booked through Airbnb or Booking.com. Which cancellation policy applies?",
    a: "The policy shown on your booking confirmation. Our own cancellation policy covers bookings made directly with us, by phone, email or on our website.",
  },
];

export const LANDLORD_FAQS: FaqItem[] = [
  {
    q: "How much does Elevate charge?",
    a: "Our Airbnb and serviced accommodation management starts from 12%. Your estimate sets out the exact fee for your property, with no hidden extras.",
  },
  {
    q: "Am I tied into a contract?",
    a: "No. There's no fixed contract on management or co-hosting: you can leave any time with 30 days' notice. Guaranteed rent works differently. It's a lease, so we agree the term and break clause with you.",
  },
  {
    q: "How quickly can my property go live?",
    a: "Once we've agreed terms, most properties are live within about 7 days. That covers photography, the listing and setting up cleaning and maintenance.",
  },
  {
    q: "My property is unfurnished. Can you still help?",
    a: "Yes. You can furnish it yourself with our guidance, or we can take care of furnishing end-to-end: design, sourcing, installation and styling. Let us know which you prefer in the form.",
  },
  {
    q: "My property is currently tenanted or on a long let. Is that a problem?",
    a: "Not at all. Many landlords come to us to switch a long-let property to short let. Tell us your current situation and we'll plan the timing with you.",
  },
  {
    q: "What happens after I send my details?",
    a: "We review your property and come back to you within 24 hours with your short-let income estimate. There's no obligation to go ahead.",
  },
  {
    q: "Where do you operate?",
    a: "We run homes across Northampton and London (Wembley, Brent Cross and Bromley) and review enquiries from landlords across the UK.",
  },
];

export const GUARANTEED_RENT_FAQS: FaqItem[] = [
  {
    q: "Who will be staying in my property?",
    a: "Our typical guests are professionals on a secondment of 3 to 6 months, usually from the corporate sector, as well as people relocating within the UK for work. They would rather stay in a spacious private apartment than a hotel, but still want many of the services a hotel provides.",
  },
  {
    q: "How do I know you will pay the rent and look after my property?",
    a: "Landlords are our key partners. We will not let standards drop or risk a reputation as an untrustworthy company, so we pay the rent on time and behave as excellent tenants.\n\nOur whole business is built on unrivalled service, quality accommodation and great value. We rely on an exemplary reputation with landlords and estate agents, and we make sure the rent is paid on time for every property.",
  },
  {
    q: "What are the terms of your lease?",
    a: "An agreed break clause, an undertaking to attend to all maintenance and upkeep immediately, and rent paid monthly in advance. The standard term is 3 to 5 years, but it's flexible: we assess every deal individually.",
  },
  {
    q: "What happens if my property is empty? Do I still get paid?",
    a: "Yes. Your full rent is paid whether the property is occupied or not. This is set out clearly in your lease.",
  },
  {
    q: "Why will my property be better kept than by a private tenant?",
    a: "Every property we take on is professionally cleaned and serviced every week. We insist on weekly cleaning so we can inspect the property and make sure standards never drop. Maintenance issues are dealt with immediately by our in-house team.\n\nThe result is a property looked after better than by a private tenant, with dilapidations at the end of the tenancy kept to a minimum. We keep every property in showroom condition.",
  },
  {
    q: "Can I inspect my property?",
    a: "Absolutely. The lease includes a clause allowing you to visit. We just ask for 48 hours' notice so we can make arrangements that won't inconvenience the current guest.",
  },
  {
    q: "Who looks after maintenance?",
    a: "Any repairs needed because of us or our guests are our responsibility. As with a traditional tenancy, the owner remains responsible for general maintenance and white goods.\n\nAs a gesture of goodwill, we cover maintenance costs of up to £250 a year. For example, if a boiler repair costs £120, we pay it. We arrange and manage all the work, and if costs go over £250 we'll talk to you first.",
  },
  {
    q: "What do you do with the properties?",
    a: "We provide high-quality short-term serviced accommodation for business clients and guests staying away from home. To meet demand, we work with landlords on a guaranteed rent basis.\n\nIt's a specialist, time-intensive service that lets us charge a nightly rate above our rent and running costs: that's how we make our profit. Landlords in our guaranteed rent scheme pay no fees at all.",
  },
  {
    q: "I have more than one property. Can I get guaranteed rent for all of them?",
    a: "Yes. We're happy to offer guaranteed rent on multiple properties or whole portfolios, provided they meet our criteria. Several landlords have made their entire portfolio hands-free this way.",
  },
];
