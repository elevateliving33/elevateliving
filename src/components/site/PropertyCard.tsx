import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, MapPin, Users } from "lucide-react";
import { BOOKING } from "@/lib/site-content";
import type { Property } from "@/lib/properties";

/** A home as a card: photo, key facts, and links to the home's page and to booking. */
export function PropertyCard({ property: p, dark = false, sizes }: { property: Property; dark?: boolean; sizes: string }) {
  const muted = dark ? "text-white/70" : "text-muted";
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[26px] transition duration-300 ${
        dark ? "bg-white/[0.05] ring-1 ring-inset ring-white/10 hover:bg-white/[0.08]" : "bg-white shadow-[0_18px_50px_-30px_rgba(10,46,69,0.35)] ring-1 ring-navy-900/[0.07] hover:shadow-[0_24px_60px_-28px_rgba(10,46,69,0.45)]"
      }`}
    >
      <Link href={`/properties/${p.slug}`} className="relative block aspect-[3/2] overflow-hidden focus-visible:outline-none" tabIndex={-1} aria-hidden>
        <Image
          src={p.image}
          alt=""
          fill
          placeholder="blur"
          sizes={sizes}
          className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.05]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy-950/60 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur">
          {p.kind}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className={`font-display text-xl font-medium ${dark ? "text-white" : "text-navy-950"}`}>
          <Link href={`/properties/${p.slug}`} className="rounded-sm hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400">
            {p.name}
          </Link>
        </h3>
        <p className={`mt-1 flex items-center gap-1.5 text-sm ${muted}`}>
          <MapPin className={`h-3.5 w-3.5 ${dark ? "text-brand-300" : "text-brand-500"}`} aria-hidden />
          {p.area}
        </p>
        <ul className={`mt-4 flex flex-wrap gap-x-3.5 gap-y-1.5 text-sm ${dark ? "text-white/85" : "text-navy-800"}`}>
          <li className="flex items-center gap-1.5">
            <Users className="h-4 w-4 opacity-70" aria-hidden />
            {p.guests} guests
          </li>
          <li className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 opacity-70" aria-hidden />
            {p.bedrooms} bed
          </li>
          <li className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 opacity-70" aria-hidden />
            {p.bathrooms} bath
          </li>
        </ul>
        <div className="mt-auto flex gap-2 pt-5">
          <Link
            href={`/properties/${p.slug}`}
            className={`inline-flex h-10 flex-1 items-center justify-center rounded-full text-sm font-semibold transition ${
              dark ? "text-white ring-1 ring-white/25 hover:bg-white/10" : "text-navy-900 ring-1 ring-navy-900/15 hover:bg-navy-50"
            }`}
          >
            View home
          </Link>
          <a
            href={BOOKING.guestyProperty(p.guestyId)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Book now
            <ArrowUpRight className="h-4 w-4" aria-hidden />
            <span className="sr-only">(opens booking site)</span>
          </a>
        </div>
      </div>
    </article>
  );
}
