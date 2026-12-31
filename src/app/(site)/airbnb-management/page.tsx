import Link from "next/link";
import { ArrowRight, CalendarCheck, PoundSterling, Phone, Smile } from "lucide-react";
import { ProcessTabs } from "@/components/site/ProcessTabs";
import { Areas, DarkSection, LandlordCta, LightSection, SectionHead, Suitability, TileGrid } from "@/components/site/landlord";
import { PageHero } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { MANAGEMENT_AREAS } from "@/content/areas";
import { LONDON_PROCESS } from "@/content/process";
import { PROPERTIES } from "@/lib/properties";
import { CONTACT, ESTIMATE_PATH } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/airbnb-management");
}

const BENEFITS = [
  { icon: CalendarCheck, title: "Higher occupancy", body: "Proven strategies that boost bookings and fill more nights." },
  { icon: PoundSterling, title: "More rental income", body: "Effective pricing and property management that grow your earnings." },
  { icon: Smile, title: "Exceptional guest stays", body: "Seamless service and thoughtful touches that bring guests back and earn glowing reviews." },
];

export default function AirbnbManagementPage() {
  const crescent = PROPERTIES[2];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Airbnb management in London"
        title={
          <>
            Managing an Airbnb <span className="text-brand-300">isn&apos;t a holiday.</span>
          </>
        }
        lead="Guest messages, turnovers and enquiries take time, especially if you're not based in or near London. We offer new and experienced London landlords seamless, hands-free management that minimises stress and maximises returns. No fixed contract: leave any time with 30 days' notice."
        image={crescent.image}
        imageAlt={`Bedroom at ${crescent.name}, ${crescent.area}`}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Free Airbnb valuation</p>
            <p className="mt-1 text-sm text-muted">See what your London property could earn each month.</p>
          </div>
        }
        actions={
          <>
            <Link href={ESTIMATE_PATH} className={BTN.primary}>
              Discover your potential earnings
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
          title="From valuation to first booking, in four steps."
          lead="A clear process, with you in the loop at every stage."
        />
        <div data-reveal style={d(2)} className={GAP}>
          <ProcessTabs steps={LONDON_PROCESS} label="How Airbnb management works" />
        </div>
      </LightSection>

      <DarkSection labelledBy="benefits-title">
        <SectionHead
          dark
          n="02"
          eyebrow="Partner with an expert"
          id="benefits-title"
          title={
            <>
              We handle it all, <span className="text-brand-300">you earn more.</span>
            </>
          }
          lead="Guest management, bookings, changeovers and enquiries: with deep experience of the London market, our team keeps your property full and your guests happy."
        />
        <TileGrid items={BENEFITS} />
      </DarkSection>

      <Suitability n="03" />
      <Areas n="04" groups={MANAGEMENT_AREAS} service="Airbnb management" />
      <LandlordCta
        title={
          <>
            Unlock your property&apos;s <span className="text-brand-300">full potential.</span>
          </>
        }
        lead="Business travellers, short lets or extended stays: we'll build a strategy around your London property. Not sure it's a fit? Ask us."
      />
    </>
  );
}
