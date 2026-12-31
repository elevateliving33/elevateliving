"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  Hourglass,
  Info,
  KeyRound,
  Layers,
  Link2,
  LoaderCircle,
  Lock,
  Pencil,
  Phone,
  Rocket,
  RotateCcw,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import {
  BEDROOM_OPTIONS,
  CONDITION_OPTIONS,
  CURRENT_USE_OPTIONS,
  FLOW_STEPS,
  FURNISHED_OPTIONS,
  FURNISHING_PLAN_OPTIONS,
  GOAL_OPTIONS,
  OTHER_PROPERTIES_OPTIONS,
  PARKING_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  TIMELINE_OPTIONS,
  WHY_WE_ASK,
  type ChoiceOption,
  type FlowStepId,
} from "@/lib/form-config";
import {
  EMPTY_ANSWERS,
  formatAddress,
  needsFurnishingPlan,
  validateAnswers,
  type AnswerField,
  type EnquiryAnswers,
  type FieldErrors,
} from "@/lib/enquiry-schema";
import { captureAttribution, readAttribution } from "@/lib/attribution-client";
import { getConsent } from "@/lib/consent";
import { CONTACT } from "@/lib/site-content";
import { trackCustom, trackEvent } from "@/lib/pixel";
import { PropertyModel } from "@/components/model/PropertyModel";
import { ModelThumb } from "@/components/model/ModelThumb";
import { describeModel, modelStateFromAnswers, type ModelState } from "@/components/model/state";
import type { ThumbSpec } from "@/components/model/engine";
import { ChoiceGroup, ConsentCheckbox, TextField, focusFirstError } from "./controls";
import { EstimateSuccess } from "./EstimateSuccess";

const STORAGE_KEY = "elevate-estimate-v2";

const STEP_FIELDS: Record<FlowStepId, AnswerField[]> = {
  goal: ["goal"],
  condition: ["condition"],
  property: ["addressLine1", "city", "county", "postcode", "propertyType", "bedrooms"],
  details: ["parking", "otherProperties", "listingUrl"],
  situation: ["currentUse", "furnished", "furnishingPlan"],
  timeline: ["timeline"],
  contact: ["firstName", "lastName", "email", "phone"],
};

const STEP_COPY: Record<FlowStepId, { title: string; subtitle?: string }> = {
  goal: {
    title: "What's your main goal?",
    subtitle: "Pick the closest match. The whole form takes about 2 minutes.",
  },
  condition: {
    title: "What condition is your property in?",
    subtitle: "Compare the rooms, then pick the finish closest to yours.",
  },
  property: { title: "Tell us about your property" },
  details: { title: "A few more details" },
  situation: { title: "How is the property used?" },
  timeline: {
    title: "How soon would you be ready to start?",
    subtitle: "We'll use your timeframe to plan the next step with you.",
  },
  contact: {
    title: "Where should we send your estimate?",
    subtitle: "A member of our team will be in touch within 24 hours.",
  },
};

/** Single-question steps move on by themselves after a tap. */
const AUTO_ADVANCE: Partial<Record<FlowStepId, { field: AnswerField; options: ChoiceOption[] }>> = {
  goal: { field: "goal", options: GOAL_OPTIONS },
  timeline: { field: "timeline", options: TIMELINE_OPTIONS },
};

const GOAL_ICONS = [KeyRound, TrendingUp, ArrowLeftRight, Layers];
const TIMELINE_ICONS = [Rocket, CalendarDays, Hourglass, Search];
const PARKING_KIND: Record<string, ThumbSpec & { kind: "parking" }> = {
  "Street Parking": { kind: "parking", parking: "street" },
  "Private Parking": { kind: "parking", parking: "private" },
  Driveway: { kind: "parking", parking: "driveway" },
  "Paid Parking": { kind: "parking", parking: "paid" },
  "No Parking": { kind: "parking", parking: "none" },
};
const TYPE_KIND: Record<string, ModelState["type"]> = { House: "house", Apartment: "apartment", Other: "other" };
const FINISH_INDEX: Record<string, number> = { Basic: 0, Average: 1, Good: 2, Luxury: 3 };

/** The first step that still needs an answer, or the last step once everything before it is done. */
function firstOpenStep(answers: EnquiryAnswers): number {
  const last = FLOW_STEPS.length - 1;
  const open = FLOW_STEPS.findIndex((s) => Object.keys(validateAnswers(answers, "website", STEP_FIELDS[s.id])).length > 0);
  return open === -1 ? last : Math.min(open, last);
}

type Status = "idle" | "submitting" | "done";

interface SavedDraft {
  answers: EnquiryAnswers;
  stepIndex: number;
}

/**
 * Desktop geometry of the full-screen form, in viewport units: a compact
 * frame (--W x --FH) centred on the screen, the form (--form-w) on its left
 * and the model (--model-w) on its right, with the logo bar above it.
 * No container units here: containment on an ancestor would trap the
 * fixed-position layers inside it.
 */
const FRAME_VARS = {
  "--FH": "min(48rem, calc(100svh - 7.5rem))",
  "--form-w": "36rem",
  "--model-w": "min(calc(var(--FH) * 0.8), calc(100vw - 5rem - var(--form-w)))",
  "--W": "calc(var(--form-w) + var(--model-w))",
  "--fx": "calc((100vw - var(--W)) / 2)",
  "--fy": "calc((100svh - var(--FH)) / 2)",
} as CSSProperties;

const LG = "(min-width: 1024px)";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** How long the model takes to glide between the hero and the form. */
const MOVE_MS = 900;
/** How long the full-screen form takes to fade in or out. */
const FADE_MS = 450;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mostlyOnScreen(r: DOMRect) {
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  return visible > r.height * 0.5;
}

