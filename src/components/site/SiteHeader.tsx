"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowRight, ChevronDown, Mail, Menu, MessageCircle, Phone, X } from "lucide-react";
import { CONTACT, ESTIMATE_PATH, LANDLORD_LINKS, MAIN_NAV } from "@/lib/site-content";
import { SiteEmailLink } from "./SiteEmailLink";
import { WRAP } from "./ui";

const NAV_LINK =
  "inline-flex h-10 items-center gap-1 rounded-full px-3.5 transition hover:bg-navy-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

/**
 * Main site header: the homes, a "Landlords" menu (hover or click) for the
 * management services, and a full-height menu on small screens.
 */
export function SiteHeader() {
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const id = useId();

  // The landlord menu closes on a click elsewhere or Escape.
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      menuButton.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // The small-screen menu holds the page still, closes on Escape, and goes
  // away if the window grows to desktop size.
  useEffect(() => {
    if (!mobile) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    mobilePanel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobile(false);
      mobileButton.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => desktop.matches && setMobile(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      html.style.overflow = before;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [mobile]);

  const hover = (open: boolean) => (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    if (open) setMenu(true);
    else hoverTimer.current = window.setTimeout(() => setMenu(false), 160);
  };

  const close = () => {
    setMenu(false);
    setMobile(false);
  };

  return (
    <header className="sticky top-0 z-40 h-[var(--header-h)] bg-white/90 shadow-[0_1px_0_rgb(10_46_69/0.08)] backdrop-blur-md">
      <a
        href="#main"
        className="sr-only rounded-full bg-navy-950 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50"
      >
        Skip to content
      </a>
      <div className={`${WRAP} flex h-full items-center justify-between gap-4`}>
        <Link href="/" aria-label="Elevate Living Estates, home" className="shrink-0" onClick={close}>
          <Image src="/brand/elevate-logo.png" alt="Elevate Living Estates" width={1777} height={781} className="h-9 w-auto sm:h-10" preload />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 text-[15px] text-navy-800">
            <li>
              <Link href="/properties" className={NAV_LINK}>
                Our homes
              </Link>
            </li>
            <li ref={menuRef} className="relative" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
              <button
                ref={menuButton}
                type="button"
                aria-expanded={menu}
                aria-controls={`${id}-landlords`}
                onClick={() => setMenu((v) => !v)}
                className={`${NAV_LINK} ${menu ? "bg-navy-50 text-brand-600" : ""}`}
              >
                For landlords
                <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${menu ? "rotate-180" : ""}`} aria-hidden />
              </button>
              {/* Kept in the page so it can fade; hidden (and unfocusable) while closed. */}
              <div
                id={`${id}-landlords`}
                className={`absolute left-1/2 top-full w-[40rem] -translate-x-1/2 pt-3 ${
                  menu
                    ? "visible translate-y-0 opacity-100 transition-[opacity,translate] duration-300"
                    : "invisible -translate-y-1 opacity-0 transition-[opacity,translate,visibility] duration-200"
                }`}
              >
                <div className="grid grid-cols-[1.25fr_1fr] gap-2 rounded-3xl bg-white p-2 shadow-[0_30px_80px_-30px_rgba(4,25,42,0.45)] ring-1 ring-navy-900/10">
                  <ul className="p-1">
                    {LANDLORD_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={close}
                          className="block rounded-2xl px-3.5 py-2.5 transition hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                        >
                          <span className="block text-[15px] font-semibold text-navy-950">{l.label}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-muted">{l.description}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="grain relative flex flex-col justify-between overflow-hidden rounded-[20px] bg-navy-950 p-5 text-white">
                    <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-brand-500/35 blur-3xl" />
                    <div>
                      <p className="eyebrow text-brand-300">Free, no obligation</p>
                      <p className="mt-2 font-display text-xl font-medium leading-tight">What could your property earn?</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/75">Two minutes now, a short-let income estimate within 24 hours.</p>
                    </div>
                    <Link
                      href={ESTIMATE_PATH}
                      onClick={close}
                      className="group mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-500 px-4 text-sm font-semibold text-white transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                    >
                      Get my estimate
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
            {MAIN_NAV.slice(1).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={NAV_LINK}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={CONTACT.phoneHref}
            className="inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50"
          >
            <Phone className="h-4 w-4" aria-hidden />
            <span className="hidden tabular-nums xl:inline">{CONTACT.phone}</span>
            <span className="xl:hidden">Call</span>
          </a>
          <Link
            href="/properties"
            className="hidden h-10 items-center rounded-full bg-brand-500 px-4 text-sm font-semibold text-white transition hover:bg-brand-600 sm:inline-flex"
          >
            Book a stay
          </Link>
          <button
            ref={mobileButton}
            type="button"
            aria-expanded={mobile}
            aria-controls={`${id}-mobile`}
            aria-label={mobile ? "Close menu" : "Open menu"}
            onClick={() => setMobile((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50 lg:hidden"
          >
            {mobile ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {mobile && (
        <div
          ref={mobilePanel}
          id={`${id}-mobile`}
          className="absolute inset-x-0 top-full h-[calc(100svh-var(--header-h))] animate-fade-in overflow-y-auto overscroll-contain bg-ivory lg:hidden"
        >
          <nav aria-label="Menu" className={`${WRAP} py-6`}>
            <ul className="divide-y divide-navy-900/10 border-b border-navy-900/10">
              {MAIN_NAV.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={close} className="flex items-center justify-between py-4 font-display text-2xl font-medium text-navy-950">
                    {l.label}
                    <ArrowRight className="h-5 w-5 text-brand-500" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-8 text-brand-600">For landlords</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {LANDLORD_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={close} className="block h-full rounded-2xl bg-white p-4 ring-1 ring-navy-900/10">
                    <span className="block font-semibold text-navy-950">{l.label}</span>
                    <span className="mt-0.5 block text-sm text-muted">{l.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link href="/properties" onClick={close} className="flex h-12 flex-1 items-center justify-center rounded-full bg-brand-500 font-semibold text-white">
                Book a stay
              </Link>
              <Link href={ESTIMATE_PATH} onClick={close} className="flex h-12 flex-1 items-center justify-center rounded-full bg-navy-950 font-semibold text-white">
                Free income estimate
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2 text-sm">
              <li>
                <a href={CONTACT.phoneHref} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-navy-900 ring-1 ring-navy-900/15">
                  <Phone className="h-4 w-4" aria-hidden />
                  {CONTACT.phone}
                </a>
              </li>
              <li>
                <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-navy-900 ring-1 ring-navy-900/15">
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  WhatsApp
                </a>
              </li>
              <li>
                <SiteEmailLink className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-navy-900 ring-1 ring-navy-900/15">
                  <Mail className="h-4 w-4" aria-hidden />
                  Email
                </SiteEmailLink>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
