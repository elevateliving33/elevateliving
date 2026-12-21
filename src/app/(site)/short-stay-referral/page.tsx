import { ArrowUpRight, HardHat, MessageSquareShare, PoundSterling, Send } from "lucide-react";
import { DarkSection, LightSection, SectionHead } from "@/components/site/landlord";
import { CtaPanel, PageHero } from "@/components/site/sections";
import { BTN, GAP, d } from "@/components/site/ui";
import { PROPERTIES } from "@/lib/properties";
import { BOOKING, CONTACT } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/short-stay-referral");
}

const STEPS = [
  { icon: MessageSquareShare, title: "Share our details", body: "Tell anyone who might need a place to stay about us. The more, the merrier." },
  { icon: Send, title: "They book a stay", body: "They send us an enquiry using our booking enquiry form and add your name as the referrer." },
  { icon: PoundSterling, title: "You get paid", body: "Once they've booked, we message you to confirm, and you receive 5% of the reservation value." },
];

export default function ReferralPage() {
  const silverstone = PROPERTIES[4];
  return (
    <>
      <PageHero
        id="page-title"
        eyebrow="Refer a guest"
        title={
          <>
            Earn easy money <span className="text-brand-300">for referring a friend.</span>
          </>
        }
        lead="Know someone who needs accommodation? Refer them to us and we'll pay you 5% of their total reservation as a thank you."
        image={silverstone.gallery[0].src}
        imageAlt={silverstone.gallery[0].alt}
        badge={
          <div className="rounded-2xl bg-white px-5 py-4 text-navy-950 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Your reward</p>
            <p className="font-display text-3xl font-medium">5% of the booking</p>
          </div>
        }
        actions={
          <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.primary}>
            Refer someone
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        }
      />

      <LightSection labelledBy="how-title">
        <SectionHead n="01" eyebrow="How it works" id="how-title" title="Three steps to your reward." lead="We do all the legwork. You get paid." />
        <ol className={`${GAP} grid gap-4 lg:grid-cols-3`}>
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} data-reveal style={d(i + 1)} className="relative rounded-[28px] bg-white p-7 ring-1 ring-navy-900/[0.07] sm:p-8">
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
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeadBlock />
          <div data-reveal style={d(1)} className="rounded-[28px] bg-white/[0.05] p-7 ring-1 ring-inset ring-white/10 sm:p-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500">
              <HardHat className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-6 text-subheading">Working on a site or a long project?</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-white/80">
              Make your conversations profitable: simply let other workers on site know who you&apos;re staying with. It can be
              as easy as telling them to search for us. We&apos;ll do the rest.
            </p>
          </div>
        </div>
      </DarkSection>

      <CtaPanel
        id="cta-title"
        eyebrow="Refer a guest"
        title={
          <>
            Refer a guest, <span className="text-brand-300">earn 5%.</span>
          </>
        }
        lead="Send them our way using the booking enquiry form, with your name as the referrer."
        image={PROPERTIES[3].image}
        actions={
          <>
            <a href={BOOKING.enquiryForm} target="_blank" rel="noopener noreferrer" className={BTN.primary}>
              Refer now
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className={BTN.ghostDark}>
              Ask on WhatsApp
            </a>
          </>
        }
      />
    </>
  );
}

function SectionHeadBlock() {
  return (
    <div data-reveal>
      <p className="eyebrow flex items-center gap-3 text-brand-300">
        <span className="tabular-nums">02</span>
        <span aria-hidden className="h-px w-8 bg-current opacity-60" />
        Why it works
      </p>
      <h2 id="why-title" className="mt-4 text-title">
        Most agents say no to short stays. <span className="text-brand-300">We say yes.</span>
      </h2>
      <p className="mt-5 max-w-lg text-lead text-white/80">
        Most letting agents need a minimum tenancy of six months, occasionally three. So when someone asks for a shorter stay,
        almost every agent has to turn them down. Partner with Elevate and start earning from those enquiries instead.
      </p>
    </div>
  );
}
