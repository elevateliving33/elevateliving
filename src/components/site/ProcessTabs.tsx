"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CircleCheck } from "lucide-react";

export interface ProcessStep {
  title: string;
  intro: string;
  points: string[];
  outro?: string;
}

/** Numbered steps as tabs, with the chosen step's detail in a dark panel. */
export function ProcessTabs({ steps, label }: { steps: ProcessStep[]; label: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const step = steps[active];

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + steps.length) % steps.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-6">
      <div role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKeyDown} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {steps.map((s, i) => {
          const selected = i === active;
          return (
            <button
              key={s.title}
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
              className={`group flex items-center gap-4 rounded-3xl px-4 py-[clamp(0.75rem,2vh,1.125rem)] text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 sm:px-5 ${
                selected ? "bg-white shadow-[0_18px_40px_-24px_rgba(10,46,69,0.35)] ring-1 ring-navy-900/[0.08]" : "hover:bg-white/60"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-medium tabular-nums transition ${
                  selected ? "bg-navy-900 text-white" : "bg-navy-900/[0.06] text-navy-800 group-hover:bg-navy-900/10"
                }`}
              >
                0{i + 1}
              </span>
              <span className={`text-subheading ${selected ? "text-navy-950" : "text-navy-800"}`}>{s.title}</span>
            </button>
          );
        })}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="grain relative overflow-hidden rounded-[28px] bg-navy-950 p-6 text-white shadow-[0_30px_70px_-30px_rgba(4,25,42,0.6)] sm:p-8 lg:min-h-[clamp(24rem,56vh,32rem)]"
      >
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
        <div key={active} className="animate-fade-up">
          <p className="eyebrow text-brand-300">
            Step {active + 1} of {steps.length}
          </p>
          <h3 className="mt-3 text-heading">{step.title}</h3>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/80">{step.intro}</p>
          <ul className="mt-5 space-y-2">
            {step.points.map((p, i) => (
              <li
                key={p}
                className="flex animate-fade-up gap-3 rounded-2xl bg-white/[0.06] px-4 py-3 text-[15px] leading-snug ring-1 ring-inset ring-white/10"
                style={{ animationDelay: `${100 + i * 80}ms` }}
              >
                <CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-300" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          {step.outro && <p className="mt-5 text-sm text-white/70">{step.outro}</p>}
        </div>
      </div>
    </div>
  );
}
