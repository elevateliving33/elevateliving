"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  LayoutDashboard,
  Link2,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import {
  BEDROOM_OPTIONS,
  CONDITION_OPTIONS,
  CURRENT_USE_OPTIONS,
  DEFAULT_INTERNAL_SOURCE,
  FURNISHED_OPTIONS,
  FURNISHING_PLAN_OPTIONS,
  GOAL_OPTIONS,
  HEAR_ABOUT_US_OPTIONS,
  OTHER_PROPERTIES_OPTIONS,
  PARKING_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  TIMELINE_OPTIONS,
} from "@/lib/form-config";
import {
  EMPTY_ANSWERS,
  FIELD_LABELS,
  formatAddress,
  needsFurnishingPlan,
  normalisePhone,
  requiredFields,
  validateAnswers,
  type AnswerField,
  type EnquiryAnswers,
  type FieldErrors,
} from "@/lib/enquiry-schema";
import { ChoiceGroup, ConsentCheckbox, TextField, focusFirstError } from "@/components/enquiry/controls";

const DRAFT_KEY = "elevate-call-intake-draft";

const freshAnswers = (): EnquiryAnswers => ({
  ...EMPTY_ANSWERS,
  hearAboutUs: DEFAULT_INTERNAL_SOURCE,
});

type Result = { id: string; webhook: "sent" | "skipped" | "failed"; name: string };

/** Display order for "jump to the first problem" — matches the page layout. */
const FIELD_ORDER: AnswerField[] = [
  "hearAboutUs",
  "firstName",
  "lastName",
  "phone",
  "email",
  "addressLine1",
  "city",
  "county",
  "postcode",
  "propertyType",
  "bedrooms",
  "condition",
  "currentUse",
  "furnished",
  "furnishingPlan",
  "parking",
  "otherProperties",
  "listingUrl",
  "goal",
  "timeline",
];

/**
 * Internal "phone call" route: the same questions as the landlord form, on
 * one fast page, for the acquisitions team to fill in during the call.
 */
