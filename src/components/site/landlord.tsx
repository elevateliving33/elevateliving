import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { ArrowRight, Building, Building2, CircleCheck, DoorOpen, Gem, Home, KeyRound, Phone, Users } from "lucide-react";
import { Faq } from "@/components/landing/Faq";
import type { FaqItem } from "@/content/faqs";
import { PROPERTIES } from "@/lib/properties";
import { CONTACT, ESTIMATE_PATH } from "@/lib/site-content";
import { AreaTabs } from "./AreaTabs";
import { ContactCard, CtaPanel } from "./sections";
import { BTN, Eyebrow, GAP, Glow, WRAP, d } from "./ui";

const WHO_FOR = [
  { icon: Building2, title: "Apartment blocks", body: "Turn a development into a high-yield asset with block management." },
  { icon: Gem, title: "Luxury & unique", body: "Modern mansions or rural retreats, run as exceptional guest experiences." },
  { icon: Home, title: "Houses", body: "Turn residential homes into high-performing short lets." },
  { icon: KeyRound, title: "Homeowners", body: "Completely hands-free: bookings to maintenance, while you enjoy the returns." },
  { icon: DoorOpen, title: "Single apartments", body: "Make your apartment a standout listing with dedicated management." },
  { icon: Users, title: "Hosts & landlords", body: "Scale your serviced accommodation business, one property or many." },
];

/** Section heading row: eyebrow + title on the left, a lead on the right. */
export function SectionHead({ n, eyebrow, id, title, lead, dark = false }: { n: string; eyebrow: string; id: string; title: ReactNode; lead?: ReactNode; dark?: boolean }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
      <div data-reveal>
        <Eyebrow n={n} dark={dark}>
          {eyebrow}
        </Eyebrow>
        <h2 id={id} className={`mt-4 text-title ${dark ? "" : "text-navy-950"}`}>
          {title}
        </h2>
      </div>
      {lead && (
        <div data-reveal style={d(1)} className={`max-w-xl text-lead lg:pb-1 ${dark ? "text-white/80" : "text-muted"}`}>
          {lead}
        </div>
      )}
    </div>
  );
}

/** Dark section wrapper with the usual glows. */
export function DarkSection({ id, labelledBy, children }: { id?: string; labelledBy: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="screen-section grain relative overflow-clip bg-navy-950 text-white">
      <Glow className="-right-40 -top-40 bg-brand-500/20" />
      <Glow className="-bottom-48 -left-40 bg-navy-600/40" />
      <div className={WRAP}>{children}</div>
    </section>
  );
}

export function LightSection({ id, labelledBy, children }: { id?: string; labelledBy: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="screen-section bg-ivory">
      <div className={WRAP}>{children}</div>
    </section>
  );
}

