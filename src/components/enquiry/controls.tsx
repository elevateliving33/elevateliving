"use client";

import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { CircleAlert, Check } from "lucide-react";
import type { ChoiceOption } from "@/lib/form-config";

const cx = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-700 compact:mt-1 compact:text-[13px]">
      <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/** A short form of a validation message, for when it sits on the label line. */
function shortError(message: string) {
  if (/^Please (enter your|choose an option)/.test(message)) return "Required";
  if (/^Please keep this under/.test(message)) return "Too long";
  const invalid = message.match(/^Please enter a valid (?:UK )?(\w+)/);
  if (invalid) return `Invalid ${invalid[1]}`;
  return message.replace(/^Please /, "").replace(/^\w/, (c) => c.toUpperCase());
}

/** Error shown on the label/legend line: takes no extra height. The full message is read out and shown on hover. */
function InlineError({ id, message, className }: { id?: string; message?: string; className?: string }) {
  if (!message) return null;
  return (
    <span id={id} title={message} className={cx("flex min-w-0 items-center gap-1 text-xs font-medium text-brand-700", className)}>
      <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span aria-hidden className="truncate">
        {shortError(message)}
      </span>
      <span className="sr-only">{message}</span>
    </span>
  );
}

interface ChoiceGroupProps {
  name: string;
  legend: ReactNode;
  options: ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  /** Fired only for pointer (mouse/touch) picks — used to auto-advance. */
  onPointerPick?: (value: string) => void;
  /** Mouse hover in/out — lets the 3D model preview an option. */
  onPreview?: (value: string | null) => void;
  error?: string;
  hint?: ReactNode;
  /**
   * "chip" = compact pills, "card" = tiles with media and a description,
   * "icon" = icon cards that become list rows on phones, "row" = full-width
   * list rows, "tile" = small picture tiles (name only).
   */
  variant?: "chip" | "card" | "icon" | "row" | "tile";
  columns?: string;
  showKeys?: boolean;
  renderMedia?: (option: ChoiceOption, index: number, selected: boolean) => ReactNode;
  legendClassName?: string;
  dense?: boolean;
  /** Show the tick on the chosen card, tile or row (default true). */
  indicator?: boolean;
  /** One line under the group describing the hovered (or chosen) option. Space is reserved, so nothing moves. */
  hintLine?: boolean;
  /** Show each option's hint inside it (default true). Pair `false` with `hintLine` to save space. */
  optionHints?: boolean;
  /** Show the error at the right of the legend line instead of below the options (needs a visible legend). */
  errorInLegend?: boolean;
}

/**
 * Radio group rendered as tappable chips, cards, rows or tiles. Uses native
 * radio inputs, so arrow keys, Tab and screen readers all behave as expected.
 */
