"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

/** Sticky "Get my estimate" bar on mobile, hidden while the form is on screen. */
export function MobileCta({ label = "Get my free income estimate" }: { label?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const form = document.getElementById("estimate");
    if (!form) return;
    // Show once the form (the hero) has scrolled away.
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!visible}
    >
      <a
        href="#estimate"
        data-start-estimate
        tabIndex={visible ? 0 : -1}
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-base font-bold text-white shadow-xl shadow-brand-500/30"
      >
        {label}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );
}
