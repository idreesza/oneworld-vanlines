// Sends a public form submission to the single serverless endpoint
// (/api/send, see api/send.ts at the repo root), which emails it to the team.
import { useMutation } from "@tanstack/react-query";

export type FormFieldValue = string | number | boolean | null | undefined | FormFieldValue[] | { [key: string]: FormFieldValue };

export interface FormAttachment {
  filename: string;
  // data: URL (e.g. a drawn signature from a canvas)
  dataUrl: string;
}

export interface FormSubmission {
  formType: "contact" | "city_quote" | "hero_quote" | "calculator" | "paperwork" | "bill_of_lading";
  // Human-readable form name used in the email subject, e.g. "Contact form"
  formLabel: string;
  name: string;
  email?: string;
  phone?: string;
  fields: Record<string, FormFieldValue>;
  attachments?: FormAttachment[];
  // Value of the hidden honeypot input (must be empty for real visitors)
  website?: string;
}

export async function sendForm(submission: FormSubmission): Promise<void> {
  const res = await fetch(`${import.meta.env.BASE_URL}api/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...submission, page: window.location.pathname }),
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // non-JSON error body
    }
    throw new Error(message);
  }
}

export function useSendForm() {
  return useMutation<void, Error, FormSubmission>({ mutationFn: sendForm });
}

// True when a string is an image data: URL (drawn signatures).
export function isDataUrl(v: unknown): v is string {
  return typeof v === "string" && v.startsWith("data:image/");
}

// Converts the paperwork pages' payload (customer fields, nested form data and
// drawn or typed signatures) into a form submission. Drawn signatures are
// image data: URLs; they are sent as email attachments and replaced in the
// field list by a note naming the attachment.
export function paperworkSubmission(
  payload: Record<string, unknown> & {
    formType: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  },
  formLabel: string,
  honeypot: string,
): FormSubmission {
  const attachments: FormAttachment[] = [];
  const strip = (value: unknown, label: string): FormFieldValue => {
    if (isDataUrl(value)) {
      const ext = value.slice("data:image/".length).split(/[;,]/)[0] || "png";
      const filename = `${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${ext}`;
      attachments.push({ filename, dataUrl: value });
      return `[drawn signature attached: ${filename}]`;
    }
    if (Array.isArray(value)) return value.map((v, i) => strip(v, `${label}-${i + 1}`));
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, strip(v, k)]));
    }
    return value as FormFieldValue;
  };
  const { formType: _formType, customerName, customerEmail, customerPhone, ...rest } = payload;
  return {
    formType: payload.formType === "bill_of_lading" ? "bill_of_lading" : "paperwork",
    formLabel,
    name: customerName,
    email: customerEmail,
    phone: customerPhone,
    website: honeypot,
    fields: { paperworkType: payload.formType, ...(strip(rest, "form") as Record<string, FormFieldValue>) },
    attachments,
  };
}
