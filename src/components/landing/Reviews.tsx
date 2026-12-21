import { Star } from "lucide-react";
import { REVIEWS, REVIEW_SUMMARY } from "@/lib/reviews";

function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`${className} ${i < Math.round(rating) ? "fill-brand-500 text-brand-500" : "fill-navy-100 text-navy-100"}`}
          aria-hidden
        />
      ))}
    </span>
  );
}

/** Guest reviews (from src/lib/reviews.ts). Renders nothing until real reviews are added. */
export function Reviews() {
  if (REVIEWS.length === 0) return null;

  return (
    <section id="reviews" className="screen-section bg-linen" aria-labelledby="reviews-title">
      <div className="mx-auto w-full max-w-[80rem] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="eyebrow text-brand-600">Guest reviews</p>
            <h2 id="reviews-title" className="mt-3 text-title text-navy-900">
              Guests say it better than we can
            </h2>
          </div>
          {REVIEW_SUMMARY && (
            <div className="flex items-center gap-4 rounded-3xl bg-white px-5 py-4">
              <span className="font-display text-4xl font-medium tabular-nums text-navy-900">{REVIEW_SUMMARY.rating.toFixed(1)}</span>
              <span>
                <Stars rating={REVIEW_SUMMARY.rating} />
                <span className="mt-1 block text-sm text-muted">
                  from {REVIEW_SUMMARY.count} {REVIEW_SUMMARY.source} reviews
                </span>
              </span>
            </div>
          )}
        </div>

        <ul className="mt-[clamp(1.75rem,5vh,3.25rem)] grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.slice(0, 6).map((r, i) => (
            <li key={`${r.name}-${i}`} className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-navy-900/5">
              <Stars rating={r.rating} />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-navy-900">“{r.text}”</blockquote>
              <footer className="mt-5 flex items-center gap-3 border-t border-sand pt-4 text-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 font-medium text-white">
                  {r.name.charAt(0)}
                </span>
                <span>
                  <span className="block font-medium text-navy-900">{r.name}</span>
                  <span className="block text-muted">
                    {[r.property, r.date, r.source].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </footer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
