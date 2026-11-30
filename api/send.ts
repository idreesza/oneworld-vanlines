// Vercel serverless function: POST /api/send
//
// Receives every public form on the site (quote forms, contact form, the
// calculator and the paperwork / bill of lading forms), validates it, and
// emails it to the team through the Resend REST API. Nothing is stored.
//
// Environment variables (set in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY  Resend API key
//   NOTIFY_TO       where submissions go; comma-separated for several addresses
//   NOTIFY_FROM     sender, on a domain verified in Resend,
//                   e.g. "One World Van Lines <quotes@oneworldvanlines.net>"
//   NOTIFY_CC       optional; comma-separated CC addresses
//
// If the visitor gave an email address, they also get a short confirmation.
// A hidden "website" field acts as a spam trap: if it is filled in, the
// request is accepted (so bots see success) but nothing is sent.

const MAX_BODY_BYTES = 3_500_000; // under Vercel's 4.5 MB request limit
const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = 1_000_000;
const MAX_STRING = 5_000;
const MAX_FIELDS = 400;
const MAX_DEPTH = 5;

const COMPANY_PHONE = "(254) 435-5877";

const FORM_TYPES = {
  contact: "Contact form",
  city_quote: "City page quote",
  hero_quote: "Homepage quote",
  calculator: "Moving calculator",
  paperwork: "Paperwork",
  bill_of_lading: "Bill of Lading",
} as const;
type FormType = keyof typeof FORM_TYPES;

type FieldValue = string | number | boolean | null | FieldValue[] | { [key: string]: FieldValue };

interface Attachment {
  filename: string;
  content: string; // base64
  contentType: string;
}

interface Submission {
  formType: FormType;
  formLabel: string;
  name: string;
  email: string | null;
  phone: string | null;
  page: string | null;
  fields: Record<string, FieldValue>;
  attachments: Attachment[];
}

class ValidationError extends Error {}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function oneLine(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>(),;:"\[\]]+@[^\s@<>(),;:"\[\]]+\.[^\s@<>(),;:"\[\]]{2,}$/;

function cleanFields(value: unknown, depth: number, counter: { n: number }): FieldValue {
  if (++counter.n > MAX_FIELDS) throw new ValidationError("Too many fields");
  if (value === null || value === undefined) return null;
  if (typeof value === "string") {
    if (value.length > MAX_STRING) throw new ValidationError("A field is too long");
    return value;
  }
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return value;
  if (depth >= MAX_DEPTH) throw new ValidationError("Fields are nested too deeply");
  if (Array.isArray(value)) return value.map((v) => cleanFields(v, depth + 1, counter));
  if (typeof value === "object") {
    const out: Record<string, FieldValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[oneLine(k, 100)] = cleanFields(v, depth + 1, counter);
    }
    return out;
  }
  throw new ValidationError("Unsupported field value");
}

function parseAttachments(value: unknown): Attachment[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new ValidationError("Invalid attachments");
  if (value.length > MAX_ATTACHMENTS) throw new ValidationError("Too many attachments");
  return value.map((a, i) => {
    const dataUrl = typeof a?.dataUrl === "string" ? a.dataUrl : "";
    const m = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!m) throw new ValidationError("Attachments must be PNG or JPEG images");
    const bytes = Math.floor((m[2].length * 3) / 4);
    if (bytes > MAX_ATTACHMENT_BYTES) throw new ValidationError("An attachment is too large");
    const ext = m[1] === "image/png" ? "png" : "jpg";
    const base = oneLine(a?.filename, 80).replace(/\.[a-z0-9]+$/i, "").replace(/[^a-z0-9_-]+/gi, "-") || `attachment-${i + 1}`;
    return { filename: `${base}.${ext}`, content: m[2], contentType: m[1] };
  });
}

