import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** Page width: wide enough to use a large screen, with comfortable gutters. */
export const WRAP = "mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-10 xl:px-14";
/** Space between a section heading and its content: shrinks on short screens. */
export const GAP = "mt-[clamp(1.25rem,4.5vh,3.25rem)]";

/** Stagger for scroll reveals: each step waits a little longer. */
export const d = (n: number) => ({ "--d": n }) as CSSProperties;

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2";

export const BTN = {
  primary: `group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-7 text-[15px] font-semibold text-white shadow-xl shadow-brand-500/30 transition hover:bg-brand-600 ${FOCUS}`,
  navy: `group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy-950 px-7 text-[15px] font-semibold text-white transition hover:bg-navy-800 ${FOCUS}`,
  ghostDark: `group inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium text-white ring-1 ring-white/30 transition hover:bg-white/10 ${FOCUS} focus-visible:ring-offset-navy-950`,
  ghostLight: `group inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium text-navy-900 ring-1 ring-navy-900/15 transition hover:bg-white hover:ring-navy-900/30 ${FOCUS}`,
};

export function Eyebrow({ n, dark = false, children }: { n?: string; dark?: boolean; children: ReactNode }) {
  return (
    <p className={`eyebrow flex items-center gap-3 ${dark ? "text-brand-300" : "text-brand-600"}`}>
      {n && (
        <>
          <span className="tabular-nums">{n}</span>
          <span aria-hidden className="h-px w-8 bg-current opacity-60" />
        </>
      )}
      {children}
    </p>
  );
}

/** Soft colour glow behind a dark section's content. */
export function Glow({ className, size = "h-[28rem] w-[28rem]" }: { className: string; size?: string }) {
  return <div aria-hidden className={`pointer-events-none absolute -z-10 rounded-full blur-3xl ${size} ${className}`} />;
}

/** Thin strip across the very top of a page. */
export function OfferStrip({ text, detail, href }: { text: string; detail?: string; href?: string }) {
  const body = (
    <>
      <span className="font-medium">{text}</span>
      {detail && <span className="hidden text-white/65 md:inline"> · {detail}</span>}
    </>
  );
  return (
    <div className="flex h-[var(--offer-h)] items-center bg-navy-950 text-white">
      <p className="mx-auto max-w-[90rem] truncate px-4 text-center text-[13px] sm:px-8">
        {href ? (
          <Link href={href} className="underline-offset-4 hover:underline">
            {body}
          </Link>
        ) : (
          body
        )}
      </p>
    </div>
  );
}
