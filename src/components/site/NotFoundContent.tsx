import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ESTIMATE_PATH } from "@/lib/site-content";
import { BTN, Eyebrow, WRAP } from "./ui";

/** Body of the 404 page. */
export function NotFoundContent() {
  return (
    <section aria-labelledby="nf-title" className="relative isolate flex min-h-[calc(100svh-var(--offer-h)-var(--header-h))] items-center overflow-clip bg-ivory py-16">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-navy-200/55 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-48 top-1/3 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-200/45 blur-3xl" />
      <div className={WRAP}>
        <Eyebrow>Page not found</Eyebrow>
        <h1 id="nf-title" className="mt-4 max-w-2xl text-hero text-navy-950">
          We can&apos;t find that page.
        </h1>
        <p className="mt-4 max-w-lg text-lead text-muted">It may have moved when we refreshed our website. These are a good place to start:</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href="/properties" className={BTN.primary}>
            Our homes
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link href={ESTIMATE_PATH} className={BTN.ghostLight}>
            Landlords: free estimate
          </Link>
          <Link href="/" className={BTN.ghostLight}>
            Home page
          </Link>
        </div>
      </div>
    </section>
  );
}
