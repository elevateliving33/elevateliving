"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, BadgePercent, CalendarClock, CircleCheck, Moon } from "lucide-react";

/** Every fact here comes from Elevate's booking terms, offers and listings. */
const STAYS = [
  {
    label: "A few nights",
    range: "1 to 6 nights",
    title: "Short stays and business trips",
    body: "Arrive any time from 3pm with 24/7 self check-in, and leave by 10am. Everything's ready: fresh linen and towels, a fully equipped kitchen and fast Wi-Fi.",
    points: ["Self check-in, 24/7", "Fresh linen and towels on arrival", "Free parking at every home"],
    offer: { big: "Mon–Fri", label: "Booking 3 or more Monday-to-Friday stays? Ask us for special rates." },
  },
  {
    label: "A week or two",
    range: "7+ nights",
    title: "Projects, contracts and holidays",
    body: "Settle in properly. Staying more than a week? Our cleaners change the linen mid-stay, and you save on every night.",
    points: ["Up to 12.5% off stays of 7+ nights", "Mid-stay linen changeover", "Dedicated workspace in most homes"],
    offer: { big: "12.5%", label: "Up to 12.5% off stays of 7 nights or more." },
  },
  {
    label: "A month or more",
    range: "28+ nights",
    title: "Relocations and long stays",
    body: "A furnished home without a long tenancy. Spread the cost with Book Now, Pay Later, and we'll keep the place fresh with a mid-stay clean.",
    points: ["Up to 12.5% off stays of 28+ nights", "Pay 50% now, 50% closer to check-in", "Stays over 3 months by agreement"],
    offer: { big: "12.5%", label: "Up to 12.5% off stays of 28 nights or more." },
  },
];

/** Pick a length of stay to see what's included and which offers apply. */
export function StayPlanner() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const stay = STAYS[active];

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + STAYS.length) % STAYS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Length of stay" onKeyDown={onKeyDown} className="grid gap-2 sm:grid-cols-3">
        {STAYS.map((s, i) => {
          const selected = i === active;
          return (
            <button
              key={s.label}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${id}-tab-${i}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex items-center gap-3 rounded-3xl px-5 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                selected ? "bg-navy-950 text-white shadow-[0_18px_40px_-20px_rgba(4,25,42,0.6)]" : "bg-white text-navy-900 ring-1 ring-navy-900/[0.08] hover:ring-navy-900/20"
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${selected ? "bg-brand-500" : "bg-navy-900/[0.06]"}`}>
                <Moon className="h-4 w-4" aria-hidden />
              </span>
              <span>
                <span className="block text-[15px] font-semibold">{s.label}</span>
                <span className={`block text-sm ${selected ? "text-white/70" : "text-muted"}`}>{s.range}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
      >
        <div key={`a${active}`} className="animate-fade-up rounded-[26px] bg-white p-6 ring-1 ring-navy-900/[0.07] sm:p-8">
          <h3 className="text-heading text-navy-950">{stay.title}</h3>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{stay.body}</p>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {stay.points.map((p) => (
              <li key={p} className="flex gap-2.5 rounded-2xl bg-ivory px-4 py-3 text-sm font-medium text-navy-900">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div key={`b${active}`} className="grain relative flex animate-fade-up flex-col justify-between overflow-hidden rounded-[26px] bg-navy-950 p-6 text-white [animation-delay:80ms] sm:p-8">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl" />
          <div>
            <p className="eyebrow flex items-center gap-2 text-brand-300">
              <BadgePercent className="h-4 w-4" aria-hidden />
              Offer
            </p>
            <p className="mt-3 font-display text-stat">{stay.offer.big}</p>
            <p className="mt-2 max-w-xs text-[15px] text-white/80">{stay.offer.label}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/special-offers" className="group inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-navy-950 transition hover:bg-brand-50">
              All offers
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="/payment-plan" className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-white/10">
              <CalendarClock className="h-4 w-4" aria-hidden />
              Pay later
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
