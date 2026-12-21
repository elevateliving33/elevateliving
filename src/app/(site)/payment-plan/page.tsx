import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck, CalendarSearch, Lock, MessageCircle, Phone, ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import { DarkSection, LightSection, SectionHead } from "@/components/site/landlord";
import { CtaPanel, PageHero } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { PROPERTIES } from "@/lib/properties";
import { BOOKING, CONTACT } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/payment-plan");
}

const STEPS = [
  { icon: CalendarSearch, title: "Choose your dates", body: "Browse our homes and find the right place for your stay." },
  { icon: MessageCircle, title: "Contact us", body: "Once you've picked your dates, get in touch to talk through payment options." },
  { icon: CalendarCheck, title: "Reserve your stay", body: "When we've agreed the best plan for you, we confirm your reservation straight away." },
  { icon: Wallet, title: "Pay later", body: "We set up a payment schedule that suits you, typically 50% now and 50% closer to check-in." },
];

const WHY = [
  { icon: Wallet, title: "Flexible payment plans", body: "Everyone's situation is different. Need more time to pay? We'll create a plan that works." },
  { icon: Lock, title: "Secure your reservation", body: "Lock in your dates today without paying everything upfront." },
  { icon: ReceiptText, title: "No hidden fees", body: "We agree the payment details upfront, so there are no surprises." },
  { icon: ShieldCheck, title: "Plan with confidence", body: "Your dates are held while you pay the balance as agreed." },
];

export default function PaymentPlanPage() {
  const oak = PROPERTIES[1];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Book now, pay later"
        title={
          <>
            Secure your stay now. <span className="text-brand-300">Pay later.</span>
          </>
        }
        lead="Flexibility matters when you're planning a trip. Pay later isn't automatic at checkout, but we're happy to work with you on a payment plan that fits."
        image={oak.gallery[3].src}
        imageAlt={oak.gallery[3].alt}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Typical plan</p>
            <div className="mt-2 flex gap-2" aria-hidden>
              <span className="h-2 flex-1 rounded-full bg-brand-500" />
              <span className="h-2 flex-1 rounded-full bg-navy-900/15" />
            </div>
            <p className="mt-2 text-sm">
              <span className="font-semibold">50% to book</span>
              <span className="text-muted"> · 50% before check-in</span>
            </p>
          </div>
        }
        actions={
          <>
            <a href={CONTACT.phoneHref} className={BTN.primary}>
              <Phone className="h-4 w-4" aria-hidden />
              Call {CONTACT.phone}
            </a>
            <Link href="/properties" className={BTN.ghostDark}>
              Find your dates
            </Link>
          </>
        }
      />

      <LightSection labelledBy="how-title">
        <SectionHead n="01" eyebrow="How it works" id="how-title" title="Four simple steps." lead="Reach out, agree a plan, and your dates are yours." />
        <ol className={`${GAP} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} data-reveal style={d(i + 1)} className="rounded-[28px] bg-white p-7 ring-1 ring-navy-900/[0.07]">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-950 text-white">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="font-display text-stat text-navy-900/10">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-subheading text-navy-950">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </LightSection>

      <DarkSection labelledBy="why-title">
        <SectionHead
          dark
          n="02"
          eyebrow="Why pay later"
          id="why-title"
          title={
            <>
              Booking made <span className="text-brand-300">easy.</span>
            </>
          }
          lead="We respond promptly and find a solution that meets your needs."
        />
        <ul className={`${GAP} grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4`}>
          {WHY.map(({ icon: Icon, title, body }, i) => (
            <li key={title} data-reveal style={d(i + 1)} className="rounded-3xl bg-white/[0.045] p-6 ring-1 ring-inset ring-white/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-sans text-[15px] font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/75">{body}</p>
            </li>
          ))}
        </ul>
      </DarkSection>

      <CtaPanel
        id="cta-title"
        eyebrow="Contact us today"
        title={
          <>
            Ready to book? <span className="text-brand-300">Let&apos;s talk payments.</span>
          </>
        }
        lead="Get in touch and we'll help you reserve your dates and agree a payment plan."
        image={PROPERTIES[5].image}
        actions={
          <>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.primary}>
              Send a booking enquiry
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className={BTN.ghostDark}>
              WhatsApp us
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </>
        }
      />
    </>
  );
}
