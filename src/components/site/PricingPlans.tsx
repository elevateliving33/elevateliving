"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { ESTIMATE_PATH } from "@/lib/site-content";

interface Plan {
  fee: string;
  name: string;
  bestFor: string;
  /** "Everything in X, plus:" for the upper plan. */
  plus?: string;
  items: { title: string; detail?: string }[];
}

const PLAN_GROUPS: { id: "management" | "cohosting"; label: string; chooseIf: string[]; plans: [Plan, Plan] }[] = [
  {
    id: "management",
    label: "Full management",
    chooseIf: ["No day-to-day involvement", "Cleaning & maintenance handled", "Top revenue, no stress"],
    plans: [
      {
        fee: "15%",
        name: "Standard",
        bestFor: "We handle everything, from listing and pricing to cleaning and guests.",
        items: [
          { title: "Listing creation & optimisation", detail: "Airbnb, Booking.com and more" },
          { title: "Dynamic pricing", detail: "Rates tuned to demand and season" },
          { title: "24/7 guest communication", detail: "Enquiries, check-in and issues" },
          { title: "Check-in & check-out", detail: "Key handovers or smart locks" },
          { title: "Cleaning & laundry management" },
          { title: "Basic maintenance coordination" },
          { title: "Guest screening & deposits" },
          { title: "Monthly performance reports" },
        ],
      },
      {
        fee: "18%",
        name: "Premium",
        bestFor: "The full premium treatment for your guests and your property.",
        plus: "Everything in Standard, plus:",
        items: [
          { title: "Interior design consultation", detail: "Styling to lift appeal and revenue" },
          { title: "Luxury guest experience", detail: "Premium linens, welcome pack" },
          { title: "Full maintenance coordination", detail: "Plumbers, electricians, repairs" },
          { title: "Dedicated account manager" },
          { title: "Damage & insurance claims" },
          { title: "Marketing & listing boost", detail: "Social media and better placement" },
        ],
      },
    ],
  },
  {
    id: "cohosting",
    label: "Co-hosting",
    chooseIf: ["You want to stay involved", "You'll arrange cleaning yourself", "Lower fee, more control"],
    plans: [
      {
        fee: "10%",
        name: "Basic",
        bestFor: "We run guests and pricing; you arrange cleaning with our task scheduler.",
        items: [
          { title: "Listing optimisation & syncing", detail: "Airbnb, Booking.com and Vrbo" },
          { title: "Guest messaging", detail: "Before, during and after every stay" },
          { title: "Pricing strategy & calendar management" },
          { title: "Cleaning & maintenance scheduler", detail: "Reminders; you book your providers" },
          { title: "Monthly earnings & occupancy reports" },
        ],
      },
      {
        fee: "12%",
        name: "Premium",
        bestFor: "Round-the-clock guest cover and a monthly strategy call.",
        plus: "Everything in Basic, plus:",
        items: [
          { title: "24/7 guest support", detail: "Late-night issues and check-ins" },
          { title: "Guest review management" },
          { title: "Task automation & smart scheduling" },
          { title: "Revenue growth strategy", detail: "A monthly performance call" },
          { title: "Digital house manual & guidebook" },
        ],
      },
    ],
  },
];

/** Fees side by side, with a switch between full management and co-hosting. */
export function PricingPlans({ initial = "management" }: { initial?: "management" | "cohosting" }) {
  const [active, setActive] = useState(PLAN_GROUPS.findIndex((g) => g.id === initial));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const group = PLAN_GROUPS[active];

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + 1) % PLAN_GROUPS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
        <div role="tablist" aria-label="Service" onKeyDown={onKeyDown} className="inline-flex w-fit rounded-full bg-navy-900/[0.06] p-1">
          {PLAN_GROUPS.map((g, i) => (
            <button
              key={g.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`h-10 rounded-full px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                i === active ? "bg-navy-950 text-white shadow" : "text-navy-800 hover:text-navy-950"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
        <ul key={`c${group.id}`} aria-label={`Choose ${group.label.toLowerCase()} if`} className="flex animate-fade-in flex-wrap gap-2 text-sm">
          <li className="flex h-9 items-center font-semibold text-navy-950">Best if:</li>
          {group.chooseIf.map((c) => (
            <li key={c} className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-navy-900 ring-1 ring-navy-900/10">
              <Check className="h-3.5 w-3.5 text-brand-500" strokeWidth={3} aria-hidden />
              {c}
            </li>
          ))}
        </ul>
      </div>

      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} key={group.id} className="mt-4 grid animate-fade-in gap-4 lg:grid-cols-2">
        {group.plans.map((plan, i) => {
          const dark = i === 1;
          return (
            <article
              key={plan.name}
              className={`relative flex flex-col overflow-hidden rounded-[26px] p-6 sm:p-7 lg:p-6 ${
                dark ? "grain bg-navy-950 text-white shadow-[0_30px_70px_-30px_rgba(4,25,42,0.6)]" : "bg-white ring-1 ring-navy-900/[0.08]"
              }`}
            >
              {dark && <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className={`text-subheading ${dark ? "text-white" : "text-navy-950"}`}>
                    {group.label} · {plan.name}
                  </h3>
                  <p className={`mt-1 text-sm leading-snug ${dark ? "text-white/75" : "text-muted"}`}>{plan.bestFor}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className={`font-display text-stat ${dark ? "text-white" : "text-navy-950"}`}>{plan.fee}</span>
                  <span className={`block text-xs ${dark ? "text-white/65" : "text-muted"}`}>fee</span>
                </p>
              </div>
              {plan.plus && <p className={`mt-4 text-sm font-semibold ${dark ? "text-brand-200" : "text-brand-600"}`}>{plan.plus}</p>}
              <ul className={`${plan.plus ? "mt-2" : "mt-4"} grid gap-x-6 gap-y-2.5 text-sm xl:grid-cols-2`}>
                {plan.items.map((item) => (
                  <li key={item.title} className="flex gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        dark ? "bg-brand-500 text-white" : "bg-navy-950 text-white"
                      }`}
                    >
                      {plan.plus ? <Plus className="h-3 w-3" strokeWidth={3} aria-hidden /> : <Check className="h-3 w-3" strokeWidth={3} aria-hidden />}
                    </span>
                    <span>
                      <span className={`font-medium ${dark ? "text-white" : "text-navy-950"}`}>{item.title}</span>
                      {item.detail && <span className={`block text-[13px] leading-snug ${dark ? "text-white/65" : "text-muted"}`}>{item.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                <Link
                  href={ESTIMATE_PATH}
                  className={`group inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition ${
                    dark ? "bg-brand-500 text-white hover:bg-brand-600" : "bg-navy-950 text-white hover:bg-navy-800"
                  }`}
                >
                  Get my free estimate
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-muted">
        The more properties you have with us, the less you pay. Further discounts may be available: ask the team for a quote.
      </p>
    </div>
  );
}
