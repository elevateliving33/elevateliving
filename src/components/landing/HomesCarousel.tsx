"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { PROPERTIES } from "@/lib/properties";

const PAD =
  "px-5 sm:px-8 lg:px-10 xl:px-14 min-[90rem]:px-[calc((100vw_-_90rem)/2_+_3.5rem)] scroll-px-5 sm:scroll-px-8 lg:scroll-px-10 xl:scroll-px-14 min-[90rem]:scroll-px-[calc((100vw_-_90rem)/2_+_3.5rem)]";

/** Elevate's homes as a swipeable strip with arrow controls. `children` is the section heading. */
export function HomesCarousel({ children, wrap }: { children?: ReactNode; wrap: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const total = PROPERTIES.length;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const max = list.scrollWidth - list.clientWidth;
      const items = Array.from(list.children) as HTMLElement[];
      const first = items[0]?.offsetLeft ?? 0;
      let i = 0;
      items.forEach((item, n) => {
        if (item.offsetLeft - first <= list.scrollLeft + 8) i = n;
      });
      // At the far end, the last card counts as the current one.
      setIndex(list.scrollLeft >= max - 8 ? total - 1 : i);
      setEdges({ start: list.scrollLeft <= 8, end: list.scrollLeft >= max - 8 });
    };
    list.addEventListener("scroll", update, { passive: true });
    // Also runs once straight away, when observation starts.
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => {
      list.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [total]);

  const go = (dir: 1 | -1) => {
    const list = listRef.current;
    const card = list?.children[0] as HTMLElement | undefined;
    if (!list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 16;
    list.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: "smooth" });
  };

  return (
    <>
      <div className={`${wrap} flex flex-col justify-between gap-5 sm:flex-row sm:items-end`}>
        <div data-reveal>{children}</div>
        <div data-reveal style={{ ["--d" as string]: 1 }} className="flex items-center gap-5">
          <div className="min-w-[7.5rem]">
            <p className="font-display text-sm tabular-nums text-white/70" aria-live="polite">
              <span className="text-lg font-medium text-white">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
            </p>
            <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full origin-left bg-brand-400 transition-transform duration-500"
                style={{ transform: `scaleX(${(index + 1) / total})` }}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <ArrowButton label="Previous home" disabled={edges.start} onClick={() => go(-1)}>
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </ArrowButton>
            <ArrowButton label="Next home" disabled={edges.end} onClick={() => go(1)}>
              <ArrowRight className="h-5 w-5" aria-hidden />
            </ArrowButton>
          </div>
        </div>
      </div>

      {/* overflow-y-hidden: cards waiting to reveal sit lower, which would make the strip scroll vertically and trap the wheel. */}
      <ul
        ref={listRef}
        className={`mt-[clamp(1.5rem,4.5vh,3.25rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden pb-2 [scrollbar-width:none] ${PAD}`}
      >
        {PROPERTIES.map((p, i) => (
          <li
            key={p.name}
            data-reveal
            style={{ ["--d" as string]: Math.min(i, 4) + 1 }}
            className="group relative aspect-[4/5] w-[76vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-3xl ring-1 ring-white/10 sm:aspect-auto sm:h-[clamp(300px,50vh,520px)] sm:w-[clamp(260px,24vw,380px)] sm:max-w-none"
          >
            <Image
              src={p.image}
              alt={`${p.name}, ${p.area}`}
              fill
              placeholder="blur"
              sizes="(min-width: 640px) 380px, 76vw"
              className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-navy-950/20" />
            <span className="absolute left-4 top-4 rounded-full bg-navy-950/55 px-2.5 py-1 font-display text-xs tabular-nums text-white ring-1 ring-white/20 backdrop-blur">
              {String(i + 1).padStart(2, "0")}
            </span>
            {/* On hover the caption slides up to reveal one more line (transform only, so nothing reflows). */}
            <div className="absolute inset-x-5 bottom-5 translate-y-7 transition-transform duration-500 ease-out group-hover:translate-y-0">
              <p className="font-display text-xl font-medium sm:text-2xl">{p.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
                <MapPin className="h-3.5 w-3.5 text-brand-300" aria-hidden />
                {p.area}
              </p>
              <p className="h-7 pt-2 text-sm text-white/75 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                Managed by Elevate
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ArrowButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-12 w-12 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white hover:text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}
