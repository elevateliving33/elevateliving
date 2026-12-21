/**
 * Page metadata with team-editable overrides.
 *
 * Pages call `pageMetadata("/path")` from `generateMetadata`. The result is the
 * default from src/lib/seo-pages.ts, with anything saved in the admin SEO panel
 * (the `page_seo` table) laid over it. Saving in the admin invalidates the
 * "seo" cache tag, so edits reach the site without a redeploy.
 */
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { SEO_BRAND } from "./seo-config";
import { findSeoPage } from "./seo-pages";
import { getAllSeoOverrides, type SeoOverride } from "./seo-store";

export const SEO_CACHE_TAG = "seo";

async function loadOverrides(): Promise<Record<string, SeoOverride>> {
  "use cache";
  cacheTag(SEO_CACHE_TAG);
  // Edits invalidate the tag straight away; this is only the safety net for
  // setups where the in-memory cache isn't shared between servers.
  cacheLife("hours");
  return Object.fromEntries((await getAllSeoOverrides()).map((o) => [o.path, o]));
}

/**
 * Saved overrides keyed by path. If the database can't be reached the site
 * simply uses its built-in defaults, so SEO editing never takes pages down.
 * (The throw happens inside the cached function, so a failure is not cached.)
 */
export async function getSeoOverrides(): Promise<Record<string, SeoOverride>> {
  try {
    return await loadOverrides();
  } catch (error) {
    console.error("SEO overrides unavailable, using defaults:", error);
    return {};
  }
}

export async function pageMetadata(path: string): Promise<Metadata> {
  const page = findSeoPage(path);
  if (!page) return {};

  const o = (await getSeoOverrides())[path];
  const title = o?.title || page.title;
  const description = o?.description || page.description;
  const fullTitle = page.absoluteTitle ? title : `${title} | ${SEO_BRAND}`;
  const image = o?.ogImage ? { url: o.ogImage } : page.ogImage;

  return {
    title: page.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: o?.canonical || path },
    robots: o?.noindex ? { index: false, follow: false } : undefined,
    // Search and social share the editor's wording, unless the page ships a
    // separate social headline that the editor hasn't replaced.
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: SEO_BRAND,
      url: path,
      title: o?.title ? fullTitle : (page.ogTitle ?? fullTitle),
      description: o?.description ? description : (page.ogDescription ?? description),
      ...(image ? { images: [image] } : {}),
    },
  };
}
