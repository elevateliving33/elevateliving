"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts the number in `value` up from zero when it scrolls into view
 * ("12%", "7", "24/7"…). The final value reserves the space, so nothing moves.
 */
export function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^(\D*)(\d+)(.*)$/);
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\D*)(\d+)(.*)$/);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = Number(m[2]);
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (!started) setN(0);
          return;
        }
        started = true;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / duration);
          setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  const shown = match && n !== null ? `${match[1]}${n}${match[3]}` : value;

  return (
    <span ref={ref} className="relative inline-block tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="invisible">
        {value}
      </span>
      <span aria-hidden className="absolute inset-0">
        {shown}
      </span>
    </span>
  );
}
