import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL, type LegalDoc } from "@/content/legal";
import { PageBand, RichText } from "./sections";
import { WRAP } from "./ui";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A policy page: heading band, a contents list (desktop) and the text. */
export function LegalPage({ doc, eyebrow, lead }: { doc: LegalDoc; eyebrow: string; lead?: ReactNode }) {
  const headings = doc.blocks.flatMap((b) => (b.type === "h2" ? [b.text] : []));
  const others = Object.values(LEGAL).filter((d) => d.path !== doc.path);

  return (
    <>
      <PageBand id="page-title" eyebrow={eyebrow} title={doc.title} lead={lead} />
      <div className="bg-ivory py-12 lg:py-16">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16`}>
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            {headings.length > 2 && (
              <nav aria-label="On this page" className="hidden lg:block">
                <p className="eyebrow text-brand-600">On this page</p>
                <ol className="mt-3 max-h-[calc(100svh-var(--header-h)-12rem)] space-y-1.5 overflow-y-auto border-l border-navy-900/10 pr-2 text-sm">
                  {headings.map((h) => (
                    <li key={h}>
                      <a href={`#${slug(h)}`} className="-ml-px block border-l border-transparent pl-4 text-muted transition hover:border-brand-500 hover:text-navy-950">
                        {h}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div className="mt-8 hidden rounded-3xl bg-white p-5 text-sm ring-1 ring-navy-900/[0.07] lg:block">
              <p className="font-semibold text-navy-950">Related</p>
              <ul className="mt-2 space-y-1.5">
                {others.map((d) => (
                  <li key={d.path}>
                    <Link href={d.path} className="text-muted underline-offset-2 hover:text-brand-700 hover:underline">
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <article className="max-w-[72ch] text-[15.5px] leading-relaxed text-navy-900 [&_h2]:scroll-mt-[calc(var(--header-h)+1.5rem)]">
            {doc.blocks.map((b, i) => {
              if (b.type === "h2")
                return (
                  <h2 key={i} id={slug(b.text)} className="mb-3 mt-10 text-heading text-navy-950 first:mt-0">
                    {b.text}
                  </h2>
                );
              if (b.type === "h3")
                return (
                  <h3 key={i} className="mb-2 mt-6 text-subheading text-navy-950">
                    {b.text}
                  </h3>
                );
              if (b.type === "ul")
                return (
                  <ul key={i} className="mb-4 ml-1 space-y-1.5">
                    {b.items.map((item, j) => (
                      <li key={j} className="flex gap-3">
                        <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>
                          <RichText text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              return (
                <p key={i} className="mb-4">
                  <RichText text={b.text} />
                </p>
              );
            })}
            <nav aria-label="Related policies" className="mt-12 border-t border-navy-900/10 pt-6 text-sm lg:hidden">
              <p className="font-semibold text-navy-950">Related</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {others.map((d) => (
                  <li key={d.path}>
                    <Link href={d.path} className="inline-flex h-9 items-center rounded-full bg-white px-3.5 ring-1 ring-navy-900/10">
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </div>
      </div>
    </>
  );
}