/** Feature tiles on a dark section. */
export function TileGrid({
  items,
  cols = "lg:grid-cols-3",
  row = false,
}: {
  items: { icon: ComponentType<{ className?: string }>; title: string; body: string }[];
  cols?: string;
  /** Icon beside the text: shorter tiles for longer lists. */
  row?: boolean;
}) {
  return (
    <ul className={`${GAP} grid gap-3 sm:grid-cols-2 ${cols} lg:gap-4`}>
      {items.map(({ icon: Icon, title, body }, i) => (
        <li
          key={title}
          data-reveal
          style={d(Math.min(i, 5) + 1)}
          className={`group rounded-3xl bg-white/[0.045] ring-1 ring-inset ring-white/10 transition duration-300 hover:bg-white/[0.08] hover:ring-white/20 ${row ? "flex gap-4 p-5 lg:p-6" : "p-6"}`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/25 transition group-hover:scale-105">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h3 className={`font-sans text-[15px] font-semibold ${row ? "" : "mt-5"}`}>{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/75">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function WhoFor({ n, service }: { n: string; service: string }) {
  return (
    <DarkSection labelledBy="who-title">
      <SectionHead
        dark
        n={n}
        eyebrow="Who it's for"
        id="who-title"
        title={
          <>
            Every kind of property, <span className="text-brand-300">every scale.</span>
          </>
        }
        lead={`From local homes to luxury retreats, single apartments to whole portfolios: our ${service} adapts to your property and your goals.`}
      />
      <TileGrid items={WHO_FOR} />
    </DarkSection>
  );
}

const DESIRABLE = [
  "In a popular or high-demand area",
  "Parking for guests",
  "A garden or outdoor space",
  "Finished to a high standard, with stylish interiors",
];

/** "Is your property suitable?" with the free valuation CTA. */
export function Suitability({ n }: { n: string }) {
  return (
    <LightSection labelledBy="suitable-title">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-reveal>
          <Eyebrow n={n}>Is your property suitable?</Eyebrow>
          <h2 id="suitable-title" className="mt-4 text-title text-navy-950">
            The simple answer: <span className="text-brand-500">yes.</span>
          </h2>
          <p className="mt-4 max-w-lg text-lead text-muted">
            Every type of property can do well on Airbnb, from a one-bedroom flat to a six-bedroom townhouse. Our free
            valuation looks at location, size and standard to estimate what yours could earn each month.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={ESTIMATE_PATH} className={BTN.primary}>
              Get my free valuation
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a href={CONTACT.phoneHref} className={BTN.ghostLight}>
              <Phone className="h-4 w-4" aria-hidden />
              <span className="tabular-nums">{CONTACT.phone}</span>
            </a>
          </div>
        </div>
        <div data-reveal style={d(1)} className="rounded-[28px] bg-white p-7 ring-1 ring-navy-900/[0.07] sm:p-9">
          <p className="text-sm font-semibold text-navy-950">The highest-earning homes are usually:</p>
          <ul className="mt-4 space-y-3">
            {DESIRABLE.map((t) => (
              <li key={t} className="flex gap-3 rounded-2xl bg-ivory px-4 py-3.5 text-[15px] text-navy-900">
                <CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-500" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">Missing one? Not a problem. We&apos;ll tell you honestly what your property could earn.</p>
        </div>
      </div>
    </LightSection>
  );
}

export function Areas({ n, groups, service }: { n: string; groups: { label: string; areas: string[] }[]; service: string }) {
  return (
    <DarkSection labelledBy="areas-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div data-reveal>
          <Eyebrow n={n} dark>
            Where we work
          </Eyebrow>
          <h2 id="areas-title" className="mt-4 text-title">
            {service} across London <span className="text-brand-300">and beyond.</span>
          </h2>
          <p className="mt-4 max-w-md text-lead text-white/80">Don&apos;t see your area? Ask anyway: we review enquiries from landlords across the UK.</p>
        </div>
        <div data-reveal style={d(1)}>
          <AreaTabs groups={groups} />
        </div>
      </div>
    </DarkSection>
  );
}

export function LandlordFaqSection({ n, items, title = "Landlord FAQs" }: { n: string; items: FaqItem[]; title?: string }) {
  // Long lists start closed, so the section still fits one screen.
  const firstOpen = items.length > 6 ? -1 : 0;
  return (
    <LightSection labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(2.5rem,6vw,6rem)]">
        <div data-reveal>
          <Eyebrow n={n}>Questions</Eyebrow>
          <h2 id="faq-title" className="mt-4 text-title text-navy-950">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-lead text-muted">Straight answers on fees, timings and how we work.</p>
          <div className="mt-[clamp(1.5rem,4vh,2.5rem)]">
            <ContactCard email={CONTACT.landlordEmail} />
          </div>
        </div>
        <div data-reveal style={d(1)}>
          <Faq items={items} defaultOpen={firstOpen} />
        </div>
      </div>
    </LightSection>
  );
}

const REFERRAL_STEPS = [
  { title: "Refer a property owner", body: "A friend, a colleague or a client. Agents with short-let enquiries they can't take on are welcome too." },
  { title: "They sign up", body: "We take care of everything: listing, guests, cleaning, maintenance and maximising their income." },
  { title: "You're rewarded", body: "For every successful referral: a payment, a gift card or a discount on our services. The more you refer, the more you earn." },
];

export function LandlordReferral({ n }: { n: string }) {
  return (
    <DarkSection labelledBy="referral-title">
      <SectionHead
        dark
        n={n}
        eyebrow="Referral programme"
        id="referral-title"
        title={
          <>
            Know a landlord? <span className="text-brand-300">Earn a reward.</span>
          </>
        }
        lead="We reward anyone who introduces us to property owners who need professional short-let management."
      />
      <ol className={`${GAP} grid gap-3 lg:grid-cols-3 lg:gap-4`}>
        {REFERRAL_STEPS.map((s, i) => (
          <li key={s.title} data-reveal style={d(i + 1)} className="rounded-3xl bg-white/[0.045] p-6 ring-1 ring-inset ring-white/10 lg:p-7">
            <span className="font-display text-stat text-brand-300">0{i + 1}</span>
            <h3 className="mt-4 text-subheading">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{s.body}</p>
          </li>
        ))}
      </ol>
      <div data-reveal style={d(4)} className="mt-8">
        <a href={`mailto:${CONTACT.landlordEmail}?subject=Landlord%20referral`} className={BTN.primary}>
          Start referring
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </a>
      </div>
    </DarkSection>
  );
}

/** Closing panel on the landlord pages. */
export function LandlordCta({ title, lead }: { title: ReactNode; lead: string }) {
  return (
    <CtaPanel
      id="cta-title"
      eyebrow="Free, no-obligation estimate"
      title={title}
      lead={lead}
      image={PROPERTIES[2].image}
      note={{ label: "Typical time to go live", value: "About 7 days" }}
      actions={
        <>
          <Link href={ESTIMATE_PATH} className={BTN.primary}>
            Get my free estimate
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <a href={CONTACT.phoneHref} className={BTN.ghostDark}>
            <Phone className="h-4 w-4" aria-hidden />
            <span className="tabular-nums">{CONTACT.phone}</span>
          </a>
        </>
      }
    />
  );
}

export const PROPERTY_TYPES = [
  { icon: Building2, title: "Apartment blocks", body: "Turn your development into a revenue-generating venture from day one. We can rent the entire block." },
  { icon: Home, title: "Single houses", body: "Hassle-free guaranteed rent: relax knowing your home is in trusted hands and the rent arrives every month." },
  { icon: DoorOpen, title: "Single apartments", body: "Guaranteed rent for your apartment. Disappointed by past tenants? Make sure it never happens again." },
  { icon: Building, title: "Portfolios", body: "No more unpredictable rent or letting agent fees: one reliable tenant for your entire portfolio." },
];
