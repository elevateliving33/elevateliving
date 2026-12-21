/**
 * Guest reviews for the landing page, replacing the Elfsight Airbnb widget
 * (£15/month). Paste real reviews in here, copied from Airbnb, Google or
 * Booking.com. The reviews section stays hidden while REVIEWS is empty, so
 * nothing invented ever goes live.
 */

export interface GuestReview {
  /** First name only, as shown on Airbnb. */
  name: string;
  /** e.g. "November 2026". */
  date: string;
  /** 1–5. */
  rating: number;
  text: string;
  /** Optional: which home, e.g. "Arka House, Wembley". */
  property?: string;
  source: "Airbnb" | "Google" | "Booking.com";
}

export const REVIEWS: GuestReview[] = [
  // {
  //   name: "Julie",
  //   date: "November 2026",
  //   rating: 5,
  //   text: "…",
  //   property: "Arka House, Wembley",
  //   source: "Airbnb",
  // },
];

/** The headline figure shown above the reviews, e.g. 4.9 from 120 Airbnb reviews. */
export const REVIEW_SUMMARY: { rating: number; count: number; source: string; url?: string } | null = null;
