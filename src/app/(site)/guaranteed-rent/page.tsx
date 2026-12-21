import Link from "next/link";
import { ArrowRight, BadgePoundSterling, CalendarRange, Phone, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { ProcessTabs } from "@/components/site/ProcessTabs";
import { Areas, DarkSection, LandlordCta, LandlordFaqSection, LightSection, PROPERTY_TYPES, SectionHead, TileGrid } from "@/components/site/landlord";
import { PageHero } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { GUARANTEED_RENT_AREAS } from "@/content/areas";
import { GUARANTEED_RENT_FAQS } from "@/content/faqs";
import { LONDON_PROCESS } from "@/content/process";
import { PROPERTIES } from "@/lib/properties";
import { CONTACT, ESTIMATE_PATH } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/guaranteed-rent");
}

const WHY = [
  { icon: BadgePoundSterling, title: "Rent, every month", body: "Your full rent is paid whether the property is occupied or not." },
  { icon: CalendarRange, title: "Up to 5 years", body: "A secure, long-term contract, usually 3 to 5 years, with an agreed break clause." },
  { icon: ShieldCheck, title: "No fees, no arrears", body: "No void periods, no rent arrears and no agency fees, ever." },
  { icon: Sparkles, title: "Cleaned every week", body: "We clean and inspect weekly, so your property stays in showroom condition." },
  { icon: Wrench, title: "Maintenance covered", body: "We arrange repairs and cover up to £250 of maintenance costs a year." },
];

export default function GuaranteedRentPage() {
  const leyside = PROPERTIES[3];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Guaranteed rent"
        title={
          <>
            Guaranteed rent, <span className="text-brand-300">without the worry.</span>
          </>
        }
        lead="Reliable monthly income on a long-term contract: no voids, no rent arrears and no agency fees. We guarantee at least fair market value and keep your property in showroom condition."
        image={leyside.image}
        imageAlt={`Bedroom at ${leyside.name}, ${leyside.area}`}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Guaranteed income for</p>
            <p className="font-display text-3xl font-medium">Up to 5 years</p>
          </div>
        }
        actions={
          <>
            <Link href={ESTIMATE_PATH} className={BTN.primary}>
              Get a free quote
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a href={CONTACT.phoneHref} className={BTN.ghostDark}>
              <Phone className="h-4 w-4" aria-hidden />
              <span className="tabular-nums">{CONTACT.phone}</span>
            </a>
          </>
        }
      />

      <LightSection id="how-it-works" labelledBy="how-title">
        <SectionHead
          n="01"
          eyebrow="How it works"
          id="how-title"
          title="From enquiry to guaranteed income."
          lead="Four clear steps, with you in the loop at every stage."
        />
        <div data-reveal style={d(2)} className={GAP}>
          <ProcessTabs steps={LONDON_PROCESS} label="How guaranteed rent works" />
        </div>
      </LightSection>

      <DarkSection labelledBy="why-title">
        <SectionHead
          dark
          n="02"
          eyebrow="Why guaranteed rent"
          id="why-title"
          title={
            <>
              A dependable income, <span className="text-brand-300">hands-free.</span>
            </>
          }
          lead="We provide high-quality serviced accommodation for business guests, and rent homes from landlords to do it. You get your rent; we do the rest."
        />
        <TileGrid items={WHY} cols="lg:grid-cols-5" />
      </DarkSection>

      <LightSection labelledBy="types-title">
        <SectionHead
          n="03"
          eyebrow="All homes welcome"
          id="types-title"
          title="From one flat to a whole portfolio."
          lead="We take on every type of property, provided it meets our criteria."
        />
        <ul className={`${GAP} grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4`}>
          {PROPERTY_TYPES.map(({ icon: Icon, title, body }, i) => (
            <li key={title} data-reveal style={d(i + 1)} className="rounded-3xl bg-white p-6 ring-1 ring-navy-900/[0.07]">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-950 text-white">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-sans text-[15px] font-semibold text-navy-950">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </LightSection>

      <Areas n="04" groups={GUARANTEED_RENT_AREAS} service="Guaranteed rent" />
      <LandlordFaqSection n="05" items={GUARANTEED_RENT_FAQS} title="Guaranteed rent FAQs" />
      <LandlordCta
        title={
          <>
            Get your free <span className="text-brand-300">guaranteed rent quote.</span>
          </>
        }
        lead="Tell us about your property in two minutes and we'll come back to you within 24 hours."
      />
    </>
  );
}
