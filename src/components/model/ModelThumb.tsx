"use client";

import { useEffect, useState } from "react";
import type { ThumbSpec } from "./engine";

const ready = new Map<string, string>();

/**
 * A small still render of the 3D model (e.g. each condition or parking
 * option). Rendered once in the browser, then cached for the visit.
 */
export function ModelThumb({
  spec,
  className = "",
  size = "aspect-[3/2]",
}: {
  spec: ThumbSpec;
  className?: string;
  /** Sizing classes (an aspect ratio, or a fixed height). Fixed up front so nothing shifts when the render arrives. */
  size?: string;
}) {
  const key = JSON.stringify(spec);
  const [loaded, setLoaded] = useState<{ key: string; src: string } | null>(null);
  const src = ready.get(key) ?? (loaded?.key === key ? loaded.src : null);

  useEffect(() => {
    if (ready.has(key)) return;
    let alive = true;
    import("./engine")
      .then((mod) => (mod.webglAvailable() ? mod.renderThumbnail(JSON.parse(key) as ThumbSpec) : null))
      .then((url) => {
        if (!url) return;
        ready.set(key, url);
        if (alive) setLoaded({ key, src: url });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [key]);

  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-[#eef2f6] to-[#e3e9ef] ${size} ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL rendered in the browser
        <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
      ) : (
        <span className="absolute inset-0 animate-pulse bg-white/40" />
      )}
    </span>
  );
}
