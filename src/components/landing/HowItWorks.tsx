"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CalendarDays, Check, CircleCheck, Headset, LineChart, Phone } from "lucide-react";
import { PROPERTIES } from "@/lib/properties";

const STEPS = [
  {
    title: "Consultation",
    body: "A personal call to understand your goals, assess the property and agree a pricing strategy.",
    points: ["Initial property assessment", "Pricing strategy", "Q&A on your needs"],
  },
  {
    title: "Onboarding",
    body: "We set everything up: the listing, photography, cleaning and maintenance schedules, and the paperwork.",
    points: ["Listing creation & optimisation", "Professional photography", "Cleaning & maintenance schedules", "Contracts & documentation"],
  },
  {
    title: "Go live",
    body: "Your property goes live on the major booking platforms, and we run it day to day.",
    points: ["Live on Airbnb & more", "24/7 guest management", "Regular performance reports"],
  },
];

const STEP_MS = 6500;

/**
 * Three-step stepper: plays through on its own until someone picks a step.
 * Every description stays visible, so the list never changes height as it plays.
 * `children` is the section heading.
 */
export function HowItWorks({ children }: { children?: ReactNode }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      queueMicrotask(() => setAuto(false));
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + STEPS.length) % STEPS.length;
    pick(next);
    tabRefs.current[next]?.focus();
  };

  const running = auto && inView && !hovered;

  return (
    <div
      ref={rootRef}
      className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-[clamp(2.5rem,5vw,5rem)]"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div>
        {children && <div className="mb-[clamp(1.25rem,3.5vh,2.25rem)]">{children}</div>}
        <div role="tablist" aria-label="How it works" aria-orientation="vertical" onKeyDown={onKeyDown} className="-mx-2 space-y-1.5 sm:-mx-3">
          {STEPS.map((step, i) => {
            const selected = i === active;
            return (
              <button
                key={step.title}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                type="button"
                id={`how-tab-${i}`}
                aria-selected={selected}
                aria-controls="how-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(i)}
                className={`group relative w-full overflow-hidden rounded-3xl px-4 py-[clamp(0.75rem,1.9vh,1.125rem)] text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 sm:px-5 ${
                  selected ? "bg-white shadow-[0_18px_40px_-24px_rgba(10,46,69,0.35)] ring-1 ring-navy-900/[0.08]" : "hover:bg-white/60"
                }`}
              >
                <span className="flex items-start gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-medium tabular-nums transition ${
                      selected ? "bg-navy-900 text-white" : "bg-navy-900/[0.06] text-navy-800 group-hover:bg-navy-900/10"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span className="min-w-0 pt-1.5">
                    <span className={`block text-subheading transition ${selected ? "text-navy-950" : "text-navy-800"}`}>{step.title}</span>
                    <span className={`mt-1 block text-[15px] leading-relaxed transition ${selected ? "text-navy-800" : "text-muted"}`}>{step.body}</span>
                  </span>
                </span>
                {selected && (
                  <span aria-hidden className="absolute inset-x-6 bottom-0 h-0.5 overflow-hidden rounded-full bg-navy-900/[0.06]">
                    <span
                      key={`${active}-${auto}`}
                      className={`block h-full origin-left bg-brand-500 ${auto ? "animate-progress" : ""}`}
                      style={{
                        animationDuration: `${STEP_MS}ms`,
                        animationPlayState: running ? "running" : "paused",
                        transform: auto ? undefined : "scaleX(1)",
                      }}
                      onAnimationEnd={() => auto && setActive((a) => (a + 1) % STEPS.length)}
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="how-panel"
        role="tabpanel"
        aria-labelledby={`how-tab-${active}`}
        className="grain relative h-[clamp(25rem,62vh,36rem)] overflow-hidden rounded-[28px] bg-navy-950 p-5 text-white shadow-[0_30px_70px_-30px_rgba(4,25,42,0.6)] sm:p-[clamp(1.5rem,3.4vh,2.25rem)]"
      >
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 -z-10 h-72 w-72 rounded-full bg-navy-600/40 blur-3xl" />
        <div key={active} className="flex h-full animate-fade-up flex-col">
          {active === 0 && <ConsultationPreview points={STEPS[0].points} />}
          {active === 1 && <OnboardingPreview points={STEPS[1].points} />}
          {active === 2 && <GoLivePreview />}
        </div>
      </div>
    </div>
  );
}

function PreviewHeader({ icon, title, sub, chip }: { icon: React.ReactNode; title: string; sub: string; chip?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">{icon}</span>
        <div>
          <p className="text-[15px] font-semibold">{title}</p>
          <p className="text-sm text-white/70">{sub}</p>
        </div>
      </div>
      {chip && <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/15 sm:inline">{chip}</span>}
    </div>
  );
}

function ConsultationPreview({ points }: { points: string[] }) {
  return (
    <>
      <PreviewHeader icon={<Phone className="h-5 w-5" aria-hidden />} title="Free consultation" sub="With your Elevate property manager" chip="Phone or video" />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">On the agenda</p>
      <ul className="mt-3 space-y-2">
        {points.map((p, i) => (
          <li
            key={p}
            className="flex animate-fade-up items-center gap-3 rounded-2xl bg-white/[0.06] px-4 py-[clamp(0.625rem,1.5vh,0.875rem)] text-[15px] ring-1 ring-inset ring-white/10"
            style={{ animationDelay: `${120 + i * 90}ms` }}
          >
            <CircleCheck className="h-[18px] w-[18px] shrink-0 text-brand-300" aria-hidden />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white p-4 text-navy-900">
        <CalendarDays className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <div className="min-w-0">
          <p className="text-sm font-semibold">At a time that suits you</p>
          <p className="text-[13px] text-muted">Usually straight after your estimate</p>
        </div>
        <span className="ml-auto shrink-0 rounded-full bg-brand-500 px-3.5 py-1.5 text-xs font-semibold text-white">Free</span>
      </div>
    </>
  );
}

function OnboardingPreview({ points }: { points: string[] }) {
  return (
    <>
      <PreviewHeader icon={<Check className="h-5 w-5" strokeWidth={3} aria-hidden />} title="Getting your home guest-ready" sub="We handle the set-up, start to finish" chip="About 7 days" />
      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-white/75">Set-up progress</span>
        <span className="font-semibold tabular-nums">3 of 4 done</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-3/4 origin-left animate-progress rounded-full bg-gradient-to-r from-brand-500 to-brand-300" style={{ animationDuration: "1.2s" }} />
      </div>
      <ul className="mt-5 space-y-2">
        {points.map((p, i) => {
          const done = i < 3;
          return (
            <li
              key={p}
              className="flex animate-fade-up items-center gap-3 rounded-2xl bg-white/[0.06] px-4 py-[clamp(0.625rem,1.5vh,0.875rem)] text-[15px] ring-1 ring-inset ring-white/10"
              style={{ animationDelay: `${120 + i * 90}ms` }}
            >
              {done ? (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500">
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                </span>
              ) : (
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                  <span className="absolute h-5 w-5 animate-ping rounded-full bg-brand-400/40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-300" />
                </span>
              )}
              <span className="min-w-0 flex-1">{p}</span>
              <span className={`text-xs ${done ? "text-white/60" : "font-medium text-brand-200"}`}>{done ? "Done" : "In progress"}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** A month at a glance with booked nights highlighted (illustrative). */
const BOOKED = new Set([2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30]);

function GoLivePreview() {
  return (
    <>
      <div className="flex gap-4">
        <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl sm:h-32 sm:w-44">
          <Image src={PROPERTIES[0].image} alt="" fill sizes="176px" className="object-cover" placeholder="blur" />
          <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-navy-900">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>
        <div className="min-w-0 py-1">
          <p className="text-[15px] font-semibold">Your listing, live</p>
          <p className="mt-1 text-sm leading-snug text-white/70">On Airbnb and the other major booking platforms.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs ring-1 ring-white/15">
              <Headset className="h-3 w-3" aria-hidden />
              24/7 guests
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs ring-1 ring-white/15">
              <LineChart className="h-3 w-3" aria-hidden />
              Monthly reports
            </span>
          </div>
        </div>
      </div>
      <div className="mt-auto rounded-2xl bg-white/[0.06] p-4 ring-1 ring-inset ring-white/10">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-[0.14em] text-white/60">Example month · bookings</span>
          <span className="inline-flex items-center gap-1.5 text-white/70">
            <span className="h-2 w-2 rounded-sm bg-brand-400" /> Booked
          </span>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5" aria-hidden>
          {Array.from({ length: 31 }, (_, d) => (
            <span
              key={d}
              className={`flex h-[clamp(1.375rem,3.2vh,2rem)] animate-fade-in items-center justify-center rounded-md text-[11px] tabular-nums ${
                BOOKED.has(d + 1) ? "bg-brand-500/85 text-white" : "bg-white/[0.06] text-white/50"
              }`}
              style={{ animationDelay: `${d * 18}ms` }}
            >
              {d + 1}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
