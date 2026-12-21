import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { SEO_CACHE_TAG } from "@/lib/seo";
import { findSeoPage, SEO_PAGES } from "@/lib/seo-pages";
import {
  deleteSeoOverride,
  getAllSeoOverrides,
  saveSeoOverride,
  type SeoOverride,
} from "@/lib/seo-store";

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 500;

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

/** Edits must show on the live site right away, so the stale copy is dropped now. */
const refreshSite = () => revalidateTag(SEO_CACHE_TAG, { expire: 0 });

/** A same-site path ("/about-us") or an http(s) URL. */
function cleanLink(value: unknown): string | null {
  const v = String(value ?? "").trim();
  if (!v) return "";
  if (v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function toPage(defaults: (typeof SEO_PAGES)[number], override: SeoOverride | undefined) {
  return {
    path: defaults.path,
    label: defaults.label,
    group: defaults.group,
    absoluteTitle: !!defaults.absoluteTitle,
    defaults: {
      title: defaults.title,
      description: defaults.description,
      ogImage: defaults.ogImage?.url ?? "",
    },
    override: override ?? null,
  };
}

export async function GET() {
  if (!(await getAdminSession())) return unauthorized();
  try {
    const overrides = new Map((await getAllSeoOverrides()).map((o) => [o.path, o]));
    return NextResponse.json({ pages: SEO_PAGES.map((p) => toPage(p, overrides.get(p.path))) });
  } catch (error) {
    console.error("Failed to load SEO settings:", error);
    return NextResponse.json({ error: "Failed to load SEO settings" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return unauthorized();

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const path = String(body.path ?? "");
    const defaults = findSeoPage(path);
    if (!defaults) return bad("Unknown page");

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim().replace(/\s+/g, " ");
    if (title.length > MAX_TITLE) return bad(`Title is too long (max ${MAX_TITLE} characters)`);
    if (description.length > MAX_DESCRIPTION) return bad(`Description is too long (max ${MAX_DESCRIPTION} characters)`);

    const ogImage = cleanLink(body.ogImage);
    if (ogImage === null) return bad("Share image must be a full https:// link or start with /");
    const canonical = cleanLink(body.canonical);
    if (canonical === null) return bad("Canonical must be a full https:// link or start with /");
    const noindex = body.noindex === true;

    // Nothing customised: drop the row so the page goes back to its defaults.
    if (!title && !description && !ogImage && !canonical && !noindex) {
      await deleteSeoOverride(path);
      refreshSite();
      return NextResponse.json({ page: toPage(defaults, undefined) });
    }

    const saved = await saveSeoOverride(
      { path, title, description, ogImage, canonical, noindex },
      session.username
    );
    refreshSite();
    return NextResponse.json({ page: toPage(defaults, saved) });
  } catch (error) {
    console.error("Failed to save SEO settings:", error);
    return NextResponse.json({ error: "Failed to save SEO settings" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await getAdminSession())) return unauthorized();

  const path = request.nextUrl.searchParams.get("path") ?? "";
  const defaults = findSeoPage(path);
  if (!defaults) return bad("Unknown page");

  try {
    await deleteSeoOverride(path);
    refreshSite();
    return NextResponse.json({ page: toPage(defaults, undefined) });
  } catch (error) {
    console.error("Failed to reset SEO settings:", error);
    return NextResponse.json({ error: "Failed to reset SEO settings" }, { status: 500 });
  }
}
