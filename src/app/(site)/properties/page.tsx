import { ArrowUpRight } from "lucide-react";
import { HomesExplorer } from "@/components/site/HomesExplorer";
import { ContactCard, PageBand } from "@/components/site/sections";
import { BTN, Eyebrow, WRAP } from "@/components/site/ui";
import { PROPERTIES } from "@/lib/properties";
import { BOOKING } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/properties");
}

export default function PropertiesPage() {
  const guests = Math.max(...PROPERTIES.map((p) => p.guests));
  return (
    <>
      <PageBand
        id="page-title"
        eyebrow="Our homes"
        title="Serviced homes in London & Northampton"
        lead={`${PROPERTIES.length} fully furnished houses and apartments, sleeping up to ${guests}. Every one has self check-in, free parking and super-fast Wi-Fi.`}
      />

      <section aria-label="Homes" className="bg-ivory py-12 lg:py-16">
        <HomesExplorer wrap={WRAP} layout="grid">
          <p className="text-lead text-muted">Filter by area, then view a home or book it straight away.</p>
        </HomesExplorer>
      </section>

      <section aria-labelledby="enquire-title" className="bg-ivory pb-16 lg:pb-24">
        <div className={`${WRAP} grid gap-4 lg:grid-cols-[1.2fr_1fr]`}>
          <div data-reveal className="rounded-[28px] bg-white p-7 ring-1 ring-navy-900/[0.07] sm:p-9">
            <Eyebrow>Can&apos;t find what you need?</Eyebrow>
            <h2 id="enquire-title" className="mt-4 text-heading text-navy-950">
              We&apos;ve got you covered.
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
              Need different dates, more beds, or a home for a whole team on a long project? Send us a booking enquiry and
              we&apos;ll come back to you with options.
            </p>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={`${BTN.navy} mt-6`}>
              Send a booking enquiry
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
          <div data-reveal style={{ ["--d" as string]: 1 }}>
            <ContactCard title="Prefer to talk?" body="Call or message the team and we'll help you choose." />
          </div>
        </div>
      </section>
    </>
  );
}
