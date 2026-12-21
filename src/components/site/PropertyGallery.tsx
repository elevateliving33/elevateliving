"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Images, X } from "lucide-react";
import type { Photo } from "@/lib/properties";

/** Where each of the first five photos sits in the desktop mosaic, by photo count. */
const SPANS: Record<number, string[]> = {
  1: ["col-span-4 row-span-2"],
  2: ["col-span-2 row-span-2", "col-span-2 row-span-2"],
  3: ["col-span-2 row-span-2", "col-span-2", "col-span-2"],
  4: ["col-span-2 row-span-2", "col-span-2", "", ""],
  5: ["col-span-2 row-span-2", "", "", "", ""],
};

/** Photo mosaic (a swipeable row on phones) that opens a full-screen viewer. */
export function PropertyGallery({ name, photos }: { name: string; photos: Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const shown = photos.slice(0, 5);
  const spans = SPANS[shown.length];

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const step = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + photos.length) % photos.length), [photos.length]);

  // The page behind stays still while the viewer is open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const html = document.documentElement;
    const lock = () => (html.style.overflow = "hidden");
    const unlock = () => (html.style.overflow = "");
    const observer = new MutationObserver(() => (dialog.open ? lock() : unlock()));
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      unlock();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const photo = photos[index];

  return (
    <>
      {/* Desktop mosaic */}
      <div className="relative hidden h-[clamp(20rem,56vh,34rem)] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[28px] md:grid">
        {shown.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => open(i)}
            aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
            className={`group relative overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-400 ${spans[i]}`}
          >
            <Image
              src={p.src}
              alt=""
              fill
              placeholder="blur"
              preload={i === 0}
              sizes={i === 0 ? "(min-width: 1440px) 680px, 50vw" : "(min-width: 1440px) 340px, 25vw"}
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            />
            <span className="absolute inset-0 bg-navy-950/0 transition group-hover:bg-navy-950/10" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => open(0)}
          className="absolute bottom-4 right-4 inline-flex h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-semibold text-navy-950 shadow-lg ring-1 ring-navy-900/10 backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <Images className="h-4 w-4" aria-hidden />
          Show all {photos.length} photos
        </button>
      </div>

      {/* Phones: swipe through */}
      <ul className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:hidden">
        {photos.map((p, i) => (
          <li key={i} className="w-[86%] shrink-0 snap-center">
            <button type="button" onClick={() => open(i)} className="relative block aspect-[3/2] w-full overflow-hidden rounded-3xl">
              <Image src={p.src} alt={p.alt} fill placeholder="blur" preload={i === 0} sizes="86vw" className="object-cover" />
              <span className="absolute bottom-3 right-3 rounded-full bg-navy-950/65 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur">
                {i + 1} / {photos.length}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${name} photos`}
        onKeyDown={onKeyDown}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-white backdrop:bg-navy-950/95 open:flex open:animate-fade-in open:flex-col"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm">
            <span className="font-semibold">{name}</span>
            <span className="ml-3 tabular-nums text-white/65">
              {index + 1} / {photos.length}
            </span>
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-white/25 transition hover:bg-white hover:text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <X className="h-5 w-5" aria-hidden />
            <span className="sr-only">Close photos</span>
          </button>
        </div>
        <div className="relative flex-1">
          {photo && (
            <Image key={index} src={photo.src} alt={photo.alt} fill placeholder="blur" sizes="100vw" className="animate-fade-in object-contain px-2 sm:px-20" />
          )}
          {photos.length > 1 && (
            <>
              <ViewerArrow side="left" label="Previous photo" onClick={() => step(-1)}>
                <ArrowLeft className="h-5 w-5" aria-hidden />
              </ViewerArrow>
              <ViewerArrow side="right" label="Next photo" onClick={() => step(1)}>
                <ArrowRight className="h-5 w-5" aria-hidden />
              </ViewerArrow>
            </>
          )}
        </div>
        <p className="px-4 py-4 text-center text-sm text-white/75 sm:px-6">{photo?.alt}</p>
      </dialog>
    </>
  );
}

function ViewerArrow({ side, label, onClick, children }: { side: "left" | "right"; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-navy-950/50 ring-1 ring-white/25 backdrop-blur transition hover:bg-white hover:text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
        side === "left" ? "left-3 sm:left-6" : "right-3 sm:right-6"
      }`}
    >
      {children}
    </button>
  );
}
