import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgePoundSterling,
  CalendarClock,
  CircleCheck,
  Gift,
  Headset,
  KeyRound,
  Phone,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
  Wrench,
  Car,
  BedDouble,
} from "lucide-react";
import { Faq } from "@/components/landing/Faq";
import { HomesExplorer } from "@/components/site/HomesExplorer";
import { StayPlanner } from "@/components/site/StayPlanner";
import { ContactCard, CtaPanel } from "@/components/site/sections";
import { BTN, Eyebrow, GAP, Glow, WRAP, d } from "@/components/site/ui";
import { GUEST_FAQS } from "@/content/faqs";
import { PROPERTIES } from "@/lib/properties";
import { pageMetadata } from "@/lib/seo";
import { BOOKING, CONTACT, ESTIMATE_PATH } from "@/lib/site-content";

const [ARKA, OAK, CRESCENT] = PROPERTIES;

const HERO_POINTS = ["24/7 self check-in", "Free parking & super-fast Wi-Fi", "Up to 12.5% off longer stays"];

/** What every stay includes, from the About page. */
const INCLUDED = [
  { icon: KeyRound, title: "Self check-in", body: "Arrive when it suits you, with 24/7 access by lockbox or KeyNest." },
  { icon: Headset, title: "On call, 24/7", body: "Someone is always there to help, whatever the reason." },
  { icon: Wifi, title: "Super-fast Wi-Fi", body: "Over 516 Mbps, with signal boosters, so remote work just works." },
  { icon: BedDouble, title: "Linen & towels", body: "Fresh, high thread count linen and towels, changed mid-stay on longer stays." },
  { icon: UtensilsCrossed, title: "Full kitchens", body: "Cookware, appliances and the basics, so you can cook as you would at home." },
  { icon: WashingMachine, title: "Laundry", body: "A washing machine, iron and drying rack in every home." },
  { icon: Car, title: "Free parking", body: "On site or on the street at every home." },
  { icon: Wrench, title: "Quick maintenance", body: "Our team responds quickly if anything needs fixing." },
  { icon: ShieldCheck, title: "Safe & secure", body: "Smoke and carbon monoxide alarms, and secure access." },
];

const LANDLORD_SERVICES = [
  {
    title: "Short-let management",
    fee: "from 12%",
    body: "We run everything: listing, pricing, guests, cleaning and maintenance. Most homes go live within 7 days.",
    href: "/management",
  },
  {
    title: "Co-hosting",
    fee: "10% or 12%",
    body: "Stay involved and keep cleaning in-house, while we handle guest messaging, pricing and your calendar.",
    href: "/co-hosting",
  },
  {
    title: "Guaranteed rent",
    fee: "No fees",
    body: "A fixed monthly rent for up to 5 years, paid whether the property is occupied or not.",
    href: "/guaranteed-rent",
  },
];