/**
 * FLIP: `el` has just been laid out in its new place. Starting from where it
 * was (`first`), glide it there, or fade it if the old place is off screen.
 * Transform and size only, so nothing around it moves.
 */
function glide(el: HTMLElement, first: DOMRect) {
  const last = el.getBoundingClientRect();
  const from = {
    transform: `translate(${first.left - last.left}px, ${first.top - last.top}px)`,
    width: `${first.width}px`,
    height: `${first.height}px`,
  };
  if (mostlyOnScreen(first) && mostlyOnScreen(last)) {
    el.animate([from, { transform: "translate(0px, 0px)", width: `${last.width}px`, height: `${last.height}px` }], {
      duration: MOVE_MS,
      easing: EASE,
    });
  } else if (mostlyOnScreen(last)) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
  } else if (mostlyOnScreen(first)) {
    // Leaving for a spot off screen: fade out where it was.
    el.animate([{ ...from, opacity: 1 }, { ...from, opacity: 0 }], { duration: FADE_MS * 0.7, easing: "ease-in" });
  }
}

interface Props {
  /** Hero copy shown beside the turning model before the form opens (eyebrow, heading, lead). */
  intro: ReactNode;
  /** Shown under the hero button (e.g. reassurance points). */
  introFooter?: ReactNode;
  /** The hero button's label before any answers are saved. */
  startLabel?: string;
}

/**
 * The hero and the 7-step estimate. First a headline and a button beside the
 * 3D property, turning slowly on the page. On desktop the button opens a
 * full-screen form: the page clears behind it, the copy slides away, a
 * compact frame appears in the middle of the screen with the form on its left,
 * and the same model glides into the panel on its right and zooms in on the
 * home ("Close" reverses it). On mobile the form opens in place under the
 * model. Every step fits the panel without scrolling from 1280x720 up.
 */
