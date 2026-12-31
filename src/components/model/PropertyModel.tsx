"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Expand, Hand, RotateCcw, RotateCw, X } from "lucide-react";
import type { ModelState } from "./state";
import type { PropertyEngine } from "./engine";

interface Props {
  state: ModelState;
  caption: string;
  /** Overlay content (e.g. a "Received" badge after submitting). */
  badge?: ReactNode;
  /**
   * Hero showcase: no panel or controls, just the property turning slowly on
   * the page. Turning it off fades the panel in and eases the camera to the
   * form's framing, so the same model carries on into the form.
   */
  showcase?: boolean;
  className?: string;
}

type Status = "loading" | "ready" | "fallback";

const EDGE_GRADIENT =
  "linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(to bottom, transparent, #000 7%, #000 93%, transparent)";
const EDGE_FADE: CSSProperties = {
  maskImage: EDGE_GRADIENT,
  WebkitMaskImage: EDGE_GRADIENT,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskPosition: "center",
  WebkitMaskPosition: "center",
  transition: "mask-size 700ms ease-out, -webkit-mask-size 700ms ease-out",
};

declare global {
  interface Window {
    __elevateModel?: PropertyEngine;
  }
}

/**
 * "Your property in 3D": the live model beside the form. three.js loads
 * after the page is interactive, so the form never waits for it.
 */