export function CallIntakeForm({ username }: { username: string }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<EnquiryAnswers>(freshAnswers);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = useRef(false);

  // Keep a draft in this tab in case of an accidental refresh mid-call.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = { ...freshAnswers(), ...(JSON.parse(raw) as Partial<EnquiryAnswers>) };
      queueMicrotask(() => setAnswers(draft));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!dirty.current) return;
    try {
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
    } catch {
      /* ignore */
    }
  }, [answers]);

  const update = <K extends AnswerField>(field: K, value: EnquiryAnswers[K]) => {
    dirty.current = true;
    setSubmitError(null);
    setAnswers((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "furnished" && !needsFurnishingPlan(String(value))) next.furnishingPlan = "";
      return next;
    });
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const rest = { ...prev };
      delete rest[field];
      return rest;
    });
  };

  const required = requiredFields(answers, "internal");
  const remaining = required.filter((f) => {
    const v = answers[f];
    return typeof v === "string" && v.trim() === "";
  });

  const reset = () => {
    dirty.current = false;
    setAnswers(freshAnswers());
    setErrors({});
    setResult(null);
    setSubmitError(null);
    try {
      window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const allErrors = validateAnswers(answers, "internal");
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setSubmitError(`${Object.keys(allErrors).length} answer(s) still need attention.`);
      requestAnimationFrame(() =>
        focusFirstError(formRef.current, FIELD_ORDER.filter((f) => allErrors[f]))
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, entryRoute: "internal" }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        webhook?: Result["webhook"];
        error?: string;
        fieldErrors?: FieldErrors;
      };
      if (res.status === 401) {
        router.replace("/admin/login?next=/intake");
        return;
      }
      if (!res.ok || !data.id) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        throw new Error(data.error || "Couldn't save the enquiry. Please try again.");
      }
      setResult({
        id: data.id,
        webhook: data.webhook ?? "skipped",
        name: `${answers.firstName} ${answers.lastName}`.trim(),
      });
      try {
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      dirty.current = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Couldn't save the enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return <IntakeSuccess result={result} onNext={reset} />;
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <Section number={1} title="Lead source" subtitle="How did this landlord hear about us?">
          <ChoiceGroup
            name="hearAboutUs"
            legend={<span className="sr-only">How did you hear about us?</span>}
            legendClassName="mb-0"
            options={HEAR_ABOUT_US_OPTIONS}
            columns="grid-cols-2 sm:grid-cols-4"
            dense
            value={answers.hearAboutUs}
            onChange={(v) => update("hearAboutUs", v)}
            error={errors.hearAboutUs}
          />
        </Section>

        <Section number={2} title="Landlord">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="firstName" label="First name" autoComplete="off" value={answers.firstName} onChange={(v) => update("firstName", v)} error={errors.firstName} />
            <TextField name="lastName" label="Last name" autoComplete="off" value={answers.lastName} onChange={(v) => update("lastName", v)} error={errors.lastName} />
            <TextField name="phone" label="Phone number" type="tel" inputMode="tel" autoComplete="off" placeholder="07123 456789" value={answers.phone} onChange={(v) => update("phone", v)} error={errors.phone} />
            <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="off" value={answers.email} onChange={(v) => update("email", v)} error={errors.email} />
          </div>
        </Section>

        <Section number={3} title="Property">
          <div className="grid gap-4 sm:grid-cols-6">
            <TextField wrapperClassName="sm:col-span-6" name="addressLine1" label="Address" autoComplete="off" placeholder="House number and street" value={answers.addressLine1} onChange={(v) => update("addressLine1", v)} error={errors.addressLine1} />
            <TextField wrapperClassName="sm:col-span-2" name="city" label="Town / city" autoComplete="off" value={answers.city} onChange={(v) => update("city", v)} error={errors.city} />
            <TextField wrapperClassName="sm:col-span-2" name="county" label="County" optional autoComplete="off" value={answers.county} onChange={(v) => update("county", v)} error={errors.county} />
            <TextField wrapperClassName="sm:col-span-2" name="postcode" label="Postcode" autoComplete="off" autoCapitalize="characters" value={answers.postcode} onChange={(v) => update("postcode", v.toUpperCase())} error={errors.postcode} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChoiceGroup name="propertyType" legend="Property type" options={PROPERTY_TYPE_OPTIONS} columns="grid-cols-3" dense value={answers.propertyType} onChange={(v) => update("propertyType", v)} error={errors.propertyType} />
            <ChoiceGroup name="bedrooms" legend="Bedrooms" options={BEDROOM_OPTIONS} columns="grid-cols-4" dense value={answers.bedrooms} onChange={(v) => update("bedrooms", v)} error={errors.bedrooms} />
          </div>
          <div className="mt-6">
            <ChoiceGroup name="condition" legend="What condition is the property in?" options={CONDITION_OPTIONS} columns="grid-cols-2 sm:grid-cols-4" dense value={answers.condition} onChange={(v) => update("condition", v)} error={errors.condition} />
          </div>
        </Section>

        <Section number={4} title="Current situation">
          <div className="space-y-6">
            <ChoiceGroup name="currentUse" legend="What is the property currently being used for?" options={CURRENT_USE_OPTIONS} columns="grid-cols-2 sm:grid-cols-5" dense value={answers.currentUse} onChange={(v) => update("currentUse", v)} error={errors.currentUse} />
            <ChoiceGroup name="furnished" legend="Is the property furnished?" options={FURNISHED_OPTIONS} columns="grid-cols-3" dense value={answers.furnished} onChange={(v) => update("furnished", v)} error={errors.furnished} />
            {needsFurnishingPlan(answers.furnished) && (
              <div className="animate-fade-up rounded-2xl bg-brand-50/60 p-4">
                <ChoiceGroup name="furnishingPlan" legend="Who will furnish it?" options={FURNISHING_PLAN_OPTIONS} columns="grid-cols-1 sm:grid-cols-3" dense value={answers.furnishingPlan} onChange={(v) => update("furnishingPlan", v)} error={errors.furnishingPlan} />
              </div>
            )}
            <div className="grid gap-6 xl:grid-cols-2">
              <ChoiceGroup name="parking" legend="Parking" options={PARKING_OPTIONS} columns="grid-cols-2" dense value={answers.parking} onChange={(v) => update("parking", v)} error={errors.parking} />
              <ChoiceGroup name="otherProperties" legend="Other properties?" options={OTHER_PROPERTIES_OPTIONS} columns="grid-cols-1 sm:grid-cols-3 xl:grid-cols-1" dense value={answers.otherProperties} onChange={(v) => update("otherProperties", v)} error={errors.otherProperties} />
            </div>
            <TextField name="listingUrl" label="Listing link" optional type="url" inputMode="url" autoComplete="off" placeholder="airbnb.co.uk/rooms/…" icon={<Link2 className="h-4 w-4" aria-hidden />} value={answers.listingUrl} onChange={(v) => update("listingUrl", v)} error={errors.listingUrl} />
          </div>
        </Section>

        <Section number={5} title="Goal & timing">
          <div className="space-y-6">
            <ChoiceGroup name="goal" legend="What's their main goal?" options={GOAL_OPTIONS} columns="grid-cols-1 sm:grid-cols-2" dense value={answers.goal} onChange={(v) => update("goal", v)} error={errors.goal} />
            <ChoiceGroup name="timeline" legend="How soon would they be ready to start?" options={TIMELINE_OPTIONS} columns="grid-cols-1 sm:grid-cols-2" dense value={answers.timeline} onChange={(v) => update("timeline", v)} error={errors.timeline} />
          </div>
        </Section>

        <Section number={6} title="Call notes" subtitle="Anything the team should know. Saved to the lead's notes.">
          <textarea
            value={answers.callNotes}
            onChange={(e) => update("callNotes", e.target.value)}
            rows={4}
            placeholder="Timeline, budget, decision makers, follow-up agreed…"
            className="block w-full rounded-xl border border-navy-100 bg-white px-3.5 py-3 text-base text-navy-900 placeholder:text-navy-200 transition hover:border-navy-200 focus:border-navy-900 focus:outline-none focus:ring-4 focus:ring-navy-900/8"
          />
          <div className="mt-4">
            <ConsentCheckbox tone="muted" checked={answers.partnerReferralConsent} onChange={(v) => update("partnerReferralConsent", v)}>
              Landlord is happy for us to pass the enquiry to a local management partner if it isn&apos;t a fit for Elevate.
            </ConsentCheckbox>
          </div>
        </Section>
      </div>

      {/* Sticky summary */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy-900">Completeness</p>
            <p className="text-sm tabular-nums text-muted">
              {required.length - remaining.length}/{required.length}
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy-50">
            <div
              className="h-full rounded-full bg-brand-500 transition-all duration-500"
              style={{ width: `${((required.length - remaining.length) / required.length) * 100}%` }}
            />
          </div>
          {remaining.length > 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Still to ask: {remaining.map((f) => FIELD_LABELS[f]).join(", ")}
            </p>
          ) : (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CircleCheck className="h-3.5 w-3.5" aria-hidden /> All required answers captured
            </p>
          )}

          {submitError && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-sm text-brand-700">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Saving…
              </>
            ) : (
              <>
                Log enquiry &amp; notify team <ArrowRight className="h-4 w-4" aria-hidden />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            Logged as <span className="font-medium text-navy-900">{username}</span> · creates the Dubsado project via Zapier
          </p>
        </div>

        <SlackPreview answers={answers} />
      </aside>
    </form>
  );
}

