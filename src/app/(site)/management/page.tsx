import Link from "next/link";
import { ArrowRight, BarChart3, ChartLine, Handshake, Phone, Sparkles, Target } from "lucide-react";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PricingPlans } from "@/components/site/PricingPlans";
import { DarkSection, LandlordCta, LandlordFaqSection, LandlordReferral, LightSection, SectionHead, TileGrid, WhoFor } from "@/components/site/landlord";
import { PageHero } from "@/components/site/sections";
import { BTN, Eyebrow, GAP, d } from "@/components/site/ui";
import { LANDLORD_FAQS } from "@/content/faqs";
import { PROPERTIES } from "@/lib/properties";
import { CONTACT, ESTIMATE_PATH } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/management");
}

const WHY = [
  { icon: Sparkles, title: "Expert short-let management", body: "Years of experience in short lets, from pricing strategy to guest relations. Your property is in expert hands." },
  { icon: ChartLine, title: "More rental income", body: "Dynamic pricing and optimised listings keep you competitive and visible on Airbnb, Booking.com and more." },
  { icon: Handshake, title: "Full-service, hands-off", body: "Guest communication, check-ins, cleaning and maintenance, for one property or many." },
  { icon: Target, title: "Tailored to your property", body: "Every property is different. We build a strategy around yours, whether that's guest experience or occupancy." },
  { icon: BarChart3, title: "Owner dashboard", body: "Track bookings and finances, manage owner stays and see operations, with complete transparency." },
];

export default function ManagementPage() {
  const oak = PROPERTIES[1];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Short-let management"
        title={
          <>
            Airbnb management, <span className="text-brand-300">from 12%.</span>
          </>
        }
        lead="Hassle-free management of your Airbnb or serviced accommodation, built for maximum returns. We take care of 99% of the work, so you can sit back and enjoy the income. No fixed contract."
        image={oak.gallery[2].src}
        imageAlt={oak.gallery[2].alt}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Live in</p>
            <p className="font-display text-3xl font-medium">7 days</p>
            <p className="text-sm text-muted">for most homes, once terms are agreed</p>
          </div>
        }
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

      <LightSection id="how-it-works" labelledBy="how-title">
        <div data-reveal>
          <HowItWorks>
            <Eyebrow n="01">How it works</Eyebrow>
            <h2 id="how-title" className="mt-4 text-title text-navy-950">
              Simple for you. We take care of the rest.
            </h2>
            <p className="mt-4 max-w-lg text-lead text-muted">Three steps from first conversation to your first guests.</p>
          </HowItWorks>
        </div>
      </LightSection>

      <DarkSection labelledBy="why-title">
        <SectionHead
          dark
          n="02"
          eyebrow="Why Elevate"
          id="why-title"
          title={
            <>
              Delegate to Elevate, <span className="text-brand-300">get your time back.</span>
            </>
          }
          lead="You're not just getting a management service: you're gaining a partner committed to your success, whether you're new to short lets or streamlining a portfolio."
        />
        <TileGrid items={WHY} cols="lg:grid-cols-5" />
      </DarkSection>

      <LightSection id="pricing" labelledBy="pricing-title">
        <SectionHead
          n="03"
          eyebrow="Pricing"
          id="pricing-title"
          title="Fair, flexible management plans."
          lead="Exceptional value, structured so that the more properties you have with us, the less you pay. No fixed contract: leave any time with 30 days' notice."
        />
        <div data-reveal style={d(2)} className={GAP}>
          <PricingPlans initial="management" />
        </div>
      </LightSection>

      <WhoFor n="04" service="management" />
      <LandlordFaqSection n="05" items={LANDLORD_FAQS} />
      <LandlordReferral n="06" />
      <LandlordCta
        title={
          <>
            Let us elevate <span className="text-brand-300">your property.</span>
          </>
        }
        lead="Two minutes now, a free short-let income estimate within 24 hours."
      />
    </>
  );
}
