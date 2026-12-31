import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, MessageCircle, Phone } from "lucide-react";
import { EstimateFlow } from "@/components/enquiry/EstimateFlow";
import { CountUp } from "@/components/landing/CountUp";
import { Faq } from "@/components/landing/Faq";
import { FurnishingPaths } from "@/components/landing/FurnishingPaths";
import { HomesCarousel } from "@/components/landing/HomesCarousel";
import { MobileCta } from "@/components/landing/MobileCta";
import { PainCycler } from "@/components/landing/PainCycler";
import { RevealOnScroll } from "@/components/landing/RevealOnScroll";
import { Reviews } from "@/components/landing/Reviews";
import { CookieSettingsLink } from "@/components/analytics/CookieSettingsLink";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { Glow, OfferStrip, WRAP, d } from "@/components/site/ui";
import { LANDLORD_FAQS as FAQS } from "@/content/faqs";
import { LANDLORD_STEPS, NO_FIXED_CONTRACT } from "@/content/landlord-steps";
import { CONTACT, OFFER_BAR } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/onboarding");
}

/** One promise, used on every button that opens the estimate. */
const CTA = "See what I could earn";

/** The jobs landlords dread, struck out one by one. Each is a service Elevate runs. */
const PAINS = ["2am guest calls?", "Cleaning rotas?", "Nightly pricing?", "Keys & check-ins?", "Repairs?"];

const STATS = [
  { prefix: "from", value: "12%", label: "Management fee" },
  { value: "7", suffix: "days", label: "Typical time to go live" },
  { value: "24/7", label: "Guest support", still: true },
  { value: "99%", label: "Of the work, done for you" },
];

const STEPS = LANDLORD_STEPS.map((s, i) => ({
  n: `0${i + 1}`,
  title: s.title,
  body: s.body,
  accent: i === LANDLORD_STEPS.length - 1,
}));

/** The headline terms in the at-a-glance card. */
const KEY_TERMS = [
  { value: "0", unit: "months", label: "Minimum term: no fixed contract" },
  { value: "30", unit: "days", label: "Notice to leave, at any time" },
  { value: "28", unit: "nights", label: "Owner stays a year, with 28 days’ notice" },
];

const GLANCE = [
  {
    label: "Who we are",
    text: `Elevate Living Estates, a short-let management company running homes in London and Northampton. Company no. ${CONTACT.companyNumber}.`,
  },
  { label: "Packages", text: "Full management, co-hosting (you stay involved) or guaranteed rent (a fixed monthly income)." },
  {
    label: "Fees",
    text: "Management from 12%, co-hosting from 10%, and no fees on guaranteed rent. Your estimate sets out the exact fee, with no hidden extras.",
  },
  {
    label: "Contract",
    text: "No fixed contract on management or co-hosting: leave any time with 30 days' notice. Guaranteed rent is a lease, with the term agreed with you.",
  },
  { label: "Paid", text: "Monthly, with a report on how your property is performing." },
  { label: "Repairs", text: "We arrange small repairs for you, and speak to you first about anything larger." },
];

function JsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Elevate Living Estates",
      url: CONTACT.website,
      telephone: "+443330507939",
      email: CONTACT.landlordEmail,
      sameAs: [CONTACT.instagram, CONTACT.tiktok, CONTACT.youtube],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be inline; "<" is escaped so the content can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default function OnboardingPage() {
  return (
    <>
      <OfferStrip {...OFFER_BAR} />
      <LandingHeader />

      <main className="flex-1">
        {/* HERO: one full screen. The headline sits beside the 3D property; the
            button opens the full-screen estimate form (raised above the header
            while it's up). */}
        <section
          id="estimate"
          aria-labelledby="hero-title"
          className="relative isolate scroll-mt-16 overflow-clip bg-ivory px-3 py-3 sm:px-5 sm:py-5 lg:flex lg:h-[calc(100svh-var(--offer-h)-var(--header-h))] lg:items-center lg:px-0 lg:py-[var(--hero-pad)] lg:has-[[data-form-open]]:z-[70]"
        >
          <div aria-hidden className="pointer-events-none absolute -left-48 top-1/3 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-200/45 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-navy-200/55 blur-3xl" />
          <EstimateFlow
            intro={<HeroIntro />}
            introFooter={
              <p className="mt-6 flex items-center gap-2 text-[15px] font-medium text-navy-900 max-sm:justify-center">
                <CircleCheck className="h-[18px] w-[18px] shrink-0 text-brand-500" aria-hidden />
                {NO_FIXED_CONTRACT}
              </p>
            }
            startLabel={CTA}
          />
        </section>

        {/* 01 THE PAIN, STRUCK OUT */}
        <section id="handled" aria-labelledby="handled-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
          <Glow className="-right-40 -top-40 bg-brand-500/25" />
          <Glow className="-bottom-48 -left-40 bg-navy-600/45" />
          <div className={WRAP}>
            <h2 id="handled-title" data-reveal className="text-giant">
              <span className="sr-only">{`${PAINS.join(" ")} Handled.`}</span>
              <PainCycler pains={PAINS} />
              <span aria-hidden className="block text-brand-400">
                Handled.
              </span>
            </h2>

            <dl className="mt-[clamp(2.5rem,9vh,6rem)] grid grid-cols-2 gap-y-8 lg:grid-cols-4">
              {STATS.map((s, i) => (
                <div key={s.label} data-reveal style={d(i + 1)} className="flex flex-col-reverse justify-end border-l border-white/15 pl-5 lg:pl-7">
                  <dt className="mt-3 text-sm text-white/65">{s.label}</dt>
                  <dd className="font-display text-[clamp(2.5rem,min(1rem+3.6vw,9vh),5.25rem)] font-semibold leading-none tracking-[-0.04em]">
                    {s.prefix && <span className="mr-2 align-middle font-sans text-sm font-medium tracking-normal text-white/60">{s.prefix}</span>}
                    {s.still ? <span className="tabular-nums">{s.value}</span> : <CountUp value={s.value} />}
                    {s.suffix && <span className="ml-2 text-[0.42em] font-medium tracking-[-0.02em] text-white/70">{s.suffix}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 02 THREE STEPS */}
        <section id="how-it-works" aria-labelledby="how-title" className="screen-section bg-ivory">
          <div className={WRAP}>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <h2 id="how-title" data-reveal className="text-mega text-navy-950">
                How does it work?
                <span className="block text-brand-500">Three simple steps.</span>
              </h2>
              <div data-reveal style={d(1)} className="lg:pb-2">
                <StartButton>Start step one</StartButton>
              </div>
            </div>

            <ol className="mt-[clamp(2.5rem,9vh,6rem)] grid gap-10 sm:grid-cols-3 sm:gap-6 lg:gap-10">
              {STEPS.map((s, i) => (
                <li key={s.n} data-reveal style={d(i + 1)} className="relative pt-6 lg:pt-8">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-navy-950/15" />
                  <span aria-hidden data-draw className={`absolute inset-x-0 top-0 h-[3px] ${s.accent ? "bg-brand-500" : "bg-navy-950"}`} />
                  <span
                    aria-hidden
                    data-fill
                    className={`block font-display text-[clamp(4.5rem,min(2rem+6vw,17vh),9rem)] font-semibold leading-[0.8] tracking-[-0.05em] ${
                      s.accent
                        ? "text-brand-500 [-webkit-text-stroke:2px_var(--color-brand-500)]"
                        : "text-navy-950 [-webkit-text-stroke:2px_var(--color-navy-950)]"
                    }`}
                  >
                    {s.n}
                  </span>
                  <h3 className="mt-5 text-[clamp(1.5rem,min(1rem+1vw,3.8vh),2.125rem)] font-semibold leading-tight tracking-[-0.02em] text-navy-950">
                    {s.title}
                  </h3>
                  <p className="mt-3 max-w-[36ch] text-[15px] leading-relaxed text-muted lg:text-base">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 03 HOMES */}
        <section id="homes" aria-labelledby="homes-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
          <Glow className="-right-40 -top-48 bg-brand-500/15" />
          <HomesCarousel wrap={WRAP}>
            <h2 id="homes-title" className="text-mega">
              Homes we
              <span className="block text-brand-300">already run.</span>
            </h2>
          </HomesCarousel>
        </section>

        <Reviews />

        {/* 04 FURNISHING */}
        <section id="furnishing" aria-labelledby="furnishing-title" className="screen-section bg-ivory">
          <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(2.5rem,5vw,5.5rem)]`}>
            <div data-reveal>
              <h2 id="furnishing-title" className="text-mega text-navy-950">
                Furnished or empty?
                <span className="block text-brand-500">Either works.</span>
              </h2>
              <div className="mt-[clamp(1.75rem,5vh,3rem)] max-lg:hidden">
                <StartButton>{CTA}</StartButton>
              </div>
            </div>
            <div data-reveal style={d(1)}>
              <FurnishingPaths />
            </div>
          </div>
        </section>

        {/* 05 AT A GLANCE: who we are and the terms, in plain facts landlords (and search engines) can lift. */}
        <section id="at-a-glance" aria-labelledby="glance-title" className="screen-section grain relative overflow-clip bg-brand-500 text-white">
          <Glow className="-right-32 -top-48 bg-brand-300/60" />
          <Glow className="-bottom-56 -left-40 bg-brand-700/70" />
          <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-[clamp(2.5rem,5vw,5.5rem)]`}>
            <div data-reveal>
              <h2 id="glance-title" className="text-mega">
                Elevate Living
                <span className="block text-navy-950">at a glance.</span>
              </h2>
              <div className="mt-[clamp(1.75rem,5vh,3rem)] flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="#estimate"
                  data-start-estimate
                  className="group inline-flex h-[3.75rem] items-center justify-center gap-3 rounded-full bg-white pl-8 pr-2 text-[17px] font-semibold text-navy-950 shadow-[0_18px_40px_-14px_rgba(4,25,42,0.55)] transition hover:bg-navy-950 hover:text-white"
                >
                  {CTA}
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white transition group-hover:translate-x-0.5">
                    <ArrowRight className="h-5 w-5" aria-hidden />
                  </span>
                </a>
              </div>
            </div>
            <div
              data-reveal
              style={d(1)}
              className="rounded-[28px] bg-white p-6 text-navy-950 shadow-[0_40px_80px_-40px_rgba(4,25,42,0.6)] sm:p-8 lg:p-[clamp(1.5rem,4vh,2.5rem)]"
            >
              <dl className="grid grid-cols-3 gap-3 sm:gap-6">
                {KEY_TERMS.map((t) => (
                  <div key={t.label} className="flex flex-col-reverse justify-end">
                    <dt className="mt-2 text-[13px] leading-snug text-muted sm:text-sm">{t.label}</dt>
                    <dd className="font-display text-[clamp(1.75rem,min(1rem+2vw,6vh),3.25rem)] font-semibold leading-none tracking-[-0.035em]">
                      {t.value}
                      <span className="ml-1.5 inline-block text-[0.45em] font-medium tracking-normal text-brand-600">{t.unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <dl className="mt-[clamp(1.25rem,3vh,2rem)] divide-y divide-navy-900/10 border-t border-navy-900/10">
                {GLANCE.map((g) => (
                  <div key={g.label} className="grid gap-1 py-[clamp(0.75rem,1.7vh,1.125rem)] sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
                    <dt className="text-[15px] font-semibold">{g.label}</dt>
                    <dd className="text-[15px] leading-relaxed text-muted">{g.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* 06 FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
          <Glow className="-left-40 -top-40 bg-brand-500/20" />
          <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(2.5rem,6vw,6rem)]`}>
            <div data-reveal>
              <h2 id="faq-title" className="text-mega">
                Questions?
                <span className="block text-brand-300">Just ask.</span>
              </h2>
              <div className="mt-[clamp(1.75rem,5vh,3rem)] flex flex-wrap gap-3">
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-navy-950 transition hover:bg-brand-50"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  <span className="tabular-nums">{CONTACT.phone}</span>
                </a>
                <a
                  href={CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  WhatsApp
                </a>
              </div>
            </div>
            <div data-reveal style={d(1)}>
              <Faq items={FAQS} defaultOpen={-1} dark />
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />

      <MobileCta label={CTA} />
      <MetaPixel />
      <RevealOnScroll />
      <JsonLd />
    </>
  );
}

function HeroIntro() {
  return (
    // Sized by its column, so the headline fills it at every width.
    <div className="@container">
      <p className="eyebrow flex items-center gap-2.5 text-brand-600">
        <span aria-hidden className="h-2 w-2 rounded-full bg-brand-500" />
        Airbnb &amp; short-let management
      </p>
      <h1
        id="hero-title"
        className="mt-[clamp(1rem,3vh,1.75rem)] text-[length:min(16.5cqw,13vh)] font-semibold leading-[0.95] tracking-[-0.04em] text-navy-950"
      >
        More income.
        <span className="block text-brand-500">Zero hassle.</span>
      </h1>
    </div>
  );
}

/** Opens the estimate (the full-screen form on desktop, the hero form on mobile). */
function StartButton({ children }: { children: string }) {
  return (
    <a
      href="#estimate"
      data-start-estimate
      className="group inline-flex h-[3.75rem] items-center gap-3 rounded-full bg-navy-950 pl-8 pr-2 text-[17px] font-semibold text-white shadow-[0_18px_40px_-16px_rgba(4,25,42,0.6)] transition hover:bg-brand-500"
    >
      {children}
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white transition group-hover:bg-white group-hover:text-brand-600">
        <ArrowRight className="h-5 w-5 transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </a>
  );
}

function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 h-[var(--header-h)] bg-white/90 shadow-[0_1px_0_rgb(10_46_69/0.08)] backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10 xl:px-14">
        <a href="#estimate" aria-label="Elevate Living Estates, back to top" className="shrink-0">
          <Image src="/brand/elevate-logo.png" alt="Elevate Living Estates" width={1777} height={781} className="h-9 w-auto sm:h-10" preload />
        </a>
        <div className="flex items-center gap-2">
          <a
            href={CONTACT.phoneHref}
            className="inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50"
          >
            <Phone className="h-4 w-4" aria-hidden />
            <span className="hidden tabular-nums sm:inline">{CONTACT.phone}</span>
            <span className="sm:hidden">Call us</span>
          </a>
          <a
            href="#estimate"
            data-start-estimate
            className="hidden h-10 items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600 lg:inline-flex"
          >
            Free estimate
          </a>
        </div>
      </div>
    </header>
  );
}

function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-navy-950 text-white/70">
      <div className={`${WRAP} flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between`}>
        <Image src="/brand/elevate-logo-white.png" alt="Elevate Living Estates" width={1777} height={781} className="h-9 w-auto self-start lg:self-auto" />
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li>
            <a href={`mailto:${CONTACT.landlordEmail}`} className="break-all hover:text-white">
              {CONTACT.landlordEmail}
            </a>
          </li>
          <li>
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Instagram
            </a>
          </li>
          <li>
            <a href={CONTACT.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              TikTok
            </a>
          </li>
          <li>
            <Link href="/" className="hover:text-white">
              Main website
            </Link>
          </li>
          <li>
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy policy
            </Link>
          </li>
          <CookieSettingsLink />
        </ul>
      </div>
      <div className="border-t border-white/10">
        <div className={`${WRAP} flex flex-col gap-2 py-5 pb-24 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between md:pb-5`}>
          <p>© Elevate Living Estates. Registered in England and Wales, company no. {CONTACT.companyNumber}.</p>
          <Link href="/admin" prefetch={false} className="hover:text-white/90">
            Team login
          </Link>
        </div>
      </div>
    </footer>
  );
}
