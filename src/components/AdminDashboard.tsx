"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CircleAlert,
  CircleCheck,
  Clock,
  Download,
  ExternalLink,
  Globe,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  PhoneCall,
  RefreshCw,
  Save,
  Search,
  SearchCheck,
  Send,
  Trash2,
  Webhook,
  X,
} from "lucide-react";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ENTRY_ROUTE_LABELS, type EntryRoute } from "@/lib/form-config";
import { FIELD_LABELS, formatAddress, type AnswerField } from "@/lib/enquiry-schema";
import { channelLabel } from "@/lib/attribution";
import { buildZapierPayload, ZAPIER_FIELD_GUIDE } from "@/lib/zapier-payload";
import type { Enquiry, EnquiryStatus } from "@/lib/types";

type Section = "overview" | "leads" | "seo" | "zapier";
type RouteFilter = "all" | EntryRoute;

const STATUSES: { value: EnquiryStatus; label: string; dot: string; badge: string }[] = [
  { value: "new", label: "New", dot: "bg-brand-500", badge: "bg-brand-50 text-brand-700" },
  { value: "contacted", label: "Contacted", dot: "bg-amber-500", badge: "bg-amber-50 text-amber-800" },
  { value: "qualified", label: "Qualified", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700" },
  { value: "archived", label: "Archived", dot: "bg-navy-200", badge: "bg-navy-50 text-muted" },
];
const STATUS = Object.fromEntries(STATUSES.map((s) => [s.value, s])) as Record<
  EnquiryStatus,
  (typeof STATUSES)[number]
>;

const DETAIL_GROUPS: { title: string; fields: AnswerField[] }[] = [
  { title: "Property", fields: ["propertyType", "bedrooms", "condition", "parking"] },
  { title: "Situation", fields: ["currentUse", "furnished", "furnishingPlan", "otherProperties"] },
  { title: "Goal & source", fields: ["goal", "timeline", "hearAboutUs"] },
];

const CSV_FIELDS: AnswerField[] = [
  "firstName", "lastName", "email", "phone", "addressLine1", "city", "county", "postcode",
  "propertyType", "bedrooms", "condition", "goal", "timeline", "parking", "otherProperties", "listingUrl",
  "currentUse", "furnished", "furnishingPlan", "hearAboutUs", "partnerReferralConsent", "callNotes",
];

const fullName = (e: Enquiry) => `${e.firstName} ${e.lastName}`.trim();
const initials = (e: Enquiry) => `${e.firstName[0] ?? ""}${e.lastName[0] ?? ""}`.toUpperCase() || "?";
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const propertySummary = (e: Enquiry) =>
  [e.bedrooms === "Studio" ? "Studio" : e.bedrooms ? `${e.bedrooms} bed` : "", e.propertyType]
    .filter(Boolean)
    .join(" ");

export function AdminDashboard({
  username,
  initialLeadId,
}: {
  username: string;
  initialLeadId: string | null;
}) {
  const router = useRouter();
  const [section, setSection] = useState<Section>(initialLeadId ? "leads" : "overview");
  const [navOpen, setNavOpen] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [zapier, setZapier] = useState({ website: false, internal: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | EnquiryStatus>("all");
  const [routeFilter, setRouteFilter] = useState<RouteFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialLeadId);
  const [loadedAt, setLoadedAt] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load enquiries");
      setEnquiries(data.enquiries ?? []);
      setLoadedAt(Date.now());
      setZapier(data.integrations?.zapier ?? { website: false, internal: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const replaceEnquiry = (updated: Enquiry) =>
    setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));

  const stats = useMemo(() => {
    const weekAgo = loadedAt - 7 * 24 * 60 * 60 * 1000;
    return {
      total: enquiries.length,
      new: enquiries.filter((e) => e.status === "new").length,
      week: enquiries.filter((e) => new Date(e.createdAt).getTime() >= weekAgo).length,
      website: enquiries.filter((e) => e.entryRoute === "website").length,
      internal: enquiries.filter((e) => e.entryRoute === "internal").length,
      failed: enquiries.filter((e) => e.webhook.status === "failed").length,
      elevateFurnish: enquiries.filter((e) => e.furnishingPlan === "Elevate to furnish end-to-end").length,
    };
  }, [enquiries, loadedAt]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (routeFilter !== "all" && e.entryRoute !== routeFilter) return false;
      if (!q) return true;
      return [fullName(e), e.email, e.phone, e.postcode, e.city, e.addressLine1, e.hearAboutUs]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, statusFilter, routeFilter, query]);

  const selected = enquiries.find((e) => e.id === selectedId) ?? null;

  const exportCsv = () => {
    const header = [
      "ID", "Submitted", "Status", "Entry route", "Taken by", ...CSV_FIELDS.map((f) => FIELD_LABELS[f]), "Team notes",
      "Marketing channel", "UTM source", "UTM medium", "UTM campaign", "UTM content", "Landing page",
    ];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((e) =>
      [
        e.id, e.createdAt, e.status, e.entryRoute, e.takenBy,
        ...CSV_FIELDS.map((f) => (typeof e[f] === "boolean" ? (e[f] ? "Yes" : "No") : e[f])),
        e.notes,
        e.entryRoute === "website" ? channelLabel(e.attribution) : "",
        e.attribution?.utmSource ?? "", e.attribution?.utmMedium ?? "", e.attribution?.utmCampaign ?? "",
        e.attribution?.utmContent ?? "", e.attribution?.landingPage ?? "",
      ]
        .map(esc)
        .join(",")
    );
    const blob = new Blob([[header.map(esc).join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `elevate-landlord-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const go = (s: Section) => {
    setSection(s);
    setNavOpen(false);
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-950 text-white/70">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Image src="/brand/elevate-logo-white.png" alt="Elevate Living Estates" width={1777} height={781} className="h-8 w-auto" />
        <button type="button" onClick={() => setNavOpen(false)} className="rounded-lg p-1 hover:bg-white/10 lg:hidden" aria-label="Close menu">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-3">
        <Link
          href="/intake"
          className="flex items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600"
        >
          <PhoneCall className="h-4 w-4" aria-hidden />
          Log a landlord call
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2 text-sm">
        <NavButton active={section === "overview"} onClick={() => go("overview")} icon={<LayoutDashboard className="h-4 w-4" />}>
          Overview
        </NavButton>
        <NavButton active={section === "leads"} onClick={() => go("leads")} icon={<Inbox className="h-4 w-4" />} badge={stats.new ? `${stats.new} new` : undefined}>
          Leads
        </NavButton>
        <NavButton active={section === "seo"} onClick={() => go("seo")} icon={<SearchCheck className="h-4 w-4" />}>
          SEO
        </NavButton>
        <NavButton
          active={section === "zapier"}
          onClick={() => go("zapier")}
          icon={<Webhook className="h-4 w-4" />}
          badge={stats.failed ? `${stats.failed} failed` : undefined}
          dot={zapier.website && zapier.internal ? "bg-emerald-400" : "bg-amber-400"}
        >
          Zapier
        </NavButton>
      </nav>
      <div className="space-y-2 border-t border-white/10 p-3">
        <Link href="/onboarding" target="_blank" className="flex items-center justify-between rounded-lg px-3 py-2 text-xs transition hover:bg-white/5 hover:text-white">
          Open landing page <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
          <span className="truncate text-xs font-medium text-white">{username}</span>
          <button type="button" onClick={signOut} title="Sign out" aria-label="Sign out" className="rounded-lg p-1.5 transition hover:bg-white/10 hover:text-white">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const titles: Record<Section, [string, string]> = {
    overview: ["Overview", "Landlord enquiries from the website and phone calls"],
    leads: ["Leads", "Every landlord enquiry, newest first"],
    seo: ["SEO", "Page titles and descriptions for Google and social sharing"],
    zapier: ["Zapier", "Dubsado + Slack automation and field mapping"],
  };

  return (
    <div className="flex h-screen overflow-hidden bg-linen text-navy-900">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebar}</aside>
      {navOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0 shadow-2xl">{sidebar}</div>
          <button type="button" aria-label="Close menu" className="flex-1 bg-navy-950/50" onClick={() => setNavOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-sand bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setNavOpen(true)} className="rounded-lg p-2 ring-1 ring-navy-100 lg:hidden" aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-medium">{titles[section][0]}</h1>
              <p className="hidden truncate text-xs text-muted sm:block">{titles[section][1]}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {section === "leads" && filtered.length > 0 && (
              <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ring-1 ring-navy-100 transition hover:bg-navy-50">
                <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Export CSV</span>
              </button>
            )}
            <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ring-1 ring-navy-100 transition hover:bg-navy-50 disabled:opacity-50">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-7xl space-y-6">
            {error && (
              <p className="flex items-start gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </p>
            )}

            {section === "overview" && (
              <>
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  <Kpi label="New, awaiting triage" value={stats.new} accent />
                  <Kpi label="Enquiries this week" value={stats.week} />
                  <Kpi label="Website / phone" value={`${stats.website} / ${stats.internal}`} />
                  <Kpi label="Want Elevate to furnish" value={stats.elevateFurnish} />
                </div>
                {stats.failed > 0 && (
                  <button type="button" onClick={() => { setStatusFilter("all"); go("leads"); }} className="flex w-full items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-left text-sm text-brand-700">
                    <CircleAlert className="h-4 w-4 shrink-0" />
                    {stats.failed} enquir{stats.failed === 1 ? "y" : "ies"} didn&apos;t reach Zapier. Open the lead and press &ldquo;Resend to Zapier&rdquo;.
                  </button>
                )}
                <Card title="Latest enquiries" action={<button type="button" onClick={() => go("leads")} className="text-xs font-medium text-brand-600 hover:text-brand-700">View all</button>}>
                  <LeadList items={enquiries.slice(0, 8)} loading={loading} onSelect={setSelectedId} />
                </Card>
              </>
            )}

            {section === "leads" && (
              <>
                <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-navy-900/5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    <Pill active={statusFilter === "all"} onClick={() => setStatusFilter("all")}>All</Pill>
                    {STATUSES.map((s) => (
                      <Pill key={s.value} active={statusFilter === s.value} onClick={() => setStatusFilter(s.value)}>
                        {s.label}
                      </Pill>
                    ))}
                    <span className="mx-1 hidden w-px bg-navy-100 sm:block" />
                    <Pill active={routeFilter === "all"} onClick={() => setRouteFilter("all")}>Any source</Pill>
                    <Pill active={routeFilter === "website"} onClick={() => setRouteFilter("website")}><Globe className="h-3 w-3" /> Website</Pill>
                    <Pill active={routeFilter === "internal"} onClick={() => setRouteFilter("internal")}><PhoneCall className="h-3 w-3" /> Phone</Pill>
                  </div>
                  <label className="relative block lg:w-72">
                    <span className="sr-only">Search leads</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-200" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Name, email, phone, postcode…"
                      className="w-full rounded-full border border-navy-100 bg-linen/60 py-2 pl-9 pr-3 text-sm placeholder:text-navy-200 focus:border-navy-900 focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-900/5">
                  <LeadTable items={filtered} loading={loading} selectedId={selectedId} onSelect={setSelectedId} />
                </div>
              </>
            )}

            {section === "seo" && <SeoPanel onUnauthorized={() => router.replace("/admin/login")} />}

            {section === "zapier" && <ZapierPanel zapier={zapier} sample={enquiries[0]} />}
          </div>
        </main>
      </div>

      {selected && (
        <LeadDrawer
          key={selected.id}
          enquiry={selected}
          onClose={() => {
            setSelectedId(null);
            if (initialLeadId) router.replace("/admin");
          }}
          onUpdated={replaceEnquiry}
          onDeleted={(id) => {
            setEnquiries((prev) => prev.filter((e) => e.id !== id));
            setSelectedId(null);
          }}
          onUnauthorized={() => router.replace("/admin/login")}
        />
      )}
      {!loading && initialLeadId && !selected && selectedId === initialLeadId && enquiries.length > 0 && (
        <p className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-navy-900 px-4 py-2 text-sm text-white shadow-lg">
          Lead {initialLeadId} not found. It may have been deleted.
        </p>
      )}
    </div>
  );
}

function NavButton({ active, onClick, icon, children, badge, dot }: {
  active: boolean; onClick: () => void; icon: ReactNode; children: ReactNode; badge?: string; dot?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 transition ${
        active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"
      }`}
    >
      <span className="flex items-center gap-2.5">{icon}{children}</span>
      {badge ? (
        <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-[11px] font-medium text-brand-300">{badge}</span>
      ) : dot ? (
        <span className={`h-2 w-2 rounded-full ${dot}`} />
      ) : null}
    </button>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
        active ? "bg-navy-900 text-white" : "text-navy-800 hover:bg-navy-50"
      }`}
    >
      {children}
    </button>
  );
}

function Kpi({ label, value, accent }: { label: string; value: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ring-1 ring-navy-900/5 ${accent ? "bg-navy-900 text-white" : "bg-white"}`}>
      <p className={`text-xs ${accent ? "text-white/70" : "text-muted"}`}>{label}</p>
      <p className="mt-2 font-display font-medium tracking-tight text-4xl leading-none">{value}</p>
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-navy-900/5">
      <div className="flex items-center justify-between border-b border-navy-50 px-5 py-4">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function RouteBadge({ e }: { e: Enquiry }) {
  return e.entryRoute === "internal" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-800">
      <PhoneCall className="h-3 w-3" /> {e.hearAboutUs || "Phone"}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-linen px-2 py-0.5 text-[11px] font-medium text-navy-800">
      <Globe className="h-3 w-3" /> Website
    </span>
  );
}

function StatusBadge({ status }: { status: EnquiryStatus }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label}
    </span>
  );
}

