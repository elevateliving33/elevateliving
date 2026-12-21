import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarClock, CalendarDays, CalendarRange, Gift, Phone } from "lucide-react";
import { LightSection, SectionHead } from "@/components/site/landlord";
import { CtaPanel, PageBand } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { PROPERTIES } from "@/lib/properties";
import { BOOKING, CONTACT } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/special-offers");
}

const OFFERS = [
  {
    icon: CalendarDays,
    tag: "Weekday stays",
    big: "Special rates",
    title: "Multiple Mon–Fri stays",
    body: "Booking three or more Monday-to-Friday stays? Our team can give you special rates.",
  },
  {
    icon: CalendarRange,
    tag: "7+ nights",
    big: "Up to 12.5% off",
    title: "Week stays",
    body: "Book 7 nights or more and save up to 12.5%.",
  },
  {
    icon: CalendarClock,
    tag: "28+ nights",
    big: "Up to 12.5% off",
    title: "Month stays",
    body: "Book 28 nights or more and save up to 12.5%.",
  },
];

export default function SpecialOffersPage() {
  return (
    <>
      <PageBand id="page-title" eyebrow="Special offers" title="Stay longer, pay less." lead="Our current offers and discounts. Ask the team about the best rate for your dates." />

      <LightSection labelledBy="offers-title">
        <SectionHead n="01" eyebrow="Our offers" id="offers-title" title="Three ways to save on your stay." lead="Discounts are agreed with our team when you book, so get in touch with your dates." />
        <ul className={`${GAP} grid gap-4 lg:grid-cols-3`}>
          {OFFERS.map(({ icon: Icon, tag, big, title, body }, i) => (
            <li
              key={title}
              data-reveal
              style={d(i + 1)}
              className={`relative flex flex-col overflow-hidden rounded-[28px] p-7 sm:p-8 ${i === 1 ? "grain bg-navy-950 text-white" : "bg-white ring-1 ring-navy-900/[0.07]"}`}
            >
              {i === 1 && <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl" />}
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${i === 1 ? "bg-brand-500" : "bg-navy-950 text-white"}`}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${i === 1 ? "bg-white/10 text-white" : "bg-brand-50 text-brand-700"}`}>{tag}</span>
              </div>
              <p className={`mt-8 font-display text-heading ${i === 1 ? "text-brand-300" : "text-brand-600"}`}>{big}</p>
              <h2 className={`mt-2 text-subheading ${i === 1 ? "text-white" : "text-navy-950"}`}>{title}</h2>
              <p className={`mt-2 text-[15px] leading-relaxed ${i === 1 ? "text-white/80" : "text-muted"}`}>{body}</p>
              <a
                href={BOOKING.enquiryForm}
                target="_blank"
                rel="noopener noreferrer"
                className={`group mt-auto inline-flex w-fit items-center gap-2 pt-8 text-[15px] font-semibold ${i === 1 ? "text-white hover:text-brand-200" : "text-brand-600 hover:text-brand-700"}`}
              >
                Ask for this rate
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Link
            href="/payment-plan"
            data-reveal
            style={d(4)}
            className="group flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-navy-900/[0.07] transition hover:ring-navy-900/20"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <CalendarClock className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-navy-950">Book now, pay later</span>
              <span className="block text-sm text-muted">Pay 50% when you book, the rest closer to check-in.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-navy-900/40 transition group-hover:translate-x-1 group-hover:text-navy-900" aria-hidden />
          </Link>
          <Link
            href="/short-stay-referral"
            data-reveal
            style={d(5)}
            className="group flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-navy-900/[0.07] transition hover:ring-navy-900/20"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Gift className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-semibold text-navy-950">Refer a guest, earn 5%</span>
              <span className="block text-sm text-muted">We pay you 5% of their total reservation.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-navy-900/40 transition group-hover:translate-x-1 group-hover:text-navy-900" aria-hidden />
          </Link>
        </div>
      </LightSection>

      <CtaPanel
        id="cta-title"
        eyebrow="Let's make booking easy"
        title={
          <>
            Tell us your dates. <span className="text-brand-300">We&apos;ll find the best rate.</span>
          </>
        }
        lead="Flexible payments and longer-stay discounts, so you can secure your stay without stress."
        image={PROPERTIES[1].image}
        actions={
          <>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.primary}>
              Send a booking enquiry
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href={CONTACT.phoneHref} className={BTN.ghostDark}>
              <Phone className="h-4 w-4" aria-hidden />
              <span className="tabular-nums">{CONTACT.phone}</span>
            </a>
          </>
        }
      />
    </>
  );
}