export function PropertyModel({ state, caption, badge, showcase = false, className = "" }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inlineRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PropertyEngine | null>(null);
  const stateRef = useRef(state);
  const showcaseRef = useRef(showcase);
  const [status, setStatus] = useState<Status>("loading");
  const [expanded, setExpanded] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    stateRef.current = state;
    engineRef.current?.setState(state);
  }, [state]);

  useEffect(() => {
    showcaseRef.current = showcase;
    engineRef.current?.setShowcase(showcase);
  }, [showcase]);

  // Tell the engine how much of the canvas the caption bar covers, so the
  // model sits in the clear space above it.
  const measureInsets = () => {
    const stage = stageRef.current;
    const h = stage?.clientHeight;
    if (!h) return;
    engineRef.current?.setInsets(0, (bottomRef.current?.offsetHeight ?? 0) / h);
  };
  const measureRef = useRef(measureInsets);
  useEffect(() => {
    measureRef.current = measureInsets;
  });
  useEffect(() => {
    const ro = new ResizeObserver(() => measureRef.current());
    for (const el of [stageRef.current, bottomRef.current]) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const container = inlineRef.current;
    if (!container) return;
    import("./engine")
      .then((mod) => {
        if (cancelled) return;
        if (!mod.webglAvailable()) {
          setStatus("fallback");
          return;
        }
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const engine = new mod.PropertyEngine(
          container,
          stateRef.current,
          { reducedMotion, showcase: showcaseRef.current },
          () => setShowHint(false)
        );
        engineRef.current = engine;
        measureInsets();
        if (process.env.NODE_ENV !== "production") window.__elevateModel = engine;
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("fallback");
      });
    return () => {
      cancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Enlarged view: move the same canvas into a full-screen overlay.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const target = expanded ? overlayRef.current : inlineRef.current;
    if (target) engine.attach(target);
    engine.setExpanded(expanded);
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  const rotate = (
    <>
      <IconButton label="Rotate left" onClick={() => engineRef.current?.rotateBy(-0.5)}>
        <RotateCcw className="h-4 w-4" aria-hidden />
      </IconButton>
      <IconButton label="Rotate right" onClick={() => engineRef.current?.rotateBy(0.5)}>
        <RotateCw className="h-4 w-4" aria-hidden />
      </IconButton>
    </>
  );

  // The panel (background, vignette, scrim) fades in once the form opens.
  const panel = `pointer-events-none absolute transition-opacity duration-700 ease-out ${showcase ? "opacity-0" : "opacity-100"}`;
  // On the open page (showcase) the canvas edges fade out, so the ground
  // shadow never ends in a hard line. Opening the form grows the mask past
  // the edges, where it has no effect.
  const fadeSize = showcase ? "100% 100%" : "124% 124%";
  // Bottom-anchored pieces (scrim, caption bar) stay hidden while the panel
  // glides and resizes into place (about 0.9 s), then fade in; moving with
  // the resize would count as layout shift.
  const afterMove = showcase ? "invisible opacity-0 duration-0" : "visible opacity-100 delay-[950ms] duration-500";

  return (
    <div ref={stageRef} className={`model-stage relative isolate flex flex-col overflow-hidden text-white ${className}`}>
      <div className={`${panel} inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_35%,#1d4a63_0%,#0d3047_45%,#071d2d_100%)]`} />

      {/* Canvas lives here (or in the overlay when enlarged). */}
      <div
        ref={inlineRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ ...EDGE_FADE, maskSize: fadeSize, WebkitMaskSize: fadeSize }}
      />
      {/* Vignette: the plot around the home fades into the background, keeping the eye on the home. */}
      <div className={`${panel} inset-0 z-[1] bg-[radial-gradient(ellipse_72%_68%_at_50%_44%,transparent_52%,rgba(7,29,45,0.92)_100%)]`} />
      {/* Scrim keeps the caption readable over a close-up interior. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-28 bg-gradient-to-t from-[#071d2d]/85 to-transparent transition-[opacity,visibility] ${afterMove}`}
      />

      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={`h-40 w-56 animate-pulse rounded-[2rem] [transform:perspective(600px)_rotateX(55deg)_rotateZ(-35deg)] ${
              showcase ? "bg-navy-900/[0.06]" : "bg-white/[0.06]"
            }`}
          />
        </div>
      )}
      {status === "fallback" && (
        <div
          className={`absolute inset-0 flex items-center justify-center p-8 text-center text-sm ${showcase ? "text-muted" : "text-white/75"}`}
        >
          <p>Your answers build a picture of your property here. (3D isn&apos;t available on this device.)</p>
        </div>
      )}

      {badge && <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 flex justify-center">{badge}</div>}

      {/* Controls appear once the model has settled into the panel. */}
      <div
        ref={bottomRef}
        inert={showcase}
        className={`pointer-events-none relative z-10 mt-auto flex min-h-[4.25rem] items-center justify-between gap-3 px-4 pb-3.5 pt-3 transition-[opacity,visibility] sm:min-h-[4.75rem] sm:px-6 sm:pb-5 ${afterMove}`}
      >
        <div className="relative min-w-0 flex-1">
          {/* Fades out (never unmounts) so nothing below it moves. */}
          <p
            aria-hidden={!(status === "ready" && showHint)}
            className={`absolute bottom-full mb-2 inline-flex items-center gap-1.5 whitespace-nowrap max-lg:hidden rounded-full bg-black/30 px-2.5 py-1 text-xs text-white/85 backdrop-blur transition-opacity duration-500 ${
              status === "ready" && showHint ? "opacity-100" : "opacity-0"
            }`}
          >
            <Hand className="h-3.5 w-3.5" aria-hidden />
            Drag to look around
          </p>
          <p className="truncate text-sm text-white/85" aria-live="polite" title={caption}>
            {caption}
          </p>
        </div>
        {status === "ready" && (
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            {rotate}
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-medium text-navy-900 shadow-lg shadow-black/20 transition hover:bg-white/90"
            >
              <Expand className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Enlarge</span>
              <span className="sr-only sm:hidden">Enlarge model</span>
            </button>
          </div>
        )}
      </div>

      {expanded &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 lg:p-10">
            {/* Backdrop: click to close. */}
            <div aria-hidden className="absolute inset-0 animate-fade-in bg-navy-950/70 backdrop-blur-md" onClick={() => setExpanded(false)} />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Your property in 3D"
              className="relative flex h-[min(84svh,52rem)] w-full max-w-[76rem] animate-modal-in flex-col overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_30%,#1d4a63_0%,#0d3047_45%,#071d2d_100%)] text-white shadow-[0_40px_120px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
            >
              <div ref={overlayRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#071d2d]/80 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#071d2d]/80 to-transparent" />
              <div className="relative z-10 flex items-start justify-between gap-4 p-5 sm:p-7">
                <div>
                  <p className="font-display text-xl font-medium">Your property in 3D</p>
                  <p className="mt-1 text-sm text-white/75">Drag to rotate · scroll to zoom</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  autoFocus
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-navy-900 shadow-lg transition hover:bg-white/90"
                >
                  <X className="h-4 w-4" aria-hidden />
                  Close
                </button>
              </div>
              <div className="pointer-events-none relative z-10 mt-auto flex items-center justify-between gap-3 p-5 sm:p-7">
                <p className="min-w-0 truncate text-sm text-white/85">{caption}</p>
                <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">{rotate}</div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
    >
      {children}
    </button>
  );
}
