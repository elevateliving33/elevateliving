"use client";

import { useEffect, useRef } from "react";
import { Check, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/site-content";

const NEXT_STEPS = [
  {
    title: "We review your property",
    body: "Our team looks at your location, layout and condition to work out its short-let earning potential.",
  },
  {
    title: "Your estimate, within 24 hours",
    body: "We'll call or email with your income estimate and answer any questions.",
  },
  {
    title: "Property set-up",
    body: "If it's a fit, we handle the photography, listing and set-up. Most homes are live within 7 days, with no fixed contract.",
  },
];

/** Shown in place of the form once the enquiry is saved. */
export function EstimateSuccess({ firstName }: { firstName: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  return (
    <div className="mx-auto flex h-full max-w-[36rem] flex-col px-5 py-7 sm:px-7 lg:py-[clamp(1.25rem,3.4vh,2.25rem)]" role="status">
      <span className="flex h-11 w-11 animate-pop items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30">
        <Check className="h-5 w-5" strokeWidth={3} aria-hidden />
      </span>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-[clamp(1.25rem,1.05rem+0.55vw,1.5rem)] leading-tight tracking-[-0.015em] text-navy-900 outline-none"
      >
        We&apos;ve received your enquiry{firstName ? `, ${firstName}` : ""}.
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Thank you. Elevate Living Estates will follow up on your enquiry with your short-let income estimate,
        usually within 24 hours.
      </p>

      <ol className="mt-[clamp(1rem,2.6vh,1.5rem)] space-y-[clamp(0.625rem,1.6vh,1rem)]">
        {NEXT_STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold tabular-nums text-brand-600">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-navy-900">{s.title}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-[clamp(1rem,2.6vh,1.5rem)]">
        <p className="text-[13px] text-muted">Can&apos;t wait? Speak to the team now:</p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <a
            href={CONTACT.phoneHref}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-medium text-white transition hover:bg-navy-800"
          >
            <Phone className="h-4 w-4" aria-hidden />
            {CONTACT.phone}
          </a>
          <a
            href={CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            WhatsApp us
          </a>
        </div>
      </div>
    </div>
  );
}
