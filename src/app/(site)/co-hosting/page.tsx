import Link from "next/link";
import { ArrowRight, Clock, GraduationCap, PoundSterling, SlidersHorizontal, Smile, Phone } from "lucide-react";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PricingPlans } from "@/components/site/PricingPlans";
import { Areas, DarkSection, LandlordCta, LightSection, SectionHead, Suitability, TileGrid } from "@/components/site/landlord";
import { PageHero } from "@/components/site/sections";
import { BTN, Eyebrow, GAP, d } from "@/components/site/ui";
import { MANAGEMENT_AREAS } from "@/content/areas";
import { PROPERTIES } from "@/lib/properties";
import { CONTACT, ESTIMATE_PATH } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/co-hosting");
}

const PROS = [
  { icon: Clock, title: "More time, less stress", body: "Enjoy the benefits of a short let without the day-to-day hassle. Carry on with life while we run the operations." },
  { icon: GraduationCap, title: "Expertise on tap", body: "From listing optimisation to guest relations: market knowledge and best practice that keep you competitive." },
  { icon: Smile, title: "Happier guests", body: "Fast, attentive communication is the key to repeat guests, great reviews and higher occupancy." },
  { icon: PoundSterling, title: "Maximised profits", body: "Expert pricing and listing optimisation help you earn more and cut vacant nights." },
  { icon: SlidersHorizontal, title: "Flexibility", body: "Packages that fit: full support or just help with a few key areas, tailored to your goals." },
];

export default function CoHostingPage() {
  const arka = PROPERTIES[0];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Short-let co-hosting"
        title={
          <>
            Your Airbnb, <span className="text-brand-300">co-hosted.</span>
          </>
        }
        lead="A trusted partner for the day-to-day of hosting. We look after guest communication, check-ins and listing optimisation, so you get the rewards of short-let hosting without the time commitment. No fixed contract."
        image={arka.gallery[0].src}
        imageAlt={arka.gallery[0].alt}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Co-hosting from</p>
            <p className="font-display text-3xl font-medium">10%</p>
            <p className="text-sm text-muted">New hosts and experienced hosts welcome</p>
          </div>
        }
        actions={
          <>
            <Link href={ESTIMATE_PATH} className={BTN.primary}>
              Get your offer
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
        <div data-reveal>
          <HowItWorks>
            <Eyebrow n="01">How co-hosting works</Eyebrow>
            <h2 id="how-title" className="mt-4 text-title text-navy-950">
              We&apos;re operators too. We know what it takes.
            </h2>
            <p className="mt-4 max-w-lg text-lead text-muted">
              Handing over your property is a big decision. Here&apos;s exactly what happens, step by step.
            </p>
          </HowItWorks>
        </div>
      </LightSection>

      <DarkSection labelledBy="pros-title">
        <SectionHead
          dark
          n="02"
          eyebrow="Why co-host"
          id="pros-title"
          title={
            <>
              Your Airbnb, <span className="text-brand-300">on autopilot.</span>
            </>
          }
          lead="We keep your property to the highest standard while delivering a dependable, more profitable income."
        />
        <TileGrid items={PROS} cols="lg:grid-cols-5" />
      </DarkSection>

      <LightSection id="pricing" labelledBy="pricing-title">
        <SectionHead
          n="03"
          eyebrow="Pricing"
          id="pricing-title"
          title="Co-hosting packages, from 10%."
          lead="No fixed contract: leave any time with 30 days' notice. Need everything handled? Switch to full management to compare."
        />
        <div data-reveal style={d(2)} className={GAP}>
          <PricingPlans initial="cohosting" />
        </div>
      </LightSection>

      <Areas n="04" groups={MANAGEMENT_AREAS} service="Co-hosting" />
      <Suitability n="05" />
      <LandlordCta
        title={
          <>
            Get your <span className="text-brand-300">co-hosting offer.</span>
          </>
        }
        lead="Full management or just a helping hand: tell us about your property and we'll tailor the right package."
      />
    </>
  );
}
