"use client";

import { useId, useState } from "react";
import { MapPin } from "lucide-react";

/** Areas Elevate covers, in tabs (e.g. London / elsewhere), as chips. */
export function AreaTabs({ groups }: { groups: { label: string; areas: string[] }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  return (
    <div>
      <div role="tablist" aria-label="Areas" className="inline-flex rounded-full bg-white/[0.06] p-1 ring-1 ring-inset ring-white/10">
        {groups.map((g, i) => (
          <button
            key={g.label}
            role="tab"
            type="button"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            onClick={() => setActive(i)}
            className={`h-10 rounded-full px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
              i === active ? "bg-white text-navy-950" : "text-white/80 hover:text-white"
            }`}
          >
            {g.label}
            <span className="ml-2 tabular-nums opacity-60">{g.areas.length}</span>
          </button>
        ))}
      </div>
      <ul id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} key={active} className="mt-6 flex flex-wrap gap-2">
        {groups[active].areas.map((a, i) => (
          <li
            key={a}
            className="inline-flex animate-fade-up items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 py-2 text-sm text-white/90 ring-1 ring-inset ring-white/10"
            style={{ animationDelay: `${Math.min(i, 20) * 25}ms` }}
          >
            <MapPin className="h-3.5 w-3.5 text-brand-300" aria-hidden />
            {a}
          </li>
        ))}
      </ul>
    </div>
  );
}
