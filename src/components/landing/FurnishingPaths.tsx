"use client";

import { useState } from "react";
import { Hammer, Sparkles } from "lucide-react";
import type { ThumbSpec } from "@/components/model/engine";
import { CompareSlider } from "./CompareSlider";

const PATHS = {
  elevate: {
    label: "We furnish it",
    icon: Sparkles,
    before: { kind: "room", finish: 3, furnishing: "none", plan: "", hd: true } as ThumbSpec,
    after: { kind: "room", finish: 3, furnishing: "full", plan: "", hd: true } as ThumbSpec,
    beforeLabel: "Empty",
    afterLabel: "Furnished by Elevate",
    alt: "Before and after: an empty room, then the same room furnished and styled by Elevate",
  },
  self: {
    label: "You furnish it",
    icon: Hammer,
    before: { kind: "room", finish: 2, furnishing: "none", plan: "self", hd: true } as ThumbSpec,
    after: { kind: "room", finish: 2, furnishing: "full", plan: "", hd: true } as ThumbSpec,
    beforeLabel: "Boxes in",
    afterLabel: "Set up by you",
    alt: "Before and after: a room with your furniture still boxed, then the same room set up and ready for guests",
  },
} as const;

type PathKey = keyof typeof PATHS;

/** Both ways to furnish, as a switch over a before/after render. */
export function FurnishingPaths() {
  const [active, setActive] = useState<PathKey>("elevate");
  const path = PATHS[active];

  return (
    <div>
      <div role="radiogroup" aria-label="Who furnishes it" className="inline-flex rounded-full bg-navy-900/[0.06] p-1.5">
        {(Object.keys(PATHS) as PathKey[]).map((key) => {
          const Icon = PATHS[key].icon;
          const selected = key === active;
          return (
            <button
              key={key}
              role="radio"
              type="button"
              aria-checked={selected}
              onClick={() => setActive(key)}
              className={`inline-flex h-12 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 sm:px-6 ${
                selected ? "bg-navy-950 text-white shadow-lg" : "text-navy-800 hover:text-navy-950"
              }`}
            >
              <Icon className={`h-[18px] w-[18px] ${selected ? "text-brand-300" : "text-brand-500"}`} aria-hidden />
              {PATHS[key].label}
            </button>
          );
        })}
      </div>
      <div className="mt-4 rounded-[28px] bg-white p-2.5 shadow-[0_30px_70px_-34px_rgba(10,46,69,0.45)] ring-1 ring-navy-900/[0.06] sm:p-3">
        <CompareSlider
          key={active}
          before={path.before}
          after={path.after}
          beforeLabel={path.beforeLabel}
          afterLabel={path.afterLabel}
          label={path.alt}
          className="aspect-[3/2] lg:aspect-auto lg:h-[clamp(17rem,58vh,36rem)]"
        />
      </div>
    </div>
  );
}
