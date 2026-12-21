"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { ModelThumb } from "@/components/model/ModelThumb";
import type { ThumbSpec } from "@/components/model/engine";

/** Drag (or use the arrow keys) to wipe between two renders of the same room. */
export function CompareSlider({
  before,
  after,
  beforeLabel,
  afterLabel,
  label,
  className = "aspect-[3/2] lg:aspect-auto lg:h-[clamp(18rem,54vh,32rem)]",
}: {
  before: ThumbSpec;
  after: ThumbSpec;
  beforeLabel: string;
  afterLabel: string;
  label: string;
  className?: string;
}) {
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // A gentle sweep the first time it comes into view hints that it can be dragged.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 2200);
          setPos(50 - 22 * Math.sin(k * Math.PI * 2) * (1 - k * 0.35));
          if (k < 1) raf = requestAnimationFrame(tick);
          else setPos(50);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [touched]);

  return (
    <div ref={rootRef} className={`relative w-full select-none overflow-hidden rounded-[20px] ${className}`}>
      <div className="absolute inset-0">
        <ModelThumb spec={after} size="h-full w-full" className="rounded-none" />
      </div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <ModelThumb spec={before} size="h-full w-full" className="rounded-none" />
      </div>

      {/* Divider and handle. Moved with a transform (a full-width layer slid by pos%), so it never counts as a layout shift. */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ transform: `translateX(${pos}%)` }}>
        <div className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.25)]">
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy-900 shadow-lg ring-4 ring-white/40">
            <ChevronsLeftRight className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Labels sit above the divider so it never cuts through them. */}
      <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-950 shadow-sm backdrop-blur">
        {afterLabel}
      </span>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        aria-label={`${label}. Slide to compare.`}
        aria-valuetext={`${Math.round(pos)}% ${beforeLabel.toLowerCase()}`}
        onChange={(e) => {
          setTouched(true);
          setPos(Number(e.target.value));
        }}
        onPointerDown={() => setTouched(true)}
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 rounded-[20px] ring-brand-400 ring-offset-2 peer-focus-visible:ring-2" />
    </div>
  );
}
