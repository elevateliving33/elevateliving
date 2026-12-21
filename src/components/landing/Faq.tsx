"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

/** One-open-at-a-time accordion. Answers stay in the page for search engines and find-in-page. */
export function Faq({ items, defaultOpen = 0, dark = false }: { items: readonly { q: string; a: string }[]; defaultOpen?: number; dark?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <ul className={`divide-y border-y ${dark ? "divide-white/15 border-white/15" : "divide-navy-900/10 border-navy-900/10"}`}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.q}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className={`group flex w-full items-center justify-between gap-6 py-[clamp(0.875rem,2.1vh,1.25rem)] text-left font-sans text-[clamp(1rem,0.95rem+0.2vw,1.0625rem)] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-4 ${
                  dark ? "text-white hover:text-brand-200 focus-visible:ring-offset-navy-950" : "text-navy-950 hover:text-brand-700 focus-visible:ring-offset-ivory"
                }`}
              >
                {item.q}
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition duration-300 ${
                    isOpen
                      ? dark
                        ? "rotate-45 bg-brand-500 text-white"
                        : "rotate-45 bg-navy-950 text-white"
                      : dark
                        ? "text-white ring-1 ring-white/25 group-hover:ring-white/50"
                        : "bg-white text-navy-900 ring-1 ring-navy-900/15 group-hover:ring-navy-900/30"
                  }`}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              {/* Padding lives on the inner box, so the collapsed row really is 0 high. */}
              <div className="overflow-hidden">
                <div className="space-y-3 pb-[clamp(1rem,2.4vh,1.375rem)] pr-12">
                  {item.a.split("\n\n").map((para) => (
                    <p key={para} className={`max-w-[62ch] text-[15px] leading-relaxed ${dark ? "text-white/75" : "text-muted"}`}>
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
