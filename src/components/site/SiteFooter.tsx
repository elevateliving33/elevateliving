import Image from "next/image";
import Link from "next/link";
import { CookieSettingsLink } from "@/components/analytics/CookieSettingsLink";
import { CONTACT, FOOTER_NAV } from "@/lib/site-content";
import { WRAP } from "./ui";

const SOCIALS = [
  { label: "Instagram", href: CONTACT.instagram },
  { label: "TikTok", href: CONTACT.tiktok },
  { label: "YouTube", href: CONTACT.youtube },
];

export function SiteFooter() {
  const { street, city, postcode } = CONTACT.address;
  return (
    <footer className="bg-navy-950 text-white/75">
      <div className={`${WRAP} grid gap-10 py-14 lg:grid-cols-[1.3fr_2fr] lg:gap-16`}>
        <div>
          <Image src="/brand/elevate-logo-white.png" alt="Elevate Living Estates" width={1777} height={781} className="h-10 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Fully serviced homes in London and Northampton for business and leisure stays, and full-service short-let
            management for landlords.
          </p>
          <ul className="mt-6 space-y-2 text-sm">
            <li>
              <a href={CONTACT.phoneHref} className="tabular-nums hover:text-white">
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={CONTACT.emailHref} className="break-all hover:text-white">
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp us
              </a>
            </li>
            <li className="text-white/60">
              {street}, {city} {postcode}
            </li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-full px-3.5 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="grid gap-8 sm:grid-cols-3">
          {FOOTER_NAV.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold text-white">{col.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
                {col.title === "Company" && <CookieSettingsLink />}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className={`${WRAP} flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between`}>
          <p>
            © Elevate Living Estates Ltd. Registered in England and Wales, company no. {CONTACT.companyNumber}.
          </p>
          <Link href="/admin" prefetch={false} className="hover:text-white/90">
            Team login
          </Link>
        </div>
      </div>
    </footer>
  );
}