export function ChoiceGroup({
  name,
  legend,
  options,
  value,
  onChange,
  onPointerPick,
  onPreview,
  error,
  hint,
  variant = "chip",
  columns,
  showKeys = false,
  renderMedia,
  legendClassName,
  dense = false,
  indicator = true,
  hintLine = false,
  optionHints = true,
  errorInLegend = false,
}: ChoiceGroupProps) {
  const errorId = useId();
  const pointerRef = useRef(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const described = options.find((o) => o.value === (hovered ?? value));
  const showIndicator = indicator && variant !== "chip";

  return (
    // min-w-0: a fieldset is otherwise as wide as its longest unwrapped line, which pushes options out of the panel.
    <fieldset aria-describedby={error && !errorInLegend ? errorId : undefined} data-field={name} className="min-w-0">
      <legend
        className={cx(
          "mb-2.5 text-[15px] font-semibold text-navy-900 compact:mb-1.5 compact:text-sm",
          errorInLegend && "flex w-full items-baseline justify-between gap-3",
          legendClassName
        )}
      >
        {errorInLegend ? (
          <>
            {/* The error is part of the legend, so it is read with the question and takes no extra height. */}
            <span>{legend}</span>
            <InlineError id={errorId} message={error} className="max-w-[55%] shrink-0 self-center" />
          </>
        ) : (
          legend
        )}
      </legend>
      {hint && <p className="-mt-1 mb-3 text-sm leading-snug text-muted compact:-mt-0.5 compact:mb-2 compact:text-[13px]">{hint}</p>}
      <div
        className={cx(
          "grid",
          variant === "tile" ? "gap-2 compact:gap-1.5" : "gap-2.5 compact:gap-2",
          columns ??
            (variant === "card" || variant === "icon" ? "grid-cols-1 sm:grid-cols-2" : variant === "row" ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-3")
        )}
        onPointerLeave={() => {
          setHovered(null);
          onPreview?.(null);
        }}
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              onPointerDown={() => {
                pointerRef.current = true;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setHovered(option.value);
                onPreview?.(option.value);
              }}
              title={variant === "tile" && option.hint ? option.hint : undefined}
              className={cx(
                "group relative flex cursor-pointer select-none rounded-2xl border transition-[border-color,background-color,box-shadow,transform] duration-200",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-400 has-[:focus-visible]:ring-offset-2",
                selected
                  ? variant === "chip"
                    ? "border-brand-500 bg-brand-500 shadow-[0_8px_18px_-10px_var(--color-brand-500)]"
                    : "border-brand-500 bg-brand-50 shadow-[0_0_0_1px_var(--color-brand-500)]"
                  : "border-navy-200 bg-white hover:border-brand-400 hover:bg-brand-50",
                !selected && (variant === "card" || variant === "tile" || variant === "icon") && "hover:-translate-y-0.5 hover:shadow-md hover:shadow-navy-900/5",
                error && !value && "border-brand-400",
                variant === "card" && "flex-col gap-2.5 p-2.5 text-left compact:gap-1.5 compact:p-2",
                variant === "icon" &&
                  "items-center gap-3.5 px-3.5 py-3 text-left sm:flex-col sm:items-start sm:gap-4 sm:p-4 compact:gap-2.5 compact:p-3",
                variant === "tile" && "flex-col items-stretch gap-1.5 p-1.5 pb-2 text-center compact:gap-1 compact:pb-1.5",
                variant === "row" && cx("items-center text-left", dense ? "gap-3 px-2.5 py-2" : "gap-3.5 px-4 py-3 compact:gap-3 compact:px-3 compact:py-2"),
                variant === "chip" && cx("items-center justify-center text-center", dense ? "min-h-11 px-2 py-2 compact:min-h-9 compact:px-1.5 compact:py-1.5" : "px-3.5 py-3 compact:px-3 compact:py-2")
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                onFocus={() => setHovered(null)}
                onClick={() => {
                  if (pointerRef.current) onPointerPick?.(option.value);
                  pointerRef.current = false;
                }}
                className="sr-only"
              />
              {variant !== "chip" && renderMedia?.(option, index, selected)}
              {variant === "tile" ? (
                <span className="block px-1 text-[13.5px] font-medium leading-tight text-navy-900 compact:text-[13px]">{option.value}</span>
              ) : (
                <span
                  className={cx(
                    "flex items-start gap-3",
                    variant === "chip" ? "items-center justify-center gap-0" : "min-w-0 flex-1",
                    variant === "card" && "px-1"
                  )}
                >
                  {variant === "chip" && renderMedia?.(option, index, selected)}
                  <span className={cx("min-w-0", variant !== "chip" && "flex-1")}>
                    <span
                      className={cx(
                        "block leading-snug",
                        variant === "chip" && selected ? "text-white" : "text-navy-900",
                        variant === "chip"
                          ? cx("font-medium", dense ? "text-[14.5px] compact:text-[13px]" : "text-[15px] compact:text-sm")
                          : "text-[15px] font-semibold sm:text-base compact:text-[15px]"
                      )}
                    >
                      {option.value}
                    </span>
                    {variant !== "chip" && optionHints && option.hint && (
                      <span className="mt-1 block text-[13.5px] leading-snug text-muted sm:text-sm compact:mt-0.5 compact:text-[13px]">{option.hint}</span>
                    )}
                  </span>
                </span>
              )}
              {showIndicator && <Marker variant={variant} selected={selected} shortcut={showKeys ? index + 1 : undefined} />}
            </label>
          );
        })}
      </div>
      {hintLine && (
        <p aria-hidden className="mt-2 h-5 truncate text-[13px] leading-5 text-muted compact:mt-1.5">
          {described?.hint}
        </p>
      )}
      {!errorInLegend && <FieldError id={errorId} message={error} />}
    </fieldset>
  );
}

