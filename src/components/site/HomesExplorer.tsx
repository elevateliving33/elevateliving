"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PROPERTIES, type Region } from "@/lib/properties";
import { PropertyCard } from "./PropertyCard";

const FILTERS: ("All" | Region)[] = ["All", "London", "Northampton"];

/** Lines the strip up with the page's content edge, however wide the screen. */
const STRIP_PAD =
  "px-5 sm:px-8 lg:px-10 xl:px-14 min-[90rem]:px-[calc((100vw_-_90rem)/2_+_3.5rem)] scroll-px-5 sm:scroll-px-8 lg:scroll-px-10 xl:scroll-px-14 min-[90rem]:scroll-px-[calc((100vw_-_90rem)/2_+_3.5rem)]";

/**
 * Elevate's homes with an area filter: a swipeable strip (with arrows) or a
 * grid. `children` is the section heading.
 */
export function HomesExplorer({
  children,
  wrap,
  layout,
  dark = false,
}: {
  children?: ReactNode;
  wrap: string;
  layout: "strip" | "grid";
  dark?: boolean;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [edges, setEdges] = useState({ start: true, end: false });
  const listRef = useRef<HTMLUListElement>(null);
  const homes = filter === "All" ? PROPERTIES : PROPERTIES.filter((p) => p.region === filter);

  useEffect(() => {
    const list = listRef.current;
    if (layout !== "strip" || !list) return;
    const update = () => {
      const max = list.scrollWidth - list.clientWidth;
      setEdges({ start: list.scrollLeft <= 8, end: list.scrollLeft >= max - 8 });
    };
    list.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => {
      list.removeEventListener("scroll", update);
      ro.disconnect();
    };
    // The list re-mounts when the filter changes, so observe the new one.
  }, [layout, filter]);

  const choose = (f: (typeof FILTERS)[number]) => {
    setFilter(f);
    listRef.current?.scrollTo({ left: 0 });
  };

  const go = (dir: 1 | -1) => {
    const list = listRef.current;
    const card = list?.children[0] as HTMLElement | undefined;
    if (!list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 16;
    list.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: "smooth" });
  };

  const chip = (active: boolean) =>
    `inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
      active
        ? dark
          ? "bg-white text-navy-950"
          : "bg-navy-950 text-white"
        : dark
          ? "text-white/85 ring-1 ring-white/20 hover:bg-white/10"
          : "text-navy-800 ring-1 ring-navy-900/15 hover:bg-white"
    }`;

  return (
    <>
      <div className={`${wrap} flex flex-col justify-between gap-5 lg:flex-row lg:items-end`}>
        <div data-reveal>{children}</div>
        <div data-reveal style={{ ["--d" as string]: 1 }} className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Filter homes by area" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const count = f === "All" ? PROPERTIES.length : PROPERTIES.filter((p) => p.region === f).length;
              return (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => choose(f)} className={chip(filter === f)}>
                  {f === "All" ? "All homes" : f}
                  <span className={`tabular-nums ${filter === f ? "opacity-70" : "opacity-55"}`}>{count}</span>
                </button>
              );
            })}
          </div>
          {layout === "strip" && (
            <div className="hidden gap-2 sm:flex">
              <ArrowButton dark={dark} label="Previous homes" disabled={edges.start} onClick={() => go(-1)}>
                <ArrowLeft className="h-5 w-5" aria-hidden />
              </ArrowButton>
              <ArrowButton dark={dark} label="Next homes" disabled={edges.end} onClick={() => go(1)}>
                <ArrowRight className="h-5 w-5" aria-hidden />
              </ArrowButton>
            </div>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {homes.length} {homes.length === 1 ? "home" : "homes"}
      </p>

      {layout === "strip" ? (
        <ul
          ref={listRef}
          key={filter}
          className={`mt-[clamp(1.5rem,4vh,2.75rem)] flex animate-fade-in snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] ${STRIP_PAD}`}
        >
          {homes.map((p) => (
            <li key={p.slug} className="w-[78vw] max-w-[330px] shrink-0 snap-start sm:w-[clamp(270px,min(24vw,42vh),350px)] sm:max-w-none">
              <PropertyCard property={p} dark={dark} sizes="(min-width: 640px) 360px, 78vw" />
            </li>
          ))}
        </ul>
      ) : (
        <div className={wrap}>
          <ul ref={listRef} key={filter} className="mt-[clamp(1.5rem,4vh,2.75rem)] grid animate-fade-in gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {homes.map((p) => (
              <li key={p.slug}>
                <PropertyCard property={p} dark={dark} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function ArrowButton({ label, disabled, onClick, dark, children }: { label: string; disabled: boolean; onClick: () => void; dark: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 w-10 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:pointer-events-none disabled:opacity-35 ${
        dark ? "text-white ring-1 ring-white/25 hover:bg-white hover:text-navy-950" : "text-navy-900 ring-1 ring-navy-900/15 hover:bg-navy-950 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
