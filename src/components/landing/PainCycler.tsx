"use client";

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 2400;

/**
 * One landlord headache at a time, in huge type: it rises in, a line strikes
 * it out, and the next one takes its place. Every phrase sits in the same
 * grid cell, so the block is always as big as the longest one and nothing
 * around it moves. Decorative: the heading carries the same words for screen
 * readers. Pauses off screen, in background tabs and for reduced motion.
 */
export function PainCycler({ pains }: { pains: readonly string[] }) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = false;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (onScreen && !document.hidden) setIndex((n) => (n + 1) % pains.length);
    }, HOLD_MS);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [pains.length]);

  return (
    <span ref={ref} aria-hidden className="grid">
      {pains.map((pain, n) => {
        const state = n === index ? "now" : n === (index - 1 + pains.length) % pains.length ? "gone" : "next";
        return (
          <span
            key={pain}
            className={`relative col-start-1 row-start-1 w-fit text-white transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              state === "now" ? "translate-y-0 opacity-100" : state === "gone" ? "-translate-y-[0.35em] opacity-0" : "translate-y-[0.35em] opacity-0"
            }`}
          >
            {pain}
            {/* The strike: draws across shortly after the phrase lands, and leaves with it. */}
            <span
              className={`absolute inset-x-[-0.04em] top-[0.56em] h-[0.085em] origin-left rounded-full bg-brand-400 transition-[scale] ${
                state === "now" ? "scale-x-100 delay-700 duration-500" : state === "gone" ? "scale-x-100 duration-0" : "scale-x-0 duration-0"
              }`}
            />
          </span>
        );
      })}
    </span>
  );
}