export function EstimateFlow({ intro, introFooter, startLabel = "Get my free estimate" }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [answers, setAnswers] = useState<EnquiryAnswers>(EMPTY_ANSWERS);
  const [preview, setPreview] = useState<Partial<EnquiryAnswers> | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const [showCounty, setShowCounty] = useState(false);
  /** Opened a step from the review at the end: "Save" goes straight back there. */
  const [editing, setEditing] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  /** Keeps the hero above the page while the full-screen form fades out. */
  const [raised, setRaised] = useState(false);
  const lowerTimer = useRef(0);
  const formRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [fade, setFade] = useState({ top: false, bottom: false });
  const answersRef = useRef(answers);
  const advanceTimer = useRef<number | null>(null);
  const hasInteracted = useRef(false);
  const started = useRef(false);

  const step = FLOW_STEPS[stepIndex];
  const isLast = stepIndex === FLOW_STEPS.length - 1;

  useEffect(() => captureAttribution(), []);

  // Restore a saved draft (after a refresh or coming back later).
  useEffect(() => {
    let draft: SavedDraft | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      draft = raw ? (JSON.parse(raw) as SavedDraft) : null;
    } catch {
      draft = null;
    }
    if (!draft?.answers) return;
    const restored = { ...EMPTY_ANSWERS, ...draft.answers };
    const hasProgress = Object.entries(restored).some(
      ([key, value]) => key !== "partnerReferralConsent" && value !== ""
    );
    if (!hasProgress) return;
    answersRef.current = restored;
    queueMicrotask(() => {
      setAnswers(restored);
      setStepIndex(Math.min(Math.max(draft.stepIndex ?? 0, 0), FLOW_STEPS.length - 1));
      setShowCounty(Boolean(restored.county));
      setResumed(true);
    });
  }, []);

  // Persist progress.
  useEffect(() => {
    if (status === "done" || !hasInteracted.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, stepIndex }));
    } catch {
      /* storage unavailable (private mode): progress just won't persist */
    }
  }, [answers, stepIndex, status]);

  useEffect(
    () => () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    },
    []
  );

  // Soft fades at the edges of the question area when there's more to scroll.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const measure = () => {
      const top = el.scrollTop > 4;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 4;
      setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (contentRef.current) ro.observe(contentRef.current);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [status]);

  const update = useCallback(<K extends AnswerField>(field: K, value: EnquiryAnswers[K]) => {
    hasInteracted.current = true;
    if (!started.current) {
      started.current = true;
      trackCustom("EstimateStarted");
    }
    const next = { ...answersRef.current, [field]: value };
    if (field === "furnished" && !needsFurnishingPlan(String(value))) next.furnishingPlan = "";
    answersRef.current = next;
    setAnswers(next);
    setPreview(null);
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const rest = { ...prev };
      delete rest[field];
      return rest;
    });
    setSubmitError(null);
  }, []);

  const goTo = useCallback((index: number, dir: "forward" | "back", edit = false) => {
    setEditing(edit);
    setDirection(dir);
    setStepIndex(index);
    setErrors({});
    setPreview(null);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      // Desktop: the questions scroll inside the panel, so start each step at the top.
      bodyRef.current?.scrollTo({ top: 0 });
      // Mobile: keep the step's question on screen (the form sits under the model).
      // Desktop: the full-screen form is fixed, so there's nothing to scroll.
      const form = formRef.current;
      if (!window.matchMedia(LG).matches && form && form.getBoundingClientRect().top < 0) {
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  /** Move the model to its new place (set by `change`) with a glide. */
  const moveModel = useCallback((change: () => void) => {
    const layer = modelRef.current;
    const first = layer?.getBoundingClientRect();
    flushSync(change);
    if (layer && first && window.matchMedia(LG).matches && !reducedMotion()) glide(layer, first);
  }, []);

  /** Hero -> form (full screen on desktop, in place on mobile). */
  const openForm = useCallback(() => {
    if (openRef.current) return;
    openRef.current = true;
    window.clearTimeout(lowerTimer.current);
    moveModel(() => {
      setRaised(true);
      setFormOpen(true);
    });
    if (!window.matchMedia(LG).matches) {
      const root = rootRef.current;
      const r = root?.getBoundingClientRect();
      if (root && r && (r.top < 0 || r.bottom > window.innerHeight)) root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [moveModel]);

  /** Full-screen form -> hero (desktop). Answers are kept. */
  const closeForm = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    moveModel(() => setFormOpen(false));
    startRef.current?.focus({ preventScroll: true });
    lowerTimer.current = window.setTimeout(() => setRaised(false), FADE_MS + 50);
  }, [moveModel]);

  useEffect(() => () => window.clearTimeout(lowerTimer.current), []);

  // Once the form is open (and no longer inert), take focus to its first question.
  useEffect(() => {
    if (formOpen) headingRef.current?.focus({ preventScroll: true });
  }, [formOpen]);

  // While the full-screen form is up (desktop), the page behind it neither
  // scrolls nor takes focus. The cookie banner stays usable.
  useEffect(() => {
    if (!formOpen) return;
    const mq = window.matchMedia(LG);
    let release: (() => void) | null = null;
    const lock = () => {
      const html = document.documentElement;
      const overflow = html.style.overflow;
      html.style.overflow = "hidden";
      const made: HTMLElement[] = [];
      for (let el: HTMLElement | null = rootRef.current; el && el.parentElement && el !== document.body; el = el.parentElement) {
        for (const sib of el.parentElement.children) {
          if (sib === el || !(sib instanceof HTMLElement) || sib.inert || sib.hasAttribute("data-overlay-keep")) continue;
          sib.inert = true;
          made.push(sib);
        }
      }
      return () => {
        html.style.overflow = overflow;
        for (const el of made) el.inert = false;
      };
    };
    const sync = () => {
      if (mq.matches && !release) release = lock();
      else if (!mq.matches && release) {
        release();
        release = null;
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      release?.();
    };
  }, [formOpen]);

  // "Start my estimate" links elsewhere on the page. Desktop: open the
  // full-screen form right there. Mobile: the link scrolls back up to the
  // hero and the form opens once the hero is in view.
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const inView = (r: DOMRectReadOnly) =>
      Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) >= Math.min(r.height, window.innerHeight) * 0.6;
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("[data-start-estimate]") : null;
      const stage = rootRef.current;
      if (!link || !stage || openRef.current) return;
      if (window.matchMedia(LG).matches) {
        e.preventDefault();
        openForm();
        return;
      }
      if (inView(stage.getBoundingClientRect())) {
        openForm();
        return;
      }
      io?.disconnect();
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting || !inView(entry.boundingClientRect)) return;
          io?.disconnect();
          io = null;
          openForm();
        },
        { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }
      );
      io.observe(stage);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      io?.disconnect();
    };
  }, [openForm]);

  const submit = useCallback(async () => {
    setStatus("submitting");
    setSubmitError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: answersRef.current,
          entryRoute: "website",
          website: honeypot,
          attribution: readAttribution(),
          marketingConsent: getConsent() === "granted",
          pageUrl: window.location.href,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
          const firstStep = FLOW_STEPS.findIndex((s) => STEP_FIELDS[s.id].some((f) => data.fieldErrors?.[f]));
          if (firstStep !== -1) goTo(firstStep, "back");
          setErrors(data.fieldErrors);
        }
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      const a = answersRef.current;
      trackEvent(
        "Lead",
        {
          content_name: "Airbnb management enquiry",
          content_category: a.goal,
          property_type: a.propertyType,
          bedrooms: a.bedrooms,
          start_timeline: a.timeline,
        },
        data.id
      );
      setSubmittedName(a.firstName);
      setStatus("done");
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      if (!window.matchMedia(LG).matches) {
        requestAnimationFrame(() => rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch (err) {
      setStatus("idle");
      setSubmitError(err instanceof Error ? err.message : "We couldn't send your details. Please try again.");
    }
  }, [goTo, honeypot]);

  const next = useCallback(() => {
    const current = answersRef.current;
    const fields = STEP_FIELDS[FLOW_STEPS[stepIndex].id];
    const stepErrors = validateAnswers(current, "website", fields);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      requestAnimationFrame(() => focusFirstError(formRef.current, fields.filter((f) => stepErrors[f])));
      return;
    }
    trackCustom("EstimateStep", { step: stepIndex + 1, step_name: FLOW_STEPS[stepIndex].id });
    if (stepIndex === FLOW_STEPS.length - 1) {
      void submit();
    } else {
      goTo(editing ? firstOpenStep(current) : stepIndex + 1, "forward");
    }
  }, [editing, goTo, stepIndex, submit]);

  const back = () => {
    if (stepIndex > 0) goTo(stepIndex - 1, "back");
  };

  const pickAndAdvance = (field: AnswerField, value: string) => {
    update(field, value);
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      next();
    }, 380);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    next();
  };

  // Number keys pick options on the single-question steps.
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    const auto = AUTO_ADVANCE[step.id];
    if (!auto || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement;
    if (target.tagName === "TEXTAREA" || (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "radio")) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= auto.options.length) {
      e.preventDefault();
      pickAndAdvance(auto.field, auto.options[n - 1].value);
    }
  };

  const startOver = () => {
    hasInteracted.current = false;
    answersRef.current = EMPTY_ANSWERS;
    setAnswers(EMPTY_ANSWERS);
    setResumed(false);
    setShowCounty(false);
    goTo(0, "back");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const previewOf = (field: AnswerField) => (value: string | null) =>
    setPreview(value === null ? null : { [field]: value });

  // What the model shows: the answers, plus whatever option is hovered.
  const shown = useMemo(() => (preview ? { ...answers, ...preview } : answers), [answers, preview]);
  // Before the form opens the hero shows the whole home from outside.
  const modelStep = status === "done" ? "done" : formOpen ? step.id : "goal";
  const modelState = useMemo(
    () => modelStateFromAnswers(shown, modelStep),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the fields the model uses
    [shown.goal, shown.condition, shown.propertyType, shown.bedrooms, shown.parking, shown.otherProperties, shown.currentUse, shown.furnished, shown.furnishingPlan, modelStep]
  );
  const caption = describeModel(shown);
  const reachable = useMemo(() => Math.max(stepIndex, firstOpenStep(answers)), [answers, stepIndex]);
  const finish = FINISH_INDEX[answers.condition] ?? 2;
  const emptyFurnishing = answers.furnished === "Unfurnished" ? "none" : "partial";

  const copy = STEP_COPY[step.id];

  const thumb = "h-[clamp(44px,7vh,72px)] w-full";

  const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

  const hasProgress = Object.entries(answers).some(([key, value]) => key !== "partnerReferralConsent" && value !== "");

  return (
    <div className="mx-auto w-full max-w-[90rem] lg:px-10 xl:px-14">
      <div
        ref={rootRef}
        style={FRAME_VARS}
        data-form-open={raised || undefined}
        className="relative isolate flex scroll-mt-20 flex-col lg:block lg:h-[var(--frame-h)]"
      >
        {/*
          Mobile: the card around the model and the form once it opens.
          -z-10: the model is moved first with `order`, which also paints it
          first, so the card must sit below everything explicitly.
        */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 rounded-[22px] bg-white shadow-[0_30px_80px_-28px_rgba(10,46,69,0.45)] ring-1 ring-navy-900/10 transition-opacity duration-500 sm:rounded-[26px] lg:hidden ${
            formOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Hero copy: slides away when the form opens. */}
        <div
          inert={formOpen}
          className={`relative flex flex-col justify-center px-2 pb-4 pt-6 duration-500 sm:px-4 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[46%] lg:p-0 lg:pr-8 ${ease} ${
            // Visibility transitions only on the way out, so the button can take focus back at once.
            formOpen ? "invisible -translate-x-10 opacity-0 transition-[opacity,translate,visibility] max-lg:hidden" : "transition-[opacity,translate]"
          }`}
        >
          {intro}
          <div className="mt-[clamp(1.75rem,5vh,3rem)] flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              ref={startRef}
              type="button"
              onClick={openForm}
              className="group inline-flex h-[3.75rem] min-w-[17.5rem] items-center justify-center gap-3 rounded-full bg-brand-500 pl-8 pr-2 text-[17px] font-bold text-white shadow-[0_18px_40px_-12px_rgba(211,53,110,0.6)] transition hover:bg-brand-600 max-sm:w-full"
            >
              {resumed || hasProgress ? "Continue my estimate" : startLabel}
              <span className="ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-600 transition group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" aria-hidden />
              </span>
            </button>
            <a
              href={CONTACT.phoneHref}
              className="inline-flex items-center gap-2 text-[15px] text-muted transition hover:text-navy-900 max-sm:mx-auto"
            >
              <Phone className="h-4 w-4" aria-hidden />
              or call <span className="font-semibold tabular-nums text-navy-900">{CONTACT.phone}</span>
            </a>
          </div>
          {introFooter}
        </div>

        {/*
          Desktop: the full-screen form. It covers the page (the hero section is
          raised above the header while it's up) and holds the logo bar, the
          compact frame and the form; the model glides in on top of it.
          Mobile: just the form, in the page under the model.
        */}
        <div
          role={formOpen ? "dialog" : undefined}
          aria-modal={formOpen || undefined}
          aria-label={formOpen ? "Your free income estimate" : undefined}
          inert={!formOpen}
          className={`relative lg:fixed lg:inset-0 lg:overflow-hidden lg:bg-ivory lg:duration-[450ms] ${
            // Visibility only transitions on the way out: on the way in it must
            // switch at once, or the first question can't take focus.
            formOpen ? "lg:opacity-100 lg:transition-opacity" : "max-lg:hidden lg:invisible lg:opacity-0 lg:transition-[opacity,visibility]"
          }`}
        >
          <div aria-hidden className="pointer-events-none absolute -left-48 top-1/3 h-[30rem] w-[30rem] rounded-full bg-brand-200/45 blur-3xl max-lg:hidden" />
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-navy-200/55 blur-3xl max-lg:hidden" />

          {/* Logo bar, lined up with the frame. */}
          <div className="absolute inset-x-0 top-0 flex h-[var(--fy)] items-end justify-between px-[var(--fx)] pb-[clamp(0.75rem,2.2vh,1.5rem)] max-lg:hidden">
            <Image src="/brand/elevate-logo.png" alt="Elevate Living Estates" width={1777} height={781} className="h-9 w-auto" />
            <button
              type="button"
              onClick={closeForm}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white/80 px-4 text-sm font-medium text-navy-900 shadow-sm ring-1 ring-navy-100 backdrop-blur transition hover:bg-white"
            >
              <X className="h-4 w-4" aria-hidden />
              Close
            </button>
          </div>

          {/* The frame. */}
          <div
            aria-hidden
            className={`absolute left-[var(--fx)] top-[var(--fy)] h-[var(--FH)] w-[var(--W)] rounded-[26px] bg-white shadow-[0_40px_90px_-30px_rgba(10,46,69,0.45)] ring-1 ring-navy-900/10 transition-[opacity,scale] duration-700 max-lg:hidden ${ease} ${
              formOpen ? "opacity-100" : "scale-[0.97] opacity-0"
            }`}
          />

          {/* The form: on the left of the frame, sliding in as the hero copy leaves. */}
          <div
            ref={formRef}
            className={`form-compact relative flex min-w-0 scroll-mt-16 flex-col overflow-clip rounded-b-[22px] transition-[opacity,translate] duration-700 sm:rounded-b-[26px] lg:absolute lg:left-[var(--fx)] lg:top-[var(--fy)] lg:h-[var(--FH)] lg:min-h-0 lg:w-[var(--form-w)] lg:rounded-none lg:rounded-l-[26px] ${ease} ${
              formOpen ? "lg:delay-150" : "opacity-0 lg:-translate-x-8"
            }`}
          >
            {status === "done" ? (
              <div className="flex-1 lg:min-h-0 lg:overflow-y-auto">
                <EstimateSuccess firstName={submittedName} />
              </div>
            ) : (
              <form onSubmit={onSubmit} onKeyDown={onKeyDown} noValidate className="flex flex-1 flex-col lg:min-h-0">
                {/* Honeypot (hidden from people, tempting to bots) */}
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </label>
                </div>

                {/* Progress */}
                <div className="relative z-20 shrink-0 px-4 pt-4 sm:px-8 sm:pt-5 compact:pt-3.5">
                  <div className="mx-auto max-w-[36rem]">
                    <div className="flex h-6 items-center justify-between gap-3 text-sm">
                      <p className="min-w-0 truncate tabular-nums text-muted">
                        <span className="font-semibold text-navy-900">Step {stepIndex + 1}</span> of {FLOW_STEPS.length}
                        <span className="max-sm:hidden">
                          <span className="mx-1.5 text-navy-200">/</span>
                          {step.label}
                        </span>
                      </p>
                      <div className="-mr-2 flex shrink-0 items-center">
                        {resumed && stepIndex > 0 && (
                          <button
                            type="button"
                            onClick={startOver}
                            title="We kept your answers from last time"
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-muted transition hover:bg-navy-50 hover:text-navy-900"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden />
                            Start over
                          </button>
                        )}
                        <WhyWeAsk key={step.id} text={WHY_WE_ASK[step.id]} />
                      </div>
                    </div>
                    <ProgressSteps current={stepIndex} reachable={reachable} onPick={(i) => goTo(i, i < stepIndex ? "back" : "forward")} />
                  </div>
                </div>

                {/* Questions: sized to fit the panel; scrolls inside it only on very short screens. */}
                <div className="relative flex flex-1 flex-col lg:min-h-0">
                  <div
                    ref={bodyRef}
                    className="flex-1 px-4 sm:px-8 lg:min-h-0 lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-contain"
                  >
                    <div ref={contentRef} className="mx-auto max-w-[36rem] pb-6 pt-5 lg:pb-3 compact:pb-1.5 lg:pt-[clamp(0.625rem,2vh,1.375rem)]">
                      <div key={step.id} className={direction === "forward" ? "animate-step-in" : "animate-step-back"}>
                        <h3
                          ref={headingRef}
                          tabIndex={-1}
                          className="text-[clamp(1.5rem,1.2rem+0.8vw,1.875rem)] leading-tight tracking-[-0.02em] text-navy-950 outline-none compact:text-[1.5rem]"
                        >
                          {copy.title}
                        </h3>
                        {copy.subtitle && (
                          <p className="mt-1.5 text-[15px] leading-snug text-muted compact:mt-1 compact:text-sm lg:[@media(max-height:740px)]:hidden">{copy.subtitle}</p>
                        )}

                        <div className="mt-5 space-y-5 lg:mt-[clamp(0.625rem,2.2vh,1.375rem)] lg:space-y-[clamp(0.625rem,2.2vh,1.375rem)]">
                          {step.id === "goal" && (
                            <ChoiceGroup
                              name="goal"
                              legend={<span className="sr-only">Your main goal</span>}
                              legendClassName="mb-0"
                              variant="icon"
                              showKeys
                              options={GOAL_OPTIONS}
                              value={answers.goal}
                              onChange={(v) => update("goal", v)}
                              onPointerPick={(v) => pickAndAdvance("goal", v)}
                              onPreview={previewOf("goal")}
                              error={errors.goal}
                              renderMedia={(_, i, selected) => <IconTile icon={GOAL_ICONS[i]} selected={selected} />}
                            />
                          )}

                          {step.id === "condition" && (
                            <ChoiceGroup
                              name="condition"
                              legend={<span className="sr-only">Property condition</span>}
                              legendClassName="mb-0"
                              variant="card"
                              columns="grid-cols-2"
                              options={CONDITION_OPTIONS}
                              value={answers.condition}
                              onChange={(v) => update("condition", v)}
                              onPreview={previewOf("condition")}
                              error={errors.condition}
                              renderMedia={(_, i) => (
                                <ModelThumb
                                  spec={{ kind: "room", finish: i, furnishing: "full", plan: "" }}
                                  size="h-[clamp(64px,13vh,132px)] w-full"
                                />
                              )}
                            />
                          )}

                          {step.id === "property" && (
                            <>
                              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-6">
                                <TextField
                                  errorInLabel
                                  wrapperClassName="sm:col-span-6"
                                  name="addressLine1"
                                  label="Street address"
                                  aside={
                                    !showCounty && (
                                      <button
                                        type="button"
                                        onClick={() => setShowCounty(true)}
                                        className="text-[13px] text-muted underline decoration-navy-100 underline-offset-2 transition hover:text-navy-900"
                                      >
                                        + Add county (optional)
                                      </button>
                                    )
                                  }
                                  placeholder="e.g. 10 High Street"
                                  autoComplete="address-line1"
                                  value={answers.addressLine1}
                                  onChange={(v) => update("addressLine1", v)}
                                  error={errors.addressLine1}
                                />
                                <TextField
                                  errorInLabel
                                  wrapperClassName="sm:col-span-3"
                                  name="city"
                                  label="Town or city"
                                  autoComplete="address-level2"
                                  value={answers.city}
                                  onChange={(v) => update("city", v)}
                                  error={errors.city}
                                />
                                <TextField
                                  errorInLabel
                                  wrapperClassName="sm:col-span-3"
                                  name="postcode"
                                  label="Postcode"
                                  autoComplete="postal-code"
                                  autoCapitalize="characters"
                                  placeholder="NN1 1AA"
                                  value={answers.postcode}
                                  onChange={(v) => update("postcode", v.toUpperCase())}
                                  error={errors.postcode}
                                />
                                {showCounty && (
                                  <TextField
                                  errorInLabel
                                    wrapperClassName="sm:col-span-6"
                                    name="county"
                                    label="County or region"
                                    optional
                                    autoComplete="address-level1"
                                    value={answers.county}
                                    onChange={(v) => update("county", v)}
                                    error={errors.county}
                                  />
                                )}
                              </div>
                              <ChoiceGroup
                                name="propertyType"
                                errorInLegend
                                legend="Property type"
                                variant="tile"
                                columns="grid-cols-3"
                                options={PROPERTY_TYPE_OPTIONS}
                                value={answers.propertyType}
                                onChange={(v) => update("propertyType", v)}
                                onPreview={previewOf("propertyType")}
                                error={errors.propertyType}
                                renderMedia={(o) => (
                                  <ModelThumb spec={{ kind: "type", type: TYPE_KIND[o.value] ?? "house" }} size={thumb} />
                                )}
                              />
                              <ChoiceGroup
                                name="bedrooms"
                                errorInLegend
                                legend="Bedrooms"
                                options={BEDROOM_OPTIONS}
                                columns="grid-cols-4 sm:grid-cols-8"
                                dense
                                value={answers.bedrooms}
                                onChange={(v) => update("bedrooms", v)}
                                onPreview={previewOf("bedrooms")}
                                error={errors.bedrooms}
                              />
                            </>
                          )}

                          {step.id === "details" && (
                            <>
                              <ChoiceGroup
                                name="parking"
                                errorInLegend
                                legend="Parking"
                                variant="tile"
                                hintLine
                                columns="grid-cols-3 sm:grid-cols-5"
                                options={PARKING_OPTIONS}
                                value={answers.parking}
                                onChange={(v) => update("parking", v)}
                                onPreview={previewOf("parking")}
                                error={errors.parking}
                                renderMedia={(o) => <ModelThumb spec={PARKING_KIND[o.value]} size={thumb} />}
                              />
                              <ChoiceGroup
                                name="otherProperties"
                                errorInLegend
                                legend="Do you have other properties?"
                                options={OTHER_PROPERTIES_OPTIONS}
                                columns="grid-cols-1 min-[440px]:grid-cols-3"
                                dense
                                value={answers.otherProperties}
                                onChange={(v) => update("otherProperties", v)}
                                onPreview={previewOf("otherProperties")}
                                error={errors.otherProperties}
                              />
                              <TextField
                                errorInLabel
                                name="listingUrl"
                                label="Share your listing link"
                                optional
                                type="url"
                                inputMode="url"
                                autoComplete="url"
                                placeholder="https://"
                                icon={<Link2 className="h-4 w-4" aria-hidden />}
                                value={answers.listingUrl}
                                onChange={(v) => update("listingUrl", v)}
                                error={errors.listingUrl}
                              />
                            </>
                          )}

                          {step.id === "situation" && (
                            <>
                              <ChoiceGroup
                                name="currentUse"
                                errorInLegend
                                legend="What is the property currently used for?"
                                options={CURRENT_USE_OPTIONS}
                                columns="grid-cols-2 sm:grid-cols-3"
                                dense
                                value={answers.currentUse}
                                onChange={(v) => update("currentUse", v)}
                                onPreview={previewOf("currentUse")}
                                error={errors.currentUse}
                              />
                              <ChoiceGroup
                                name="furnished"
                                errorInLegend
                                legend="Is the property furnished?"
                                options={FURNISHED_OPTIONS}
                                variant="tile"
                                columns="grid-cols-3"
                                value={answers.furnished}
                                onChange={(v) => update("furnished", v)}
                                onPreview={previewOf("furnished")}
                                error={errors.furnished}
                                renderMedia={(o) => (
                                  <ModelThumb
                                    size={thumb}
                                    spec={{
                                      kind: "room",
                                      finish,
                                      furnishing: o.value === "Unfurnished" ? "none" : o.value === "Partly furnished" ? "partial" : "full",
                                      plan: "",
                                    }}
                                  />
                                )}
                              />
                              {needsFurnishingPlan(answers.furnished) && (
                                <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-brand-50 to-linen p-3.5 ring-1 ring-brand-100 compact:p-2.5">
                                  <ChoiceGroup
                                    name="furnishingPlan"
                                    errorInLegend
                                    legend="Who will furnish it for guests?"
                                    options={FURNISHING_PLAN_OPTIONS}
                                    variant="card"
                                    indicator={false}
                                    optionHints={false}
                                    hintLine
                                    columns="grid-cols-1 sm:grid-cols-[1fr_1.4fr_1fr]"
                                    value={answers.furnishingPlan}
                                    onChange={(v) => update("furnishingPlan", v)}
                                    onPreview={previewOf("furnishingPlan")}
                                    error={errors.furnishingPlan}
                                    renderMedia={(o) => (
                                      // Desktop shows each plan on the big model as you hover, so the cards stay text-only there.
                                      <ModelThumb
                                        size={`${thumb} max-sm:hidden lg:hidden`}
                                        spec={{
                                          kind: "room",
                                          finish,
                                          furnishing: emptyFurnishing,
                                          plan:
                                            o.value === "Elevate to furnish end-to-end" ? "elevate" : o.value === "I'll furnish it myself" ? "self" : "",
                                        }}
                                      />
                                    )}
                                  />
                                </div>
                              )}
                            </>
                          )}

                          {step.id === "timeline" && (
                            <ChoiceGroup
                              name="timeline"
                              legend={<span className="sr-only">When you could start</span>}
                              legendClassName="mb-0"
                              variant="row"
                              showKeys
                              options={TIMELINE_OPTIONS}
                              value={answers.timeline}
                              onChange={(v) => update("timeline", v)}
                              onPointerPick={(v) => pickAndAdvance("timeline", v)}
                              error={errors.timeline}
                              renderMedia={(_, i, selected) => <IconTile icon={TIMELINE_ICONS[i]} selected={selected} />}
                            />
                          )}

                          {step.id === "contact" && (
                            <>
                              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                                <TextField
                                  errorInLabel
                                  name="firstName"
                                  label="First name"
                                  autoComplete="given-name"
                                  value={answers.firstName}
                                  onChange={(v) => update("firstName", v)}
                                  error={errors.firstName}
                                />
                                <TextField
                                  errorInLabel
                                  name="lastName"
                                  label="Last name"
                                  autoComplete="family-name"
                                  value={answers.lastName}
                                  onChange={(v) => update("lastName", v)}
                                  error={errors.lastName}
                                />
                                <TextField
                                  errorInLabel
                                  name="email"
                                  label="Email"
                                  type="email"
                                  inputMode="email"
                                  autoComplete="email"
                                  placeholder="you@example.com"
                                  value={answers.email}
                                  onChange={(v) => update("email", v)}
                                  error={errors.email}
                                />
                                <TextField
                                  errorInLabel
                                  name="phone"
                                  label="Phone number"
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  placeholder="07123 456789"
                                  value={answers.phone}
                                  onChange={(v) => update("phone", v)}
                                  error={errors.phone}
                                />
                              </div>
                              <ConsentCheckbox
                                checked={answers.partnerReferralConsent}
                                onChange={(v) => update("partnerReferralConsent", v)}
                              >
                                If my property isn&apos;t the right fit for Elevate Living Estates, I&apos;m happy for you to pass
                                my enquiry to another local management partner.
                              </ConsentCheckbox>
                              <ReviewAnswers answers={answers} onEdit={(i) => goTo(i, "back", true)} />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 top-0 hidden h-6 bg-gradient-to-b from-white to-transparent transition-opacity lg:block ${fade.top ? "opacity-100" : "opacity-0"}`}
                  />
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 bottom-0 hidden h-12 bg-gradient-to-t from-white to-transparent transition-opacity lg:block ${fade.bottom ? "opacity-100" : "opacity-0"}`}
                  />
                </div>

                {/* Navigation: pinned to the bottom of the panel (and of the screen on mobile). */}
                <div className="sticky bottom-0 z-10 shrink-0 border-t border-navy-100 bg-white/95 px-4 backdrop-blur sm:px-8 lg:static lg:bg-white">
                  <div className="mx-auto max-w-[36rem] py-3 lg:py-4 compact:py-2.5">
                    {isLast && (
                      <p className="mb-2.5 flex items-center justify-center gap-1.5 text-[13px] text-muted compact:mb-2">
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        Free, no obligation, no spam and no fixed contract.
                      </p>
                    )}
                    {submitError && (
                      <p role="alert" className="mb-2.5 rounded-xl bg-brand-50 px-3.5 py-2 text-[13px] text-brand-700">
                        {submitError}
                      </p>
                    )}
                    <div className="flex items-center gap-3">
                      {stepIndex > 0 ? (
                        <button
                          type="button"
                          onClick={back}
                          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full text-base font-medium text-navy-900 ring-1 ring-navy-200 transition hover:bg-navy-50 max-sm:w-12 sm:px-5 compact:h-10 compact:text-[15px]"
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden />
                          <span className="max-sm:sr-only">Back</span>
                        </button>
                      ) : null}
                      <p className="hidden min-w-0 flex-1 text-[13px] leading-snug text-muted lg:block">
                        {AUTO_ADVANCE[step.id] ? (
                          <span className="inline-flex items-center gap-1.5">
                            Press <kbd className="rounded border border-navy-100 bg-navy-50 px-1.5 font-sans">1</kbd>–
                            <kbd className="rounded border border-navy-100 bg-navy-50 px-1.5 font-sans">4</kbd> to choose
                          </span>
                        ) : null}
                      </p>
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="group ml-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-8 text-base font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70 max-sm:flex-1 compact:h-10 compact:px-6 compact:text-[15px]"
                      >
                        {status === "submitting" ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                            Sending…
                          </>
                        ) : (
                          <>
                            {isLast ? "Get my free estimate" : editing ? "Save and review" : "Continue"}
                            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
        </div>
        </div>

        {/*
          The 3D property: turning on the page in the hero, then the panel on
          the right of the frame (fixed, over the full-screen form). Opening and
          closing glide it between the two (see moveModel).
        */}
        <div
          ref={modelRef}
          className={`relative order-first overflow-hidden rounded-t-[22px] sm:rounded-t-[26px] ${
            formOpen
              ? "h-[clamp(150px,22svh,210px)] lg:fixed lg:left-[calc(var(--fx)_+_var(--form-w))] lg:top-[var(--fy)] lg:h-[var(--FH)] lg:w-[var(--model-w)] lg:rounded-none lg:rounded-r-[26px]"
              : "h-[clamp(210px,28svh,290px)] lg:absolute lg:inset-y-0 lg:left-[44%] lg:h-auto lg:w-[56%]"
          }`}
        >
          <PropertyModel
            state={modelState}
            caption={caption}
            showcase={!formOpen}
            className="h-full"
            badge={
              status === "done" ? (
                <span className="animate-pop rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-900 shadow-xl">
                  Enquiry received
                </span>
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}

function IconTile({ icon: Icon, selected }: { icon: typeof KeyRound; selected: boolean }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition compact:h-9 compact:w-9 ${
        selected ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-600 group-hover:bg-brand-100"
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </span>
  );
}

/** One segment per step. Every step that has been reached can be opened again. */
function ProgressSteps({ current, reachable, onPick }: { current: number; reachable: number; onPick: (index: number) => void }) {
  return (
    <ol aria-label="Steps" className="mt-1 flex gap-1.5">
      {FLOW_STEPS.map((s, i) => (
        <li key={s.id} className="flex-1">
          <button
            type="button"
            disabled={i > reachable || i === current}
            aria-current={i === current ? "step" : undefined}
            aria-label={`Step ${i + 1}: ${s.label}`}
            title={s.label}
            onClick={() => onPick(i)}
            className="group/step flex h-6 w-full items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <span
              className={`block h-1.5 w-full rounded-full transition-[background-color,height] duration-300 group-enabled/step:group-hover/step:h-2.5 ${
                i <= current ? "bg-brand-500" : i <= reachable ? "bg-brand-200" : "bg-navy-100"
              }`}
            />
          </button>
        </li>
      ))}
    </ol>
  );
}

/** "Why we ask" as a small popover, so it never takes space from the questions. */
function WhyWeAsk({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-brand-600 transition hover:bg-brand-50 hover:text-brand-700"
      >
        <Info className="h-3.5 w-3.5" aria-hidden />
        Why we ask
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,80vw)] animate-fade-in rounded-xl bg-navy-950 p-3.5 text-[13px] leading-relaxed text-white/90 shadow-xl"
      >
        {text}
      </div>
    </div>
  );
}

const REVIEW_GROUPS: { step: FlowStepId; label: string; fields: AnswerField[] }[] = [
  { step: "goal", label: "Goal", fields: ["goal"] },
  { step: "condition", label: "Condition", fields: ["condition"] },
  { step: "property", label: "Property", fields: ["propertyType", "bedrooms", "addressLine1"] },
  { step: "details", label: "Details", fields: ["parking", "otherProperties", "listingUrl"] },
  { step: "situation", label: "Use", fields: ["currentUse", "furnished", "furnishingPlan"] },
  { step: "timeline", label: "Start", fields: ["timeline"] },
];

function reviewValue(answers: EnquiryAnswers, field: AnswerField): string {
  const value = String(answers[field] ?? "");
  if (!value) return "";
  if (field === "addressLine1") return formatAddress(answers).replace(/, United Kingdom$/, "");
  if (field === "bedrooms") return value === "Studio" ? "Studio" : `${value} bedroom${value === "1" ? "" : "s"}`;
  if (field === "otherProperties") return `Other properties: ${value}`;
  if (field === "listingUrl") return "Listing link added";
  return value;
}

/** Every answer, grouped by step; selecting one opens that step and returns here afterwards. */
function ReviewAnswers({ answers, onEdit }: { answers: EnquiryAnswers; onEdit: (stepIndex: number) => void }) {
  const groups = REVIEW_GROUPS.map((g) => ({
    ...g,
    index: FLOW_STEPS.findIndex((s) => s.id === g.step),
    value: g.fields
      .map((f) => reviewValue(answers, f))
      .filter(Boolean)
      .join(" · "),
  })).filter((g) => g.value);

  return (
    <section aria-labelledby="review-title">
      <div className="mb-2 flex items-baseline justify-between gap-3 compact:mb-1">
        <h4 id="review-title" className="font-sans text-sm font-semibold text-navy-900 compact:text-[13px]">
          Check your answers
        </h4>
        <p className="text-[13px] text-muted">Select one to change it</p>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-2xl bg-navy-100 ring-1 ring-navy-100 sm:grid-cols-2">
        {groups.map((g) => (
          <li key={g.step} className="min-w-0 bg-white">
            <button
              type="button"
              onClick={() => onEdit(g.index)}
              title={g.value}
              aria-label={`Change ${g.label.toLowerCase()}: ${g.value}`}
              className="group flex w-full items-center gap-3 px-3.5 py-2 text-left transition hover:bg-brand-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-400 compact:py-1"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">{g.label}</span>
                <span className="block truncate text-sm font-medium text-navy-900 compact:text-[13px]">{g.value}</span>
              </span>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-navy-600 transition group-hover:text-brand-600" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
