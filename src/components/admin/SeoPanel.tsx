"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  ExternalLink,
  EyeOff,
  LoaderCircle,
  RotateCcw,
  Save,
  Search,
  X,
} from "lucide-react";
import { SEO_BRAND, SEO_GROUPS, type SeoGroup } from "@/lib/seo-config";
import type { SeoOverride } from "@/lib/seo-store";

interface SeoPage {
  path: string;
  label: string;
  group: SeoGroup;
  absoluteTitle: boolean;
  defaults: { title: string; description: string; ogImage: string };
  override: SeoOverride | null;
}

type Filter = "all" | "edited" | "hidden";

// What Google roughly shows before cutting the text off.
const TITLE_MAX = 60;
const DESC_MIN = 70;
const DESC_MAX = 160;

const fullTitle = (page: SeoPage, title: string) =>
  page.absoluteTitle || !title ? title : `${title} | ${SEO_BRAND}`;

const isEdited = (p: SeoPage) => !!p.override;
const effective = (p: SeoPage) => ({
  title: p.override?.title || p.defaults.title,
  description: p.override?.description || p.defaults.description,
});

export function SeoPanel({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [pages, setPages] = useState<SeoPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  // The parent passes a fresh function every render; keep it out of the effect's deps.
  const unauthorizedRef = useRef(onUnauthorized);
  useEffect(() => {
    unauthorizedRef.current = onUnauthorized;
  });
  const handleUnauthorized = useCallback(() => unauthorizedRef.current(), []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/seo", { cache: "no-store" });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not load SEO settings");
      setPages(data.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load SEO settings");
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const replacePage = (page: SeoPage) =>
    setPages((prev) => prev.map((p) => (p.path === page.path ? page : p)));

  const counts = useMemo(
    () => ({
      all: pages.length,
      edited: pages.filter(isEdited).length,
      hidden: pages.filter((p) => p.override?.noindex).length,
    }),
    [pages]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pages.filter((p) => {
      if (filter === "edited" && !isEdited(p)) return false;
      if (filter === "hidden" && !p.override?.noindex) return false;
      if (!q) return true;
      const e = effective(p);
      return [p.label, p.path, e.title, e.description].some((v) => v.toLowerCase().includes(q));
    });
  }, [pages, query, filter]);

  const selected = pages.find((p) => p.path === selectedPath) ?? null;

  return (
    <>
      <p className="rounded-2xl bg-white px-5 py-4 text-sm text-muted ring-1 ring-navy-900/5">
        Change how each page appears on Google and when it&apos;s shared. Leave a field empty to keep the
        built-in wording. Saved changes go live on the site straight away.
      </p>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-navy-900/5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All pages", counts.all],
              ["edited", "Edited", counts.edited],
              ["hidden", "Hidden from Google", counts.hidden],
            ] as const
          ).map(([value, label, n]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filter === value ? "bg-navy-900 text-white" : "ring-1 ring-navy-100 hover:bg-navy-50"
              }`}
            >
              {label} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Search pages</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-200" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by page, title or address…"
            className="w-full rounded-full border border-navy-100 bg-linen/60 py-2 pl-9 pr-3 text-sm placeholder:text-navy-200 focus:border-navy-900 focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      {loading && pages.length === 0 ? (
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-12 text-sm text-muted ring-1 ring-navy-900/5">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Loading pages…
        </p>
      ) : visible.length === 0 ? (
        <p className="rounded-2xl bg-white px-5 py-12 text-center text-sm text-muted ring-1 ring-navy-900/5">
          No pages match.
        </p>
      ) : (
        SEO_GROUPS.map((group) => {
          const rows = visible.filter((p) => p.group === group);
          if (rows.length === 0) return null;
          return (
            <div key={group} className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-900/5">
              <h2 className="border-b border-navy-50 bg-linen/50 px-5 py-3 text-[11px] font-medium uppercase tracking-wider text-muted">
                {group}
              </h2>
              <ul className="divide-y divide-navy-50">
                {rows.map((p) => (
                  <PageRow key={p.path} page={p} active={p.path === selectedPath} onSelect={() => setSelectedPath(p.path)} />
                ))}
              </ul>
            </div>
          );
        })
      )}

      {selected && (
        <SeoDrawer
          key={selected.path}
          page={selected}
          onClose={() => setSelectedPath(null)}
          onSaved={replacePage}
          onUnauthorized={handleUnauthorized}
        />
      )}
    </>
  );
}

function PageRow({ page, active, onSelect }: { page: SeoPage; active: boolean; onSelect: () => void }) {
  const e = effective(page);
  const titleLen = fullTitle(page, e.title).length;
  const descLen = e.description.length;
  const warn = titleLen > TITLE_MAX || descLen > DESC_MAX || descLen < DESC_MIN;
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-linen/60 ${active ? "bg-brand-50/50" : ""}`}
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{page.label}</span>
            <span className="font-mono text-[11px] text-muted">{page.path}</span>
          </span>
          <span className="mt-1 block truncate text-sm text-navy-700">{e.title}</span>
          <span className="block truncate text-xs text-muted">{e.description}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          {page.override?.noindex && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              <EyeOff className="h-3 w-3" /> Hidden
            </span>
          )}
          {isEdited(page) ? (
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">Edited</span>
          ) : (
            <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-muted">Default</span>
          )}
          {warn && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700" title="Title or description length may be cut off or too short on Google">
              <CircleAlert className="h-3 w-3" /> Check length
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function Counter({ value, min, max }: { value: number; min?: number; max: number }) {
  const bad = value > max || (min !== undefined && value > 0 && value < min);
  return (
    <span className={`text-xs tabular-nums ${bad ? "font-medium text-amber-700" : "text-muted"}`}>
      {value} / {max}
    </span>
  );
}

const inputCls =
  "mt-1.5 w-full rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 text-sm placeholder:text-navy-200 focus:border-navy-900 focus:outline-none";

function SeoDrawer({ page, onClose, onSaved, onUnauthorized }: {
  page: SeoPage;
  onClose: () => void;
  onSaved: (page: SeoPage) => void;
  onUnauthorized: () => void;
}) {
  const o = page.override;
  const [title, setTitle] = useState(o?.title ?? "");
  const [description, setDescription] = useState(o?.description ?? "");
  const [ogImage, setOgImage] = useState(o?.ogImage ?? "");
  const [canonical, setCanonical] = useState(o?.canonical ?? "");
  const [noindex, setNoindex] = useState(o?.noindex ?? false);
  const [busy, setBusy] = useState<null | "save" | "reset">(null);
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const shownTitle = title.trim() || page.defaults.title;
  const shownDescription = description.trim() || page.defaults.description;
  const titleFull = fullTitle(page, shownTitle);
  const dirty =
    title !== (o?.title ?? "") ||
    description !== (o?.description ?? "") ||
    ogImage !== (o?.ogImage ?? "") ||
    canonical !== (o?.canonical ?? "") ||
    noindex !== (o?.noindex ?? false);

  const run = async (kind: "save" | "reset") => {
    setBusy(kind);
    setFlash(null);
    try {
      const res =
        kind === "save"
          ? await fetch("/api/seo", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ path: page.path, title, description, ogImage, canonical, noindex }),
            })
          : await fetch(`/api/seo?path=${encodeURIComponent(page.path)}`, { method: "DELETE" });
      if (res.status === 401) return onUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      onSaved(data.page);
      if (kind === "reset") {
        setTitle("");
        setDescription("");
        setOgImage("");
        setCanonical("");
        setNoindex(false);
      }
      setFlash({ ok: true, text: kind === "save" ? "Saved. Live on the site now." : "Back to the default wording." });
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : "Something went wrong" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close" onClick={onClose} className="flex-1 bg-navy-950/40 backdrop-blur-[1px]" />
      <div role="dialog" aria-modal="true" aria-label={`SEO for ${page.label}`} className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-navy-50 px-6 py-5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{page.group}</p>
            <h2 className="mt-1 truncate font-display text-2xl font-medium leading-tight tracking-tight">{page.label}</h2>
            <a href={page.path} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-brand-600 hover:underline">
              {page.path} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-navy-50 hover:text-navy-900" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Google preview</p>
            <div className="mt-2 rounded-2xl bg-linen/70 p-4">
              <p className="truncate text-xs text-muted">
                {typeof window !== "undefined" ? window.location.host : ""}
                {page.path === "/" ? "" : ` › ${page.path.slice(1).replace(/\//g, " › ")}`}
              </p>
              <p className="mt-1 line-clamp-2 text-lg leading-snug text-[#1a0dab]">{titleFull}</p>
              <p className="mt-1 line-clamp-3 text-sm leading-snug text-navy-700">{shownDescription}</p>
            </div>
          </div>

          <label className="block">
            <span className="flex items-center justify-between text-sm font-medium">
              Page title
              <Counter value={titleFull.length} max={TITLE_MAX} />
            </span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={page.defaults.title} maxLength={200} className={inputCls} />
            <span className="mt-1 block text-xs text-muted">
              {page.absoluteTitle
                ? "Shown as written."
                : `“| ${SEO_BRAND}” is added to the end automatically. Counted in the total.`}
            </span>
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-sm font-medium">
              Description
              <Counter value={shownDescription.length} min={DESC_MIN} max={DESC_MAX} />
            </span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={page.defaults.description} rows={4} maxLength={500} className={`${inputCls} resize-y`} />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Share image</span>
            <input value={ogImage} onChange={(e) => setOgImage(e.target.value)} placeholder={page.defaults.ogImage || "https://… (shown when the page is shared)"} className={inputCls} />
            <span className="mt-1 block text-xs text-muted">Full https:// link to a picture, around 1200×630. Optional.</span>
          </label>

          <details className="rounded-2xl ring-1 ring-navy-100" open={!!(o?.canonical || o?.noindex)}>
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium">Advanced</summary>
            <div className="space-y-5 border-t border-navy-50 px-4 py-4">
              <label className="flex items-start gap-3">
                <input type="checkbox" checked={noindex} onChange={(e) => setNoindex(e.target.checked)} className="mt-1 h-4 w-4 accent-brand-500" />
                <span className="text-sm">
                  <span className="font-medium">Hide this page from Google</span>
                  <span className="block text-xs text-muted">Adds “noindex” and removes it from the sitemap. Visitors can still open it.</span>
                </span>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Canonical address</span>
                <input value={canonical} onChange={(e) => setCanonical(e.target.value)} placeholder={page.path} className={inputCls} />
                <span className="mt-1 block text-xs text-muted">Leave empty unless this page repeats another page and Google should rank the other one.</span>
              </label>
            </div>
          </details>
        </div>

        <div className="space-y-3 border-t border-navy-50 px-6 py-4">
          {flash && (
            <p className={`flex items-start gap-2 text-sm ${flash.ok ? "text-emerald-700" : "text-brand-700"}`}>
              {flash.ok ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
              {flash.text}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => run("reset")}
              disabled={busy !== null || !o}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium ring-1 ring-navy-100 transition hover:bg-navy-50 disabled:opacity-40"
            >
              {busy === "reset" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Reset to default
            </button>
            <button
              type="button"
              onClick={() => run("save")}
              disabled={busy !== null || !dirty}
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy-800 disabled:opacity-40"
            >
              {busy === "save" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
