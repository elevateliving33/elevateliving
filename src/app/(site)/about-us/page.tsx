import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, Car, Headset, HeartHandshake, Lock, MessageCircleHeart, Shirt, Smile, Sparkles, Target, UtensilsCrossed, WashingMachine, Wifi, Wrench, Zap } from "lucide-react";
import { DarkSection, LightSection, SectionHead, TileGrid } from "@/components/site/landlord";
import { CtaPanel, PageHero } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { PROPERTIES } from "@/lib/properties";
import { BOOKING } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/about-us");
}

const VALUES = [
  { icon: HeartHandshake, title: "Honesty & integrity", body: "Openness and transparency, and a warm, friendly welcome for every guest and client." },
  { icon: Target, title: "Your goals are our goals", body: "We listen first, so we understand what our clients really need." },
  { icon: Smile, title: "Friendly & approachable", body: "We keep a positive outlook in everything we do." },
  { icon: Sparkles, title: "Quality & service", body: "Our core philosophy: a relentless focus on exceptional experiences." },
];

const SERVICES = [
  { icon: Sparkles, title: "Housekeeping", body: "Regular cleaning and maintenance services." },
  { icon: Wifi, title: "Wi-Fi", body: "High-speed internet access." },
  { icon: WashingMachine, title: "Laundry", body: "A washing machine in every home." },
  { icon: Zap, title: "Utilities", body: "Essential utilities like electricity, water and gas included." },
  { icon: Lock, title: "Security", body: "Secure access, and security cameras at our homes." },
  { icon: Shirt, title: "Linen & towels", body: "Regular replacement of linen and towels." },
  { icon: UtensilsCrossed, title: "Kitchen", body: "A fully equipped kitchen with appliances and cookware." },
  { icon: Car, title: "Parking", body: "On-site or nearby parking." },
  { icon: Wrench, title: "Maintenance", body: "Quick response to maintenance requests." },
];

export default function AboutPage() {
  const [arka, oak, crescent] = PROPERTIES;
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="About us"
        title={
          <>
            A comfortable place <span className="text-brand-300">to call home.</span>
          </>
        }
        lead="Elevate is a welcoming provider of high-quality, self-catered accommodation in the UK. We offer fully serviced stays for business and leisure guests, for short and long visits alike."
        image={oak.gallery[0].src}
        imageAlt={oak.gallery[0].alt}
        actions={
          <>
            <Link href="/properties" className={BTN.primary}>
              See our homes
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="/management" className={BTN.ghostDark}>
              For landlords
            </Link>
          </>
        }
      />

      <LightSection labelledBy="story-title">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div data-reveal>
            <p className="eyebrow flex items-center gap-3 text-brand-600">
              <span className="tabular-nums">01</span>
              <span aria-hidden className="h-px w-8 bg-current opacity-60" />
              Who we are
            </p>
            <h2 id="story-title" className="mt-4 text-title text-navy-950">
              Premium serviced accommodation, built around you.
            </h2>
            <div className="mt-5 space-y-4 text-lead text-muted">
              <p>
                Elevate Living Estates specialises in high-quality, fully furnished homes for short and extended stays. We
                look after business professionals, tourists and relocating families, with a seamless blend of comfort,
                convenience and modern amenities.
              </p>
              <p>
                Elevate was born out of our director wanting to overcome the challenges that so often come with corporate
                and extended-stay serviced apartments. Whether you need a city apartment for a business trip or a spacious
                home for a family holiday, we deliver a refined, personal stay.
              </p>
            </div>
          </div>
          <div data-reveal style={d(1)} className="relative h-[clamp(20rem,52vh,30rem)]">
            <div className="absolute inset-y-0 left-0 w-[70%] overflow-hidden rounded-[28px]">
              <ImageFill src={crescent.image} alt={`Bedroom at ${crescent.name}, ${crescent.area}`} sizes="(min-width: 1024px) 32vw, 70vw" />
            </div>
            <div className="absolute bottom-[8%] right-0 w-[46%] overflow-hidden rounded-3xl shadow-2xl ring-[6px] ring-ivory">
              <div className="relative aspect-[4/5]">
                <ImageFill src={arka.gallery[1].src} alt={arka.gallery[1].alt} sizes="(min-width: 1024px) 20vw, 46vw" />
              </div>
            </div>
          </div>
        </div>
      </LightSection>

      <DarkSection labelledBy="understand-title">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <SectionHeadSingle />
          <ul className="grid gap-3">
            {[
              { icon: Headset, title: "24/7 on-call guest services", body: "Someone is always available to help, no matter the reason." },
              { icon: Wrench, title: "24/7 maintenance team", body: "If something needs fixing, we're on it." },
              { icon: MessageCircleHeart, title: "Above and beyond", body: "We take pride in making every stay comfortable and enjoyable." },
            ].map(({ icon: Icon, title, body }, i) => (
              <li key={title} data-reveal style={d(i + 1)} className="flex gap-4 rounded-3xl bg-white/[0.045] p-6 ring-1 ring-inset ring-white/10">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{title}</span>
                  <span className="mt-1 block text-sm text-white/75">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </DarkSection>

      <LightSection labelledBy="values-title">
        <SectionHead
          n="03"
          eyebrow="Our values"
          id="values-title"
          title="For us, it's about people."
          lead="People are at the heart of what we do. Four values guide everything at Elevate."
        />
        <ul className={`${GAP} grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4`}>
          {VALUES.map(({ icon: Icon, title, body }, i) => (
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

      <DarkSection labelledBy="services-title">
        <SectionHead
          dark
          n="04"
          eyebrow="What we offer"
          id="services-title"
          title={
            <>
              Everything a stay needs, <span className="text-brand-300">included.</span>
            </>
          }
        />
        <TileGrid items={SERVICES} row />
      </DarkSection>

      <CtaPanel
        id="cta-title"
        eyebrow="Can't find what you're looking for?"
        title={
          <>
            We have you <span className="text-brand-300">covered.</span>
          </>
        }
        lead="Corporate and extended stays are our speciality. Tell us what you need and we'll find the right home."
        image={arka.image}
        actions={
          <>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.primary}>
              Enquire now
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </a>
            <Link href="/properties" className={BTN.ghostDark}>
              Browse homes
            </Link>
          </>
        }
      />
    </>
  );
}

function SectionHeadSingle() {
  return (
    <div data-reveal>
      <p className="eyebrow flex items-center gap-3 text-brand-300">
        <span className="tabular-nums">02</span>
        <span aria-hidden className="h-px w-8 bg-current opacity-60" />
        We understand
      </p>
      <h2 id="understand-title" className="mt-4 text-title">
        Somewhere new? <span className="text-brand-300">We&apos;re always here.</span>
      </h2>
      <p className="mt-5 max-w-lg text-lead text-white/80">
        Staying somewhere unfamiliar can be hard, so there&apos;s always someone available to help. Quality and service are
        our core philosophy: we&apos;d never offer a home that falls short of what we&apos;d choose for our own stay.
      </p>
    </div>
  );
}


function ImageFill({ src, alt, sizes }: { src: StaticImageData; alt: string; sizes: string }) {
  return <Image src={src} alt={alt} fill placeholder="blur" sizes={sizes} className="object-cover" />;
}
