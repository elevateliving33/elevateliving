import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/site-content";
import { Eyebrow, Glow, WRAP } from "./ui";

/** Full-screen (on desktop) opening section for an inner page. */
export function PageHero({
  id,
  eyebrow,
  title,
  lead,
  actions,
  image,
  imageAlt,
  badge,
  aside,
  footer,
}: {
  /** id of the h1, for aria-labelledby. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  actions?: ReactNode;
  image?: StaticImageData;
  imageAlt?: string;
  /** Small card floating on the photo. */
  badge?: ReactNode;
  /** Right-hand column when there's no photo. */
  aside?: ReactNode;
  /** Under the actions, e.g. trust points. */
  footer?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grain relative overflow-clip bg-navy-950 py-14 text-white sm:py-16 lg:flex lg:min-h-[calc(100svh-var(--offer-h)-var(--header-h))] lg:items-center lg:py-[clamp(2.5rem,6vh,4.5rem)]"
    >
      <Glow className="-right-40 -top-40 bg-brand-500/25" />
      <Glow className="-bottom-48 -left-40 bg-navy-600/45" />
      <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-[clamp(2.5rem,5vw,5rem)]`}>
        <div>
          <div data-reveal>
            <Eyebrow dark>{eyebrow}</Eyebrow>
            <h1 id={id} className="mt-4 text-hero">
              {title}
            </h1>
          </div>
          <div data-reveal style={{ ["--d" as string]: 1 }} className="mt-5 max-w-xl text-lead text-white/80">
            {lead}
          </div>
          {actions && (
            <div data-reveal style={{ ["--d" as string]: 2 }} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {actions}
            </div>
          )}
          {footer && (
            <div data-reveal style={{ ["--d" as string]: 3 }}>
              {footer}
            </div>
          )}
        </div>
        {image ? (
          <div data-reveal style={{ ["--d" as string]: 2 }} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] ring-1 ring-white/10 lg:aspect-auto lg:h-[clamp(20rem,58vh,34rem)]">
              <Image src={image} alt={imageAlt ?? ""} fill placeholder="blur" preload sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />
            </div>
            {badge && <div className="absolute -bottom-5 left-5 right-5 sm:left-auto sm:right-6 sm:max-w-xs">{badge}</div>}
          </div>
        ) : (
          aside && (
            <div data-reveal style={{ ["--d" as string]: 2 }}>
              {aside}
            </div>
          )
        )}
      </div>
    </section>
  );
}

/** The navy closing panel before the footer, with a photo on the right. */
export function CtaPanel({
  id,
  eyebrow,
  title,
  lead,
  actions,
  image,
  note,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead: string;
  actions: ReactNode;
  image: StaticImageData;
  /** Small card on the photo. */
  note?: { label: string; value: string };
}) {
  return (
    <section aria-labelledby={id} className="bg-ivory py-12 lg:py-[clamp(2.5rem,7vh,5rem)]">
      <div className={WRAP}>
        <div
          data-reveal
          className="grain relative overflow-hidden rounded-[32px] bg-navy-950 text-white shadow-[0_40px_90px_-40px_rgba(4,25,42,0.7)] lg:grid lg:grid-cols-[1.15fr_1fr]"
        >
          <Glow className="-left-32 -top-40 bg-brand-500/30" />
          <div className="relative px-6 py-[clamp(2.75rem,8vh,5rem)] sm:px-12 lg:pl-16 lg:pr-6">
            <Eyebrow dark>{eyebrow}</Eyebrow>
            <h2 id={id} className="mt-4 max-w-xl text-title">
              {title}
            </h2>
            <p className="mt-4 max-w-md text-lead text-white/80">{lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
          </div>
          <div className="relative -z-10 hidden min-h-full lg:block">
            <Image src={image} alt="" fill placeholder="blur" sizes="40vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/35 to-transparent" />
            {note && (
              <div className="absolute bottom-6 right-6 rounded-2xl bg-white/90 px-4 py-3 text-navy-950 shadow-xl backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{note.label}</p>
                <p className="mt-0.5 font-display text-2xl font-medium">{note.value}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Still have a question?" card with the ways to reach the team. */
export function ContactCard({
  title = "Still have a question?",
  body = "Talk to a real person on the Elevate team.",
  email = CONTACT.email,
}: {
  title?: string;
  body?: string;
  email?: string;
}) {
  return (
    <div className="grain relative overflow-hidden rounded-3xl bg-navy-950 p-6 text-white sm:p-7">
      <Glow size="h-56 w-56" className="-right-24 -top-24 bg-brand-500/30" />
      <p className="font-display text-subheading">{title}</p>
      <p className="mt-1.5 text-[15px] text-white/75">{body}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href={CONTACT.phoneHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-navy-950 transition hover:bg-brand-50">
          <Phone className="h-4 w-4" aria-hidden />
          <span className="tabular-nums">{CONTACT.phone}</span>
        </a>
        <a
          href={CONTACT.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-white/10"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp
        </a>
        <a href={`mailto:${email}`} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-white/10">
          <Mail className="h-4 w-4" aria-hidden />
          Email
        </a>
      </div>
    </div>
  );
}

/** Short heading band for reading pages (legal, policies). */
export function PageBand({ id, eyebrow, title, lead, children }: { id: string; eyebrow: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grain relative overflow-clip bg-navy-950 py-14 text-white lg:py-20">
      <Glow className="-right-40 -top-48 bg-brand-500/20" />
      <div className={WRAP}>
        <Eyebrow dark>{eyebrow}</Eyebrow>
        <h1 id={id} className="mt-4 max-w-3xl text-hero">
          {title}
        </h1>
        {lead && <div className="mt-4 max-w-2xl text-lead text-white/80">{lead}</div>}
        {children}
      </div>
    </section>
  );
}

/** Turns [text](/path), email addresses and www. addresses in plain text into links. */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|([\w.+-]+@[\w-]+\.[\w.]+\w)|(www\.[\w-]+\.[\w.]+\w)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    const cls = "text-navy-900 underline decoration-brand-300 underline-offset-2 hover:text-brand-700";
    if (m[1]) {
      parts.push(
        <Link key={at} href={m[2]} className={cls}>
          {m[1]}
        </Link>,
      );
    } else if (m[3]) {
      parts.push(
        <a key={at} href={`mailto:${m[3]}`} className={cls}>
          {m[3]}
        </a>,
      );
    } else if (m[4]) {
      const internal = m[4].includes("elevatelivingestates.com");
      parts.push(
        internal ? (
          <Link key={at} href="/" className={cls}>
            {m[4]}
          </Link>
        ) : (
          <a key={at} href={`https://${m[4]}`} target="_blank" rel="noopener noreferrer" className={cls}>
            {m[4]}
          </a>
        ),
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
