"use client";

import { Clock, MapPin, Sparkles } from "lucide-react";
import { CONDITION_OPTIONS, FLOW_STEPS } from "@/lib/form-config";
import { needsFurnishingPlan, type EnquiryAnswers } from "@/lib/enquiry-schema";
import { RoomIllustration, type Furnishing } from "./RoomIllustration";

export function illustrationState(answers: Pick<EnquiryAnswers, "condition" | "furnished" | "furnishingPlan">) {
  const index = CONDITION_OPTIONS.findIndex((o) => o.value === answers.condition);
  const furnishing: Furnishing =
    answers.furnished === "Unfurnished"
      ? "none"
      : answers.furnished === "Partly furnished"
        ? "partial"
        : "full";
  return {
    level: index === -1 ? 1 : index,
    hasCondition: index !== -1,
    furnishing,
    planned:
      needsFurnishingPlan(answers.furnished) &&
      answers.furnishingPlan === "Elevate to furnish end-to-end",
  };
}

const ROWS: { key: keyof EnquiryAnswers; label: string }[] = [
  { key: "propertyType", label: "Type" },
  { key: "bedrooms", label: "Bedrooms" },
  { key: "condition", label: "Condition" },
  { key: "furnished", label: "Furnishing" },
  { key: "currentUse", label: "Currently" },
  { key: "parking", label: "Parking" },
];

export function PropertyPreview({
  answers,
  stepIndex,
}: {
  answers: EnquiryAnswers;
  stepIndex: number;
}) {
  const room = illustrationState(answers);
  const progress = Math.round((stepIndex / FLOW_STEPS.length) * 100);
  const place = [answers.city, answers.postcode].filter(Boolean).join(" · ");
  const bedroomsLabel =
    answers.bedrooms === "Studio"
      ? "Studio"
      : answers.bedrooms
        ? `${answers.bedrooms} bed`
        : "";
  const headline =
    [bedroomsLabel, answers.propertyType && answers.propertyType !== "Other" ? answers.propertyType.toLowerCase() : ""]
      .filter(Boolean)
      .join(" ") || "Your property";

  return (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-xl shadow-navy-900/10 ring-1 ring-navy-900/5">
      <div className="relative bg-gradient-to-b from-navy-50 to-white px-5 pt-5">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.14em] text-muted">
          <span>Property profile</span>
          <span className="tabular-nums text-navy-900">{progress}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-navy-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all duration-700 ease-out"
            style={{ width: `${Math.max(progress, 4)}%` }}
          />
        </div>
        <div className="relative mt-4">
          <RoomIllustration
            level={room.level}
            furnishing={room.furnishing}
            planned={room.planned}
            className="w-full drop-shadow-sm"
            title="Live preview of your property's condition and furnishing"
          />
          {room.planned && (
            <span className="animate-pop absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-medium text-white shadow-lg shadow-brand-500/30">
              <Sparkles className="h-3 w-3" aria-hidden />
              Elevate furnish
            </span>
          )}
          {!room.hasCondition && (
            <span className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-white/90 px-3 py-1 text-xs text-muted shadow-sm backdrop-blur">
              Your answers shape this preview
            </span>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-4">
        <p className="font-serif text-2xl leading-tight text-navy-900 first-letter:uppercase">
          {headline}
        </p>
        <p className="mt-1 flex min-h-5 items-center gap-1.5 text-sm text-muted">
          {place || answers.addressLine1 ? (
            <>
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" aria-hidden />
              <span className="truncate">{place || answers.addressLine1}</span>
            </>
          ) : (
            "Location appears once you add your address"
          )}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-2">
          {ROWS.map(({ key, label }) => {
            const value = answers[key];
            const filled = typeof value === "string" && value !== "";
            return (
              <div
                key={key}
                className={`rounded-xl px-3 py-2 transition-colors duration-500 ${
                  filled ? "bg-navy-50" : "bg-linen/70"
                }`}
              >
                <dt className="text-[11px] uppercase tracking-wider text-muted">{label}</dt>
                <dd
                  className={`truncate text-sm font-medium ${filled ? "animate-fade-up text-navy-900" : "text-navy-200"}`}
                  key={filled ? String(value) : "empty"}
                >
                  {filled ? String(value) : "—"}
                </dd>
              </div>
            );
          })}
        </dl>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-navy-100 px-3 py-2.5 text-sm text-navy-800">
          <Clock className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
          Your income estimate, within 24 hours
        </div>
      </div>
    </div>
  );
}