/** A tick on the chosen option. Before that: its number key on larger screens, or an empty circle on list rows. */
function Marker({ variant, selected, shortcut }: { variant: "card" | "icon" | "row" | "tile" | "chip"; selected: boolean; shortcut?: number }) {
  const place =
    variant === "row" ? "" : variant === "icon" ? "sm:absolute sm:right-3.5 sm:top-3.5" : "absolute right-2 top-2";
  if (selected) {
    return (
      <span aria-hidden className={cx("flex h-6 w-6 shrink-0 animate-pop items-center justify-center rounded-full bg-brand-500 text-white shadow-sm", place)}>
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  const circle = "h-6 w-6 shrink-0 rounded-full border-2 border-navy-200 bg-white transition group-hover:border-brand-400";
  return (
    <>
      {(variant === "row" || variant === "icon") && <span aria-hidden className={cx(circle, place, shortcut !== undefined && "sm:hidden")} />}
      {shortcut !== undefined && (
        <kbd
          aria-hidden
          className={cx("hidden h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-50 font-sans text-xs font-medium tabular-nums text-muted ring-1 ring-navy-100 sm:flex", place)}
        >
          {shortcut}
        </kbd>
      )}
    </>
  );
}

interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  icon?: ReactNode;
  wrapperClassName?: string;
  /** Extra content at the right of the label row (e.g. a small toggle). */
  aside?: ReactNode;
  /** Show the error at the right of the label line instead of below the input. */
  errorInLabel?: boolean;
}

export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  optional,
  icon,
  name,
  wrapperClassName,
  className,
  aside,
  errorInLabel = false,
  ...rest
}: TextFieldProps) {
  const id = useId();
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClassName} data-field={name}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 compact:mb-1">
        <label htmlFor={id} className="flex flex-1 items-baseline justify-between gap-3 text-sm font-semibold text-navy-900 compact:text-[13px]">
          <span>{label}</span>
          {optional && <span className="text-xs font-normal text-muted">Optional</span>}
        </label>
        {errorInLabel && error ? <InlineError id={`${id}-error`} message={error} className="shrink" /> : aside}
      </div>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-600">
            {icon}
          </span>
        )}
        <input
          id={id}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cx(
            "block h-12 w-full rounded-xl border bg-white text-base text-navy-900 placeholder:text-[#6b7d8c] transition compact:h-10 compact:text-[15px]",
            "focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10",
            icon ? "pl-10 pr-3.5" : "px-3.5",
            error ? "border-brand-500 bg-brand-50/50" : "border-navy-200 hover:border-navy-600/50",
            className
          )}
          {...rest}
        />
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {!errorInLabel && <FieldError id={`${id}-error`} message={error} />}
    </div>
  );
}

export function ConsentCheckbox({
  checked,
  onChange,
  children,
  tone = "light",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  tone?: "light" | "muted";
}) {
  return (
    <label
      className={cx(
        "flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-400 compact:gap-2.5 compact:rounded-xl compact:px-3 compact:py-2",
        checked ? "border-brand-500 bg-brand-50" : "border-navy-200 bg-white hover:border-navy-600/50",
        tone === "muted" && !checked && "bg-linen/60"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cx(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
          checked ? "border-brand-500 bg-brand-500 text-white" : "border-navy-200 bg-white text-transparent"
        )}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
      <span className="text-sm leading-normal text-navy-800 compact:text-[13px] compact:leading-snug">{children}</span>
    </label>
  );
}

/** Focus + scroll to the first field with an error (by data-field name). */
export function focusFirstError(container: HTMLElement | null, fields: string[]) {
  if (!container) return;
  for (const field of fields) {
    const el = container.querySelector<HTMLElement>(`[data-field="${field}"]`);
    if (!el) continue;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = el.querySelector<HTMLInputElement>("input:not([type=hidden]), textarea");
    input?.focus({ preventScroll: true });
    return;
  }
}