function validate(body: Record<string, unknown>): Submission {
  const formType = body.formType;
  if (typeof formType !== "string" || !(formType in FORM_TYPES)) {
    throw new ValidationError("Unknown form");
  }
  const name = oneLine(body.name, 200);
  if (name.length < 2) throw new ValidationError("Please enter your name");

  const emailRaw = oneLine(body.email, 254);
  if (emailRaw && !EMAIL_RE.test(emailRaw)) throw new ValidationError("Please enter a valid email address");

  const phoneRaw = oneLine(body.phone, 40);
  if (phoneRaw && phoneRaw.replace(/\D/g, "").length < 7) throw new ValidationError("Please enter a valid phone number");

  if (!emailRaw && !phoneRaw) throw new ValidationError("Please enter a phone number or email address");

  if (body.fields !== undefined && (typeof body.fields !== "object" || body.fields === null || Array.isArray(body.fields))) {
    throw new ValidationError("Invalid fields");
  }
  const fields = cleanFields(body.fields ?? {}, 0, { n: 0 }) as Record<string, FieldValue>;

  return {
    formType: formType as FormType,
    formLabel: oneLine(body.formLabel, 80) || FORM_TYPES[formType as FormType],
    name,
    email: emailRaw || null,
    phone: phoneRaw || null,
    page: oneLine(body.page, 300) || null,
    fields,
    attachments: parseAttachments(body.attachments),
  };
}

// ── Email rendering ──

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// "moveFromZip" / "move_from_zip" -> "Move from zip"
function labelFor(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function isEmpty(v: FieldValue): boolean {
  return v === null || v === "" || (Array.isArray(v) && v.length === 0) ||
    (typeof v === "object" && v !== null && !Array.isArray(v) && Object.keys(v).length === 0);
}

function valueText(v: FieldValue, indent = ""): string {
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number" || typeof v === "string") return String(v);
  if (Array.isArray(v)) {
    return v.every((x) => typeof x !== "object" || x === null)
      ? v.map((x) => valueText(x)).join(", ")
      : v.map((x, i) => `\n${indent}  ${i + 1}. ${valueText(x, indent + "  ")}`).join("");
  }
  return Object.entries(v)
    .filter(([, x]) => !isEmpty(x))
    .map(([k, x]) => `\n${indent}  ${labelFor(k)}: ${valueText(x, indent + "  ")}`)
    .join("");
}

function valueHtml(v: FieldValue): string {
  if (v === null) return "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number") return escapeHtml(String(v));
  if (typeof v === "string") return escapeHtml(v).replace(/\n/g, "<br>");
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x !== "object" || x === null)) return v.map(valueHtml).join("<br>");
    return `<ol style="margin:0;padding-left:18px">${v.map((x) => `<li>${valueHtml(x)}</li>`).join("")}</ol>`;
  }
  return fieldsTableHtml(v, true);
}

function fieldsTableHtml(fields: Record<string, FieldValue>, nested = false): string {
  const rows = Object.entries(fields)
    .filter(([, v]) => !isEmpty(v))
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#555;vertical-align:top;white-space:nowrap">${escapeHtml(labelFor(k))}</td>` +
        `<td style="padding:6px 0;vertical-align:top">${valueHtml(v)}</td></tr>`,
    )
    .join("");
  return `<table style="border-collapse:collapse;font-size:14px${nested ? "" : ";width:100%"}">${rows}</table>`;
}

function fieldsText(fields: Record<string, FieldValue>): string {
  return Object.entries(fields)
    .filter(([, v]) => !isEmpty(v))
    .map(([k, v]) => `${labelFor(k)}: ${valueText(v)}`)
    .join("\n");
}

function teamEmail(s: Submission): { subject: string; html: string; text: string } {
  const contact: Record<string, FieldValue> = { name: s.name, phone: s.phone, email: s.email };
  const subject = `New ${s.formLabel}: ${s.name}`.slice(0, 200);
  const html =
    `<div style="font-family:Arial,sans-serif;color:#111;max-width:640px">` +
    `<h2 style="margin:0 0 12px">${escapeHtml(s.formLabel)}</h2>` +
    fieldsTableHtml(contact) +
    `<hr style="border:none;border-top:1px solid #ddd;margin:16px 0">` +
    fieldsTableHtml(s.fields) +
    (s.attachments.length ? `<p style="font-size:13px;color:#555">Attachments: ${s.attachments.map((a) => escapeHtml(a.filename)).join(", ")}</p>` : "") +
    (s.page ? `<p style="font-size:12px;color:#888">Sent from ${escapeHtml(s.page)}</p>` : "") +
    `</div>`;
  const text =
    `${s.formLabel}\n\n${fieldsText(contact)}\n\n${fieldsText(s.fields)}` +
    (s.page ? `\n\nSent from ${s.page}` : "");
  return { subject, html, text };
}

