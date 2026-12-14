import { after, NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { contactSchema } from "@/lib/contact";
import { whatsappMessage } from "@/lib/site";
import { rateLimit } from "@/lib/rate-limit";
import { metaCapiEnabled, sendMetaLead } from "@/lib/meta-capi";

/** Sent alongside the form by the browser: lead event ID, cookie consent and the ad source. */
const trackingSchema = z
  .object({
    eventId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
    consent: z.boolean(),
    source: z.record(z.string(), z.string().max(300)).optional().default({}),
  })
  .partial()
  .optional();

const SOURCE_LABELS: Record<string, string> = {
  utm_source: "Source",
  utm_medium: "Medium",
  utm_campaign: "Campaign",
  utm_term: "Keyword",
  utm_content: "Ad",
  gclid: "Google Ads click",
  gbraid: "Google Ads click (app)",
  wbraid: "Google Ads click (web-to-app)",
  fbclid: "Meta ad click",
  landing: "Landing page",
  referrer: "Came from",
};

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many messages from this connection. Please wait a few minutes, or use WhatsApp." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "The request was not valid." }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked so bots learn nothing, but send nothing.
  if (json && typeof json === "object" && typeof (json as { website?: unknown }).website === "string" && (json as { website: string }).website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fields[k] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields }, { status: 422 });
  }
  const d = parsed.data;
  const t = trackingSchema.safeParse((json as { tracking?: unknown }).tracking);
  const track = t.success ? (t.data ?? {}) : {};
  const sourceRows: [string, string][] = Object.entries(track.source ?? {})
    .filter(([k]) => k in SOURCE_LABELS)
    .map(([k, v]) => [SOURCE_LABELS[k], v]);
  if (!sourceRows.some(([k]) => k === "Source" || k === "Google Ads click" || k === "Meta ad click" || k === "Came from")) {
    sourceRows.unshift(["Source", "Direct or unknown"]);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_EMAIL is not set.");
    return NextResponse.json(
      { ok: false, error: "The contact form is not set up yet. Please message me on WhatsApp or by email instead." },
      { status: 503 },
    );
  }

  const isEmail = z.email().safeParse(d.reply).success;
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Reply to", d.reply],
    ["Business", d.business || "Not given"],
    ["Needs", d.need],
    ["Message", d.message || "None"],
    ...sourceRows,
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nWhatsApp draft:\n${whatsappMessage(d)}`;
  const html =
    `<h2 style="font-family:sans-serif">New enquiry from ${escape(d.name)}</h2><table style="font-family:sans-serif;font-size:15px">` +
    rows
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${k}</td><td style="white-space:pre-wrap">${escape(v)}</td></tr>`)
      .join("") +
    "</table>";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [to],
      subject: `New enquiry: ${d.need} from ${d.name}`.slice(0, 140),
      text,
      html,
      ...(isEmail ? { replyTo: d.reply } : {}),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[contact] Resend failed:", err);
    return NextResponse.json(
      { ok: false, error: "Your message could not be sent right now. Please try again, or use WhatsApp." },
      { status: 502 },
    );
  }

  // After the reply is sent: the server copy of the Meta Lead, only with cookie consent.
  if (track.consent && track.eventId && metaCapiEnabled()) {
    const eventId = track.eventId;
    after(() =>
      sendMetaLead({
        eventId,
        reply: d.reply,
        name: d.name,
        need: d.need,
        sourceUrl: req.headers.get("referer") || `${req.nextUrl.origin}/`,
        ip,
        userAgent: req.headers.get("user-agent") || undefined,
        fbp: req.cookies.get("_fbp")?.value,
        fbc: req.cookies.get("_fbc")?.value,
      }),
    );
  }

  return NextResponse.json({ ok: true });
}
