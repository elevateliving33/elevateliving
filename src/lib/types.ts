import type { Attribution } from "./attribution";
import type { EntryRoute } from "./form-config";
import type { EnquiryAnswers } from "./enquiry-schema";

export type EnquiryStatus = "new" | "contacted" | "qualified" | "archived";

export type WebhookStatus = "sent" | "skipped" | "failed";

export interface WebhookDelivery {
  status: WebhookStatus;
  sentAt?: string;
  error?: string;
  attempts?: number;
}

export interface Enquiry extends EnquiryAnswers {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: EnquiryStatus;
  entryRoute: EntryRoute;
  /** Admin username who logged an internal (phone) enquiry. */
  takenBy: string;
  /** Team notes, editable in the dashboard. Seeded from call notes. */
  notes: string;
  webhook: WebhookDelivery;
  /** Website only: UTM tags / ad click IDs / landing page. */
  attribution: Attribution | null;
}

export interface CreateEnquiryInput {
  answers: EnquiryAnswers;
  entryRoute: EntryRoute;
  takenBy?: string;
  attribution?: Attribution | null;
}

// ---- Legacy: only used by the old, now-unused src/components/LandlordEnquiryForm.tsx ----

export type FormFieldType = "text" | "email" | "tel" | "number" | "select" | "textarea";

export interface FormFieldConfig {
  id: string;
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  width?: "full" | "half";
}

// ---- File storage (used by src/lib/storage.ts and /api/uploads) ----

export type StorageDriver = "local" | "s3";

export interface Attachment {
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  storage: StorageDriver;
  url: string;
}
