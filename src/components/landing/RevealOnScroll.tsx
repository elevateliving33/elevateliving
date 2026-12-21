"use client";

import { useEffect } from "react";

/**
 * Fades elements marked `data-reveal` up into view as they scroll on screen
 * (stagger with `style={{ "--d": n }}`). Content is never hidden before this
 * runs, and anything already on screen is shown straight away.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const vh = window.innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.dataset.revealed = "";
    }
    document.documentElement.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.1 }
    );
    for (const el of els) if (!("revealed" in el.dataset)) io.observe(el);
    return () => io.disconnect();
  }, []);

  return null;
}