function ZapierBadge({ e }: { e: Enquiry }) {
  if (e.webhook.status === "sent") return <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CircleCheck className="h-3.5 w-3.5" /> Sent</span>;
  if (e.webhook.status === "failed") return <span className="inline-flex items-center gap-1 text-xs text-brand-600"><CircleAlert className="h-3.5 w-3.5" /> Failed</span>;
  return <span className="inline-flex items-center gap-1 text-xs text-muted"><Clock className="h-3.5 w-3.5" /> Not sent</span>;
}

function Empty({ loading, text }: { loading: boolean; text: string }) {
  return (
    <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-muted">
      {loading ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Loading…</> : text}
    </div>
  );
}

function LeadList({ items, loading, onSelect }: { items: Enquiry[]; loading: boolean; onSelect: (id: string) => void }) {
  if (items.length === 0) return <Empty loading={loading} text="No enquiries yet. Website and phone enquiries will appear here." />;
  return (
    <ul className="divide-y divide-navy-50">
      {items.map((e) => (
        <li key={e.id}>
          <button type="button" onClick={() => onSelect(e.id)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-linen/60">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-50 text-xs font-medium">{initials(e)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{fullName(e)}</span>
              <span className="block truncate text-xs text-muted">{propertySummary(e)} · {e.postcode || e.city}</span>
            </span>
            <span className="hidden sm:block"><RouteBadge e={e} /></span>
            <StatusBadge status={e.status} />
            <span className="hidden w-28 text-right text-xs text-muted md:block">{formatDate(e.createdAt)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function LeadTable({ items, loading, selectedId, onSelect }: {
  items: Enquiry[]; loading: boolean; selectedId: string | null; onSelect: (id: string) => void;
}) {
  if (items.length === 0) return <Empty loading={loading} text="No leads match these filters." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-navy-50 bg-linen/50 text-[11px] uppercase tracking-wider text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Landlord</th>
            <th className="px-5 py-3 font-medium">Property</th>
            <th className="px-5 py-3 font-medium">Furnishing</th>
            <th className="px-5 py-3 font-medium">Source</th>
            <th className="px-5 py-3 font-medium">Stage</th>
            <th className="px-5 py-3 font-medium">Zapier</th>
            <th className="px-5 py-3 text-right font-medium">Received</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-navy-50">
          {items.map((e) => (
            <tr
              key={e.id}
              onClick={() => onSelect(e.id)}
              className={`cursor-pointer transition hover:bg-linen/60 ${selectedId === e.id ? "bg-brand-50/50" : ""}`}
            >
              <td className="px-5 py-3.5">
                <button type="button" className="text-left font-medium hover:underline" onClick={(ev) => { ev.stopPropagation(); onSelect(e.id); }}>
                  {fullName(e)}
                </button>
                <div className="text-xs text-muted">{e.phone}</div>
              </td>
              <td className="px-5 py-3.5">
                <div>{propertySummary(e)}{e.condition && <span className="text-muted"> · {e.condition}</span>}</div>
                <div className="text-xs text-muted">{[e.city, e.postcode].filter(Boolean).join(", ")}</div>
              </td>
              <td className="px-5 py-3.5">
                <div>{e.furnished}</div>
                {e.furnishingPlan && <div className="text-xs text-muted">{e.furnishingPlan}</div>}
              </td>
              <td className="px-5 py-3.5"><RouteBadge e={e} /></td>
              <td className="px-5 py-3.5"><StatusBadge status={e.status} /></td>
              <td className="px-5 py-3.5"><ZapierBadge e={e} /></td>
              <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-muted">{formatDate(e.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LeadDrawer({ enquiry: e, onClose, onUpdated, onDeleted, onUnauthorized }: {
  enquiry: Enquiry;
  onClose: () => void;
  onUpdated: (e: Enquiry) => void;
  onDeleted: (id: string) => void;
  onUnauthorized: () => void;
}) {
  const [notes, setNotes] = useState(e.notes);
  const [busy, setBusy] = useState<null | "status" | "notes" | "resend" | "delete">(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const call = async (kind: NonNullable<typeof busy>, url: string, init: RequestInit, success?: string) => {
    setBusy(kind);
    setFlash(null);
    try {
      const res = await fetch(url, init);
      if (res.status === 401) return onUnauthorized();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      if (kind === "delete") return onDeleted(e.id);
      if (data.enquiry) onUpdated(data.enquiry);
      if (success) setFlash(success);
    } catch (err) {
      setFlash(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const patch = (body: object, kind: "status" | "notes", success?: string) =>
    call(kind, `/api/enquiries/${e.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, success);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close" onClick={onClose} className="flex-1 bg-navy-950/40 backdrop-blur-[1px]" />
      <div role="dialog" aria-modal="true" aria-label={fullName(e)} className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-navy-50 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <RouteBadge e={e} />
              {e.takenBy && <span className="text-[11px] text-muted">logged by {e.takenBy}</span>}
            </div>
            <h2 className="mt-2 truncate font-display font-medium tracking-tight text-3xl leading-tight">{fullName(e)}</h2>
            <p className="font-mono text-xs text-muted">{e.id} · {formatDate(e.createdAt)}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-navy-50 hover:text-navy-900" aria-label="Close lead">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Stage</p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => patch({ status: s.value }, "status")}
                  className={`rounded-lg px-2 py-2 text-xs font-medium transition ${
                    e.status === s.value ? "bg-navy-900 text-white" : "ring-1 ring-navy-100 hover:bg-navy-50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl bg-linen/70 p-4 text-sm">
            <a href={`tel:${e.phone}`} className="flex items-center gap-2.5 hover:underline"><Phone className="h-4 w-4 text-brand-500" /> {e.phone}</a>
            <a href={`mailto:${e.email}`} className="flex items-center gap-2.5 break-all hover:underline"><Mail className="h-4 w-4 shrink-0 text-brand-500" /> {e.email}</a>
            <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {formatAddress(e)}</p>
            {e.listingUrl && (
              <a href={e.listingUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 break-all text-brand-600 hover:underline">
                <ExternalLink className="h-4 w-4 shrink-0" /> Listing link
              </a>
            )}
          </div>

          {DETAIL_GROUPS.map((group) => {
            const rows = group.fields.filter((f) => e[f] !== "");
            if (rows.length === 0) return null;
            return (
              <div key={group.title}>
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{group.title}</p>
                <dl className="mt-2 divide-y divide-navy-50 rounded-2xl ring-1 ring-navy-50">
                  {rows.map((f) => (
                    <div key={f} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                      <dt className="text-muted">{FIELD_LABELS[f]}</dt>
                      <dd className="text-right font-medium">{String(e[f])}</dd>
                    </div>
                  ))}
                  {group.title === "Goal & source" && (
                    <>
                      {e.entryRoute === "website" && (
                        <div className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                          <dt className="text-muted">Came from</dt>
                          <dd className="text-right font-medium">
                            {channelLabel(e.attribution)}
                            {e.attribution?.utmCampaign && (
                              <span className="block text-xs font-normal text-muted">{e.attribution.utmCampaign}</span>
                            )}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                        <dt className="text-muted">Partner referral OK</dt>
                        <dd className="font-medium">{e.partnerReferralConsent ? "Yes" : "No"}</dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>
            );
          })}

          <div>
            <label htmlFor="lead-notes" className="text-[11px] font-medium uppercase tracking-wider text-muted">Team notes</label>
            <textarea
              id="lead-notes"
              rows={4}
              value={notes}
              onChange={(ev) => setNotes(ev.target.value)}
              placeholder="Call notes, Dubsado link, next follow-up…"
              className="mt-2 block w-full rounded-xl border border-navy-100 p-3 text-sm placeholder:text-navy-200 focus:border-navy-900 focus:outline-none"
            />
            <button
              type="button"
              disabled={busy !== null || notes === e.notes}
              onClick={() => patch({ notes }, "notes", "Notes saved")}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-navy-800 disabled:opacity-40"
            >
              {busy === "notes" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save notes
            </button>
          </div>

          <div className="rounded-2xl p-4 ring-1 ring-navy-50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Zapier delivery</p>
                <p className="mt-0.5 text-xs text-muted">
                  {e.webhook.status === "sent" && `Sent ${e.webhook.sentAt ? formatDate(e.webhook.sentAt) : ""}`}
                  {e.webhook.status === "failed" && (e.webhook.error || "Delivery failed")}
                  {e.webhook.status === "skipped" && "Not sent (no webhook URL configured when it arrived)"}
                </p>
              </div>
              <ZapierBadge e={e} />
            </div>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => call("resend", `/api/enquiries/${e.id}/resend`, { method: "POST" }, "Sent to Zapier")}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium ring-1 ring-navy-100 transition hover:bg-navy-50 disabled:opacity-50"
            >
              {busy === "resend" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {e.webhook.status === "sent" ? "Send again" : "Resend to Zapier"}
            </button>
          </div>

          {flash && <p role="status" className="rounded-xl bg-navy-50 px-3 py-2 text-sm">{flash}</p>}
        </div>

        <div className="flex items-center justify-end border-t border-navy-50 px-6 py-4">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => {
              if (window.confirm(`Delete the enquiry from ${fullName(e)}? This can't be undone.`)) {
                void call("delete", `/api/enquiries/${e.id}`, { method: "DELETE" });
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-brand-600 ring-1 ring-brand-200 transition hover:bg-brand-50 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete lead
          </button>
        </div>
      </div>
    </div>
  );
}

function ZapierPanel({ zapier, sample }: { zapier: { website: boolean; internal: boolean }; sample?: Enquiry }) {
  const payload = sample ? buildZapierPayload(sample, typeof window !== "undefined" ? window.location.origin : undefined) : null;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {(["website", "internal"] as const).map((route) => (
          <div key={route} className="rounded-2xl bg-white p-5 ring-1 ring-navy-900/5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-medium">
                {route === "website" ? <Globe className="h-4 w-4 text-brand-500" /> : <PhoneCall className="h-4 w-4 text-brand-500" />}
                {ENTRY_ROUTE_LABELS[route]}
              </p>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${zapier[route] ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                {zapier[route] ? "Connected" : "No webhook URL"}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted">
              Env var <code className="rounded bg-navy-50 px-1.5 py-0.5 text-xs">ZAPIER_WEBHOOK_URL_{route.toUpperCase()}</code>, falling back to{" "}
              <code className="rounded bg-navy-50 px-1.5 py-0.5 text-xs">ZAPIER_WEBHOOK_URL</code>.
            </p>
          </div>
        ))}
      </div>

      <Card title="Field map: old Fillout field → new webhook field">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-linen/50 text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-2.5 font-medium">Webhook field</th>
                <th className="px-5 py-2.5 font-medium">Was in Fillout</th>
                <th className="px-5 py-2.5 font-medium">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {ZAPIER_FIELD_GUIDE.map((row) => (
                <tr key={row.key}>
                  <td className="px-5 py-2.5 font-mono text-xs">{row.key}</td>
                  <td className="px-5 py-2.5 text-muted">{row.fillout}</td>
                  <td className="px-5 py-2.5 text-muted">{row.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {payload && (
        <Card title={`Payload for the latest enquiry (${sample?.id})`}>
          <pre className="max-h-96 overflow-auto bg-navy-950 p-5 text-xs leading-relaxed text-white/85">{JSON.stringify(payload, null, 2)}</pre>
        </Card>
      )}
    </div>
  );
}