function JsonLd() {
  const { street, city, postcode } = CONTACT.address;
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Elevate Living Estates",
    url: CONTACT.website,
    logo: `${CONTACT.website}/brand/elevate-logo.png`,
    telephone: "+443330507939",
    email: CONTACT.email,
    address: { "@type": "PostalAddress", streetAddress: street, addressLocality: city, postalCode: postcode, addressCountry: "GB" },
    sameAs: [CONTACT.instagram, CONTACT.tiktok, CONTACT.youtube],
  };
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be inline; "<" is escaped so the content can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function generateMetadata() {
  return pageMetadata("/");
}

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-clip bg-ivory py-12 sm:py-16 lg:flex lg:h-[calc(100svh-var(--offer-h)-var(--header-h))] lg:min-h-[34rem] lg:items-center lg:py-[clamp(1.5rem,4vh,3rem)]"
      >
        <div aria-hidden className="pointer-events-none absolute -left-48 top-1/3 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-200/45 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-navy-200/55 blur-3xl" />
        <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[clamp(2.5rem,5vw,5rem)]`}>
          <div>
            <Eyebrow>Serviced accommodation · London &amp; Northampton</Eyebrow>
            <h1 id="hero-title" className="mt-[clamp(0.75rem,2vh,1.125rem)] text-hero text-navy-950">
              Stays that feel like <span className="text-brand-500">home.</span>
            </h1>
            <p className="mt-[clamp(0.875rem,2.4vh,1.375rem)] max-w-[33rem] text-lead text-muted">
              Fully furnished, self-catered houses and apartments for business trips, relocations and family stays,
              from a few nights to a few months.
            </p>
            <div className="mt-[clamp(1.25rem,3.6vh,2rem)] flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/properties" className={BTN.primary}>
                Find your stay
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <a href={CONTACT.phoneHref} className={BTN.ghostLight}>
                <Phone className="h-4 w-4" aria-hidden />
                <span className="tabular-nums">{CONTACT.phone}</span>
              </a>
            </div>
            <ul className="mt-[clamp(1.25rem,3.6vh,2rem)] flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {HERO_POINTS.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CircleCheck className="h-4 w-4 text-brand-500" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-[clamp(1.25rem,4vh,2.5rem)] border-t border-navy-900/10 pt-4 text-sm text-muted">
              Own a property?{" "}
              <Link href={ESTIMATE_PATH} className="group font-semibold text-navy-900 hover:text-brand-600">
                Get a free short-let income estimate
                <ArrowRight className="ml-1 inline h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </p>
          </div>

          {/* Photo collage: two of the homes, with key facts. */}
          <div className="relative h-[clamp(20rem,52vw,26rem)] lg:h-[clamp(24rem,66vh,40rem)]">
            <div className="absolute inset-y-0 right-0 w-[80%] overflow-hidden rounded-[28px] shadow-[0_40px_80px_-40px_rgba(4,25,42,0.55)]">
              <Image src={ARKA.image} alt={`Bedroom at ${ARKA.name}, ${ARKA.area}`} fill placeholder="blur" preload sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover" />
            </div>
            <div className="absolute bottom-[7%] left-0 w-[44%] overflow-hidden rounded-3xl shadow-2xl ring-[6px] ring-ivory">
              <div className="relative aspect-[4/5]">
                <Image src={OAK.gallery[0].src} alt={OAK.gallery[0].alt} fill placeholder="blur" sizes="(min-width: 1024px) 20vw, 44vw" className="object-cover" />
              </div>
            </div>
            <div className="absolute left-[4%] top-[6%] rounded-2xl bg-white/95 px-4 py-3 shadow-xl ring-1 ring-navy-900/5 backdrop-blur">
              <p className="font-display text-2xl font-medium tabular-nums text-navy-950">{PROPERTIES.length} homes</p>
              <p className="text-xs text-muted">London &amp; Northampton</p>
            </div>
            <div className="absolute bottom-[5%] right-[5%] flex items-center gap-3 rounded-2xl bg-navy-950/85 px-4 py-3 text-white shadow-xl backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500">
                <KeyRound className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-semibold">Check in from 3pm</span>
                <span className="block text-xs text-white/70">Self check-in, 24/7</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 HOMES */}
      <section id="homes" aria-labelledby="homes-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
        <Glow className="-right-40 -top-48 bg-brand-500/15" />
        <Glow className="-bottom-48 -left-40 bg-navy-600/40" />
        <HomesExplorer wrap={WRAP} layout="strip" dark>
          <Eyebrow n="01" dark>
            Our homes
          </Eyebrow>
          <h2 id="homes-title" className="mt-4 text-title">
            Find your home <span className="text-brand-300">from home.</span>
          </h2>
          <p className="mt-4 max-w-lg text-lead text-white/80">
            Houses and apartments in Wembley, Brent Cross, Bromley and Northampton, each with free parking and fast Wi-Fi.
          </p>
        </HomesExplorer>
      </section>

      {/* 02 CHOOSE YOUR STAY */}
      <section id="stays" aria-labelledby="stays-title" className="screen-section bg-ivory">
        <div className={WRAP}>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
            <div data-reveal>
              <Eyebrow n="02">Choosing your stay</Eyebrow>
              <h2 id="stays-title" className="mt-4 text-title text-navy-950">
                One night or six months, it&apos;s all covered.
              </h2>
            </div>
            <p data-reveal style={d(1)} className="max-w-xl text-lead text-muted lg:pb-1">
              Nightly, weekly and monthly stays, without being tied into a tenancy. Pick a length to see what&apos;s included.
            </p>
          </div>
          <div data-reveal style={d(2)} className={GAP}>
            <StayPlanner />
          </div>
        </div>
      </section>

      {/* 03 INCLUDED */}
      <section id="included" aria-labelledby="included-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
        <Glow className="-left-40 top-1/4 bg-brand-500/15" />
        <div className={WRAP}>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
            <div data-reveal>
              <Eyebrow n="03" dark>
                Every stay includes
              </Eyebrow>
              <h2 id="included-title" className="mt-4 text-title">
                Everything you need, <span className="text-brand-300">already there.</span>
              </h2>
            </div>
            <p data-reveal style={d(1)} className="max-w-xl text-lead text-white/80 lg:pb-1">
              We&apos;d never offer a home we wouldn&apos;t choose for our own stay. Quality and service come first.
            </p>
          </div>
          <ul className={`${GAP} grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4`}>
            {INCLUDED.map(({ icon: Icon, title, body }, i) => (
              <li
                key={title}
                data-reveal
                style={d(Math.min(i, 5) + 1)}
                className="group flex gap-4 rounded-3xl bg-white/[0.045] p-5 ring-1 ring-inset ring-white/10 transition duration-300 hover:bg-white/[0.08] hover:ring-white/20 lg:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/25 transition group-hover:scale-105">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-white/75">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 PAY LATER + REFER */}
      <section id="ways-to-save" aria-labelledby="save-title" className="screen-section bg-ivory">
        <div className={WRAP}>
          <div data-reveal>
            <Eyebrow n="04">Ways to save</Eyebrow>
            <h2 id="save-title" className="mt-4 max-w-2xl text-title text-navy-950">
              Book now, pay later. Refer a friend, earn 5%.
            </h2>
          </div>
          <div className={`${GAP} grid gap-4 lg:grid-cols-2`}>
            <article data-reveal style={d(1)} className="relative flex flex-col overflow-hidden rounded-[28px] bg-white p-7 ring-1 ring-navy-900/[0.07] sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-white">
                <CalendarClock className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-6 text-heading text-navy-950">Book now, pay later</h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                Secure your dates today and spread the cost: pay 50% when you book and the rest closer to check-in. No hidden
                fees, agreed with you upfront.
              </p>
              <div className="mt-6 flex items-end gap-3" aria-hidden>
                <div className="flex-1">
                  <div className="h-3 rounded-full bg-brand-500" />
                  <p className="mt-2 text-sm font-semibold text-navy-950">50% today</p>
                </div>
                <div className="flex-1">
                  <div className="h-3 rounded-full bg-navy-900/15" />
                  <p className="mt-2 text-sm text-muted">50% before check-in</p>
                </div>
              </div>
              <Link href="/payment-plan" className="group mt-8 inline-flex w-fit items-center gap-2 text-[15px] font-semibold text-brand-600 hover:text-brand-700">
                How it works
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </article>
            <article data-reveal style={d(2)} className="grain relative flex flex-col overflow-hidden rounded-[28px] bg-navy-950 p-7 text-white sm:p-9">
              <Glow size="h-72 w-72" className="-right-24 -top-24 bg-brand-500/30" />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white">
                <Gift className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-6 text-heading">Refer a guest, earn 5%</h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/80">
                Know someone who needs somewhere to stay? Send them our way. When they book, we&apos;ll pay you 5% of their
                total reservation as a thank you.
              </p>
              <p className="mt-6 font-display text-stat text-brand-300">5%</p>
              <Link href="/short-stay-referral" className="group mt-auto inline-flex w-fit items-center gap-2 pt-6 text-[15px] font-semibold text-white hover:text-brand-200">
                How referrals work
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 05 LANDLORDS */}
      <section id="landlords" aria-labelledby="landlords-title" className="screen-section grain relative overflow-clip bg-navy-950 text-white">
        <Glow className="-right-40 -top-40 bg-brand-500/20" />
        <Glow className="-bottom-48 -left-40 bg-navy-600/45" />
        <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-[clamp(2.5rem,5vw,5rem)]`}>
          <div>
            <div data-reveal>
              <Eyebrow n="05" dark>
                For landlords
              </Eyebrow>
              <h2 id="landlords-title" className="mt-4 text-title">
                Own a property? <span className="text-brand-300">Let us run it.</span>
              </h2>
              <p className="mt-5 max-w-lg text-lead text-white/80">
                The same team that looks after our guests can look after your property, with full management, co-hosting or
                guaranteed rent.
              </p>
            </div>
            <div data-reveal style={d(1)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={ESTIMATE_PATH} className={BTN.primary}>
                Get my free estimate
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href="/management" className={BTN.ghostDark}>
                How management works
              </Link>
            </div>
            <div data-reveal style={d(2)} className="relative mt-8 hidden aspect-[16/9] overflow-hidden rounded-[24px] ring-1 ring-white/10 lg:block">
              <Image src={CRESCENT.image} alt={`${CRESCENT.name}, ${CRESCENT.area}`} fill placeholder="blur" sizes="40vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
            </div>
          </div>
          <ul className="grid gap-3">
            {LANDLORD_SERVICES.map((s, i) => (
              <li key={s.title} data-reveal style={d(i + 1)}>
                <Link
                  href={s.href}
                  className="group flex items-start gap-5 rounded-3xl bg-white/[0.045] p-6 ring-1 ring-inset ring-white/10 transition duration-300 hover:bg-white/[0.09] hover:ring-white/25 sm:p-7"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand-300 transition group-hover:bg-brand-500 group-hover:text-white">
                    {i === 0 ? <Sparkles className="h-5 w-5" aria-hidden /> : i === 1 ? <Headset className="h-5 w-5" aria-hidden /> : <BadgePoundSterling className="h-5 w-5" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <span className="text-subheading text-white">{s.title}</span>
                      <span className="text-sm font-semibold text-brand-300">{s.fee}</span>
                    </span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-white/75">{s.body}</span>
                  </span>
                  <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 06 FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="screen-section bg-ivory">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(2.5rem,6vw,6rem)]`}>
          <div data-reveal>
            <Eyebrow n="06">Questions</Eyebrow>
            <h2 id="faq-title" className="mt-4 text-title text-navy-950">
              Guest FAQs
            </h2>
            <p className="mt-4 max-w-md text-lead text-muted">Check-in, payments, parking and house rules, answered.</p>
            <div className="mt-[clamp(1.5rem,4vh,2.5rem)]">
              <ContactCard />
            </div>
          </div>
          <div data-reveal style={d(1)}>
            <Faq items={GUEST_FAQS.slice(0, 6)} />
            <Link href="/faq-s" className="group mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-brand-600 hover:text-brand-700">
              All FAQs
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <CtaPanel
        id="cta-title"
        eyebrow="Ready when you are"
        title={
          <>
            Your next stay, <span className="text-brand-300">sorted.</span>
          </>
        }
        lead="Book online in a few clicks, or tell us what you need and we'll find the right home for you."
        image={CRESCENT.gallery[1].src}
        note={{ label: "Check-in", value: "From 3pm" }}
        actions={
          <>
            <Link href="/properties" className={BTN.primary}>
              Browse our homes
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.ghostDark}>
              Send a booking enquiry
            </a>
          </>
        }
      />
      <JsonLd />
    </>
  );
}