function visitorEmail(s: Submission): { subject: string; html: string; text: string } {
  const isPaperwork = s.formType === "paperwork" || s.formType === "bill_of_lading";
  const firstName = s.name.split(" ")[0];
  const intro = isPaperwork
    ? `We received your ${s.formLabel}. A copy of what you submitted is below.`
    : "Thanks for contacting One World Van Lines. We received your request and a moving coordinator will get back to you shortly.";
  const subject = isPaperwork
    ? `Your ${s.formLabel} was received — One World Van Lines`
    : "We received your request — One World Van Lines";
  const html =
    `<div style="font-family:Arial,sans-serif;color:#111;max-width:640px">` +
    `<p>Hi ${escapeHtml(firstName)},</p><p>${escapeHtml(intro)}</p>` +
    (isPaperwork ? fieldsTableHtml(s.fields) : "") +
    `<p>If you need anything sooner, call or text us at <a href="tel:+12544355877">${COMPANY_PHONE}</a>.</p>` +
    `<p>One World Van Lines<br>Carrollton, TX</p></div>`;
  const text =
    `Hi ${firstName},\n\n${intro}\n\n` +
    (isPaperwork ? `${fieldsText(s.fields)}\n\n` : "") +
    `If you need anything sooner, call or text us at ${COMPANY_PHONE}.\n\nOne World Van Lines\nCarrollton, TX`;
  return { subject, html, text };
}

// ── Resend ──

function addressList(v: string | undefined): string[] {
  return (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

async function sendViaResend(apiKey: string, payload: Record<string, unknown>): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 500)}`);
  }
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = addressList(process.env.NOTIFY_TO);
  const from = process.env.NOTIFY_FROM?.trim();
  const cc = addressList(process.env.NOTIFY_CC);
  if (!apiKey || to.length === 0 || !from) {
    console.error("send: RESEND_API_KEY, NOTIFY_TO and NOTIFY_FROM must all be set");
    return json(500, { error: `Our form is temporarily unavailable. Please call ${COMPANY_PHONE}.` });
  }

  if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
    return json(415, { error: "Expected JSON" });
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return json(413, { error: "Submission is too large" });

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json(400, { error: "Could not read the request" });
  }
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: "Submission is too large" });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "Invalid JSON" });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return json(400, { error: "Invalid submission" });
  }
  const record = body as Record<string, unknown>;

  // Honeypot: real visitors never see or fill this field.
  if (typeof record.website === "string" && record.website.trim() !== "") {
    return json(200, { ok: true });
  }

  let submission: Submission;
  try {
    submission = validate(record);
  } catch (err) {
    if (err instanceof ValidationError) return json(400, { error: err.message });
    throw err;
  }

  const team = teamEmail(submission);
  try {
    await sendViaResend(apiKey, {
      from,
      to,
      ...(cc.length ? { cc } : {}),
      ...(submission.email ? { reply_to: submission.email } : {}),
      subject: team.subject,
      html: team.html,
      text: team.text,
      ...(submission.attachments.length
        ? {
            attachments: submission.attachments.map((a) => ({
              filename: a.filename,
              content: a.content,
              content_type: a.contentType,
            })),
          }
        : {}),
    });
  } catch (err) {
    console.error("send: team notification failed", err);
    return json(502, { error: `We couldn't send your form. Please try again or call ${COMPANY_PHONE}.` });
  }

  // The team already has the submission; a failed confirmation is only logged.
  if (submission.email) {
    const visitor = visitorEmail(submission);
    try {
      await sendViaResend(apiKey, {
        from,
        to: [submission.email],
        reply_to: to[0],
        subject: visitor.subject,
        html: visitor.html,
        text: visitor.text,
      });
    } catch (err) {
      console.error("send: visitor confirmation failed", err);
    }
  }

  return json(200, { ok: true });
}
