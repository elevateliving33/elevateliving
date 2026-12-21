"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  ArrowRight,
  AlertCircle,
  Paperclip,
  X,
} from "lucide-react";
import type { Attachment, FormFieldConfig } from "@/lib/types";

interface LandlordEnquiryFormProps {
  fields: FormFieldConfig[];
  source?: string;
}

function buildInitialState(fields: FormFieldConfig[]): Record<string, string> {
  return fields.reduce<Record<string, string>>((acc, field) => {
    acc[field.name] = "";
    return acc;
  }, {});
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function LandlordEnquiryForm({
  fields,
  source = "landlord-landing-page",
}: LandlordEnquiryFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    buildInitialState(fields)
  );
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const uploaded: Attachment[] = [];
      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/uploads", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
        uploaded.push(data.attachment);
      }

      setAttachments((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeAttachment = (key: string) => {
    setAttachments((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          attachments,
          source,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setSubmittedId(data.enquiry?.id ?? "submitted");
      setValues(buildInitialState(fields));
      setAttachments([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit your enquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900">
          Enquiry Received
        </h3>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
          Thank you for getting in touch. Our landlord onboarding team has
          received your details and will respond within 1 business day.
        </p>
        <p className="mt-3 text-xs font-mono text-slate-500">
          Reference: {submittedId}
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const isFull = field.width === "full";
          const inputBase =
            "mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 transition";

          return (
            <div key={field.id} className={isFull ? "sm:col-span-2" : ""}>
              <label
                htmlFor={field.id}
                className="block text-sm font-medium text-slate-700"
              >
                {field.label}
                {field.required && (
                  <span className="ml-1 text-emerald-600">*</span>
                )}
              </label>

              {field.type === "select" ? (
                <select
                  id={field.id}
                  name={field.name}
                  required={field.required}
                  value={values[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={inputBase}
                >
                  <option value="" disabled>
                    Select an option...
                  </option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  id={field.id}
                  name={field.name}
                  rows={4}
                  required={field.required}
                  placeholder={field.placeholder}
                  value={values[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={inputBase}
                />
              ) : (
                <input
                  id={field.id}
                  name={field.name}
                  type={field.type}
                  required={field.required}
                  placeholder={field.placeholder}
                  value={values[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={inputBase}
                />
              )}
            </div>
          );
        })}

        {/* Optional Document / Photo Attachments */}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700">
            Property Documents or Photos (Optional)
          </label>
          <div className="mt-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4">
            <label className="flex cursor-pointer items-center justify-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900">
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  Uploading file...
                </>
              ) : (
                <>
                  <Paperclip className="h-4 w-4 text-emerald-600" />
                  <span>
                    Click to attach PDF, images, or portfolio spreadsheets (max
                    10 MB)
                  </span>
                </>
              )}
              <input
                type="file"
                multiple
                disabled={uploading}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {attachments.length > 0 && (
              <ul className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                {attachments.map((file) => (
                  <li
                    key={file.key}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs border border-slate-200"
                  >
                    <div className="truncate text-slate-700">
                      <span className="font-medium">{file.originalName}</span>
                      <span className="ml-2 text-slate-400">
                        ({formatBytes(file.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(file.key)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Remove ${file.originalName}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:opacity-60 transition cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting enquiry...
            </>
          ) : (
            <>
              Request Landlord Proposal
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="mt-2.5 text-center text-xs text-slate-500">
          No obligation. Your enquiry is logged directly in our landlord desk.
        </p>
      </div>
    </form>
  );
}
