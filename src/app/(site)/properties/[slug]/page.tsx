import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Ban,
  CalendarClock,
  ChevronRight,
  CircleCheck,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Rotate3d,
  Users,
} from "lucide-react";
import { PropertyGallery } from "@/components/site/PropertyGallery";
import { PropertyCard } from "@/components/site/PropertyCard";
import { BTN, Eyebrow, WRAP } from "@/components/site/ui";
import { PROPERTIES, PROPERTY_IDEAL_FOR, findProperty } from "@/lib/properties";
import { pageMetadata } from "@/lib/seo";
import { BOOKING, CONTACT } from "@/lib/site-content";

export function generateStaticParams() {
  return PROPERTIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const found = findProperty((await params).slug);
  // Old Wix addresses redirect to the clean one, so only that one needs metadata.
  if (!found?.canonical) return {};
  return pageMetadata(`/properties/${found.property.slug}`);
}

/** House rules, summarised from the booking terms. */
const RULES = [
  { icon: Ban, text: "No smoking, parties or events" },
  { icon: Ban, text: "No pets, except assistance dogs" },
  { icon: Clock, text: "Keep noise down, especially after 10pm" },
  { icon: Info, text: "Photo ID and a £200 card hold (not a charge) before arrival" },
];

export default async function PropertyPage({ params }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const found = findProperty(slug);
  if (!found) notFound();
  // Old Wix addresses (e.g. /properties/arbo) move to the home's clean address.
  if (!found.canonical) permanentRedirect(`/properties/${found.property.slug}`);
  const p = found.property;

  const photos = [{ src: p.image, alt: `${p.kind} at ${p.name}, ${p.area}` }, ...p.gallery];
  const bookHref = BOOKING.guestyProperty(p.guestyId);
  const others = [...PROPERTIES.filter((o) => o.slug !== p.slug)].sort((a, b) => Number(b.region === p.region) - Number(a.region === p.region)).slice(0, 3);

  return (
    <>
      <section aria-labelledby="page-title" className="bg-ivory pb-10 pt-6 lg:pb-14 lg:pt-8">
        <div className={WRAP}>
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-sm text-muted">
              <li>
                <Link href="/properties" className="hover:text-navy-950">
                  Our homes
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="text-navy-950">
                {p.name}
              </li>
            </ol>
          </nav>
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>{p.kind}</Eyebrow>
              <h1 id="page-title" className="mt-3 text-hero text-navy-950">
                {p.name}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-lead text-muted">
                <MapPin className="h-4 w-4 text-brand-500" aria-hidden />
                {p.area}
              </p>
            </div>
            <ul className="flex flex-wrap gap-2 text-sm font-medium text-navy-900">
              <Fact icon={<Users className="h-4 w-4" aria-hidden />}>{p.guests} guests</Fact>
              <Fact icon={<BedDouble className="h-4 w-4" aria-hidden />}>
                {p.bedrooms} bedrooms · {p.beds} beds
              </Fact>
              <Fact icon={<Bath className="h-4 w-4" aria-hidden />}>
                {p.bathrooms} {p.bathrooms === 1 ? "bathroom" : "bathrooms"}
              </Fact>
            </ul>
          </div>
          <div className="mt-6">
            <PropertyGallery name={p.name} photos={photos} />
          </div>
        </div>
      </section>

      <div className="bg-ivory pb-16 lg:pb-24">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14`}>
          <div className="min-w-0 space-y-12">
            <section aria-labelledby="about-title">
              <h2 id="about-title" className="text-heading text-navy-950">
                About this home
              </h2>
              <p className="mt-3 max-w-2xl text-lead text-muted">{p.summary}</p>
              <p className="mt-5 text-sm font-semibold text-navy-950">Ideal for</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {PROPERTY_IDEAL_FOR.map((t) => (
                  <li key={t} className="rounded-full bg-white px-3.5 py-1.5 text-sm text-navy-900 ring-1 ring-navy-900/10">
                    {t}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="highlights-title">
              <h2 id="highlights-title" className="text-heading text-navy-950">
                Highlights
              </h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] text-navy-900 ring-1 ring-navy-900/[0.06]">
                    <CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-500" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="sleeping-title">
              <h2 id="sleeping-title" className="text-heading text-navy-950">
                Where you&apos;ll sleep
              </h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {p.sleeping.map((s) => {
                  const [room, beds] = s.split(": ");
                  return (
                    <li key={s} className="rounded-2xl bg-white p-4 ring-1 ring-navy-900/[0.06]">
                      <BedDouble className="h-5 w-5 text-brand-500" aria-hidden />
                      <p className="mt-2 font-semibold text-navy-950">{room}</p>
                      <p className="text-sm text-muted">{beds}</p>
                    </li>
                  );
                })}
              </ul>
              {p.notes && (
                <ul className="mt-4 space-y-2">
                  {p.notes.map((n) => (
                    <li key={n} className="flex gap-2.5 text-sm text-muted">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" aria-hidden />
                      {n}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="amenities-title">
              <h2 id="amenities-title" className="text-heading text-navy-950">
                What this home offers
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.amenities.map((g) => (
                  <div key={g.title} className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/[0.06]">
                    <h3 className="font-sans text-[15px] font-semibold text-navy-950">{g.title}</h3>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-muted">
                      {g.items.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {p.nearby && (
              <section aria-labelledby="nearby-title">
                <h2 id="nearby-title" className="text-heading text-navy-950">
                  Nearby
                </h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {p.nearby.map((n) => {
                    const [place, time] = n.split(": ");
                    return (
                      <li key={n} className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-navy-900/[0.06]">
                        <span className="font-medium text-navy-950">{place}</span>
                        <span className="shrink-0 text-muted">{time}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section aria-labelledby="rules-title" className="rounded-[28px] bg-navy-950 p-6 text-white sm:p-8">
              <h2 id="rules-title" className="text-heading">
                Good to know
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {RULES.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3 text-[15px] text-white/85">
                    <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-300" aria-hidden />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-white/70">
                Full details are in our{" "}
                <Link href="/booking-terms-and-conditions" className="text-white underline decoration-brand-300 underline-offset-2">
                  booking terms
                </Link>{" "}
                and{" "}
                <Link href="/cancellation-policy" className="text-white underline decoration-brand-300 underline-offset-2">
                  cancellation policy
                </Link>
                .
              </p>
            </section>
          </div>

          {/* Booking card: stays in view on desktop. */}
          <aside aria-label={`Book ${p.name}`} className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <div className="rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-40px_rgba(10,46,69,0.45)] ring-1 ring-navy-900/[0.07]">
              <p className="font-display text-xl font-medium text-navy-950">Book {p.name}</p>
              <p className="mt-1 text-sm text-muted">See live prices and availability, and book in a few clicks.</p>
              <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-2xl bg-ivory px-3.5 py-3">
                  <dt className="text-muted">Check-in</dt>
                  <dd className="font-semibold text-navy-950">From 3pm</dd>
                </div>
                <div className="rounded-2xl bg-ivory px-3.5 py-3">
                  <dt className="text-muted">Check-out</dt>
                  <dd className="font-semibold text-navy-950">By 10am</dd>
                </div>
              </dl>
              <a href={bookHref} target="_blank" rel="noopener noreferrer" className={`${BTN.primary} mt-5 w-full`}>
                Check availability
                <ArrowUpRight className="h-4 w-4" aria-hidden />
                <span className="sr-only">(opens booking site)</span>
              </a>
              <a href={p.tourUrl} target="_blank" rel="noopener noreferrer" className={`${BTN.ghostLight} mt-2 w-full`}>
                <Rotate3d className="h-4 w-4" aria-hidden />
                360° virtual tour
              </a>
              <ul className="mt-5 space-y-2.5 border-t border-navy-900/10 pt-5 text-sm text-navy-900">
                <li className="flex gap-2.5">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                  <span>
                    Up to 12.5% off stays of 7+ nights.{" "}
                    <Link href="/special-offers" className="underline decoration-brand-300 underline-offset-2 hover:text-brand-700">
                      Offers
                    </Link>
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                  <span>
                    Pay 50% now, 50% later.{" "}
                    <Link href="/payment-plan" className="underline decoration-brand-300 underline-offset-2 hover:text-brand-700">
                      How it works
                    </Link>
                  </span>
                </li>
              </ul>
              <div className="mt-5 flex gap-2 border-t border-navy-900/10 pt-5">
                <a href={CONTACT.phoneHref} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium text-navy-900 ring-1 ring-navy-900/15 transition hover:bg-navy-50">
                  <Phone className="h-4 w-4" aria-hidden />
                  Call
                </a>
                <a
                  href={CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-sm font-medium text-navy-900 ring-1 ring-navy-900/15 transition hover:bg-navy-50"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <section aria-labelledby="more-title" className="grain relative overflow-clip bg-navy-950 py-16 text-white lg:py-20">
        <div className={WRAP}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Eyebrow dark>Keep exploring</Eyebrow>
              <h2 id="more-title" className="mt-4 text-title">
                More homes like this
              </h2>
            </div>
            <Link href="/properties" className={BTN.ghostDark}>
              All homes
            </Link>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <PropertyCard property={o} dark sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-navy-900/10">
      <span className="text-brand-500">{icon}</span>
      {children}
    </li>
  );
}
