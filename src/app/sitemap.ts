import type { MetadataRoute } from "next";
import { LEGAL } from "@/content/legal";
import { PROPERTIES } from "@/lib/properties";
import { getSeoOverrides } from "@/lib/seo";

const siteUrl = (process.env.APP_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");

const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/properties", priority: 0.9 },
  { path: "/onboarding", priority: 0.9 },
  { path: "/management", priority: 0.8 },
  { path: "/co-hosting", priority: 0.8 },
  { path: "/airbnb-management", priority: 0.8 },
  { path: "/guaranteed-rent", priority: 0.8 },
  { path: "/special-offers", priority: 0.7 },
  { path: "/payment-plan", priority: 0.6 },
  { path: "/short-stay-referral", priority: 0.6 },
  { path: "/about-us", priority: 0.6 },
  { path: "/faq-s", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Pages the team has marked "hide from Google" in the admin SEO panel stay out.
  const overrides = await getSeoOverrides();
  return [
    ...PAGES,
    ...PROPERTIES.map((p) => ({ path: `/properties/${p.slug}`, priority: 0.8 })),
    ...Object.values(LEGAL).map((d) => ({ path: d.path, priority: 0.3 })),
  ]
    .filter(({ path }) => !overrides[path]?.noindex)
    .map(({ path, priority }) => ({ url: `${siteUrl}${path === "/" ? "" : path}`, priority }));
}