function Section({
  number,
  title,
  subtitle,
  children,
}: {
  number: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-medium text-white">
          {number}
        </span>
        <div>
          <h2 className="text-lg font-medium leading-7 text-navy-900">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Mirrors the team's current Slack message so staff can sanity-check before sending. */
function SlackPreview({ answers }: { answers: EnquiryAnswers }) {
  const name = `${answers.firstName} ${answers.lastName}`.trim();
  const address =
    answers.addressLine1 || answers.city || answers.postcode ? formatAddress(answers) : "";
  const rows: [string, string][] = [
    ["Name", name],
    ["Phone", answers.phone ? normalisePhone(answers.phone) : ""],
    ["Email", answers.email],
    ["Property location", address],
    ["Bedrooms", answers.bedrooms],
    ["Enquiry source", answers.hearAboutUs],
  ];

  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-navy-900/5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">Slack preview</p>
      <div className="mt-3 rounded-2xl border border-navy-50 bg-[#fbfbfb] p-4 font-[system-ui] text-[13px] leading-6 text-[#1d1c1d]">
        <p className="font-bold">📥 New Internal Landlord Enquiry</p>
        <div className="mt-2">
          {rows.map(([label, value]) => (
            <p key={label} className="break-words">
              <span className="font-bold">{label}:</span>{" "}
              {value ? value : <span className="text-[#bbb]">…</span>}
            </p>
          ))}
        </div>
        <p className="mt-2">
          📝 <span className="font-bold">Action required:</span> Open the Dubsado project, select the matching
          Project Source and complete the initial triage within 15 minutes.
        </p>
      </div>
    </div>
  );
}

function IntakeSuccess({ result, onNext }: { result: Result; onNext: () => void }) {
  const webhookCopy = {
    sent: { tone: "text-emerald-700 bg-emerald-50", text: "Sent to Zapier: Dubsado project and Slack message are on their way." },
    failed: { tone: "text-brand-700 bg-brand-50", text: "Saved, but Zapier didn't accept it. Resend it from the dashboard." },
    skipped: { tone: "text-amber-800 bg-amber-50", text: "Saved. Zapier isn't connected yet, so nothing was sent." },
  }[result.webhook];

  return (
    <div className="mx-auto max-w-xl animate-fade-up rounded-3xl bg-white p-8 text-center ring-1 ring-navy-900/5 sm:p-10">
      <span className="animate-pop mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white">
        <CircleCheck className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="mt-5 font-display font-medium tracking-tight text-4xl text-navy-900">Enquiry logged</h2>
      <p className="mt-2 text-muted">
        {result.name} · <span className="font-mono text-sm">{result.id}</span>
      </p>
      <p className={`mx-auto mt-6 rounded-2xl px-4 py-3 text-sm ${webhookCopy.tone}`}>{webhookCopy.text}</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-navy-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> Log another call
        </button>
        <Link
          href={`/admin?lead=${result.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-50"
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden /> Open in dashboard
        </Link>
      </div>
    </div>
  );
}
