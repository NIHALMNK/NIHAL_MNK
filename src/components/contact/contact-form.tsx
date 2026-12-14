"use client";

import { useId, useRef, useState } from "react";
import { getAttribution, hasConsent, newEventId, trackLead } from "@/lib/analytics";
import type { ContactData } from "@/lib/contact";
import { waLink, whatsappMessage } from "@/lib/site";

// zod is loaded on first interaction, not with the page, to keep the initial bundle small.
const loadSchema = () => import("@/lib/contact").then((m) => m.contactSchema);

type Field = "name" | "reply" | "business" | "need" | "message";
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; data: ContactData }
  | { kind: "error"; message: string };

export function ContactForm({ needs, whatsappNumber }: { needs: string[]; whatsappNumber?: string | null }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = (await loadSchema()).safeParse(raw);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as Field;
        if (!next[k]) next[k] = issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    // Shared by the browser and server lead events, so Meta counts the lead once.
    const eventId = newEventId();
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...raw, tracking: { eventId, consent: hasConsent(), source: getAttribution() } }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Partial<Record<Field, string>> };
      if (res.ok && body.ok) {
        setStatus({ kind: "sent", data: parsed.data });
        trackLead(eventId, parsed.data.need, parsed.data.reply);
        formRef.current?.reset();
      } else {
        if (body.fields) setErrors(body.fields);
        setStatus({ kind: "error", message: body.error || "Something went wrong. Please try WhatsApp instead." });
      }
    } catch {
      setStatus({ kind: "error", message: "Could not reach the server. Check your connection, or use WhatsApp instead." });
    }
  }

  const fid = (k: string) => `${id}-${k}`;
  const describe = (k: Field) => (errors[k] ? `${fid(k)}-err` : undefined);
  const err = (k: Field) =>
    errors[k] ? (
      <p className="ferr" id={`${fid(k)}-err`}>
        {errors[k]}
      </p>
    ) : null;

  const sent = status.kind === "sent" ? status.data : null;
  const wa = sent ? waLink(whatsappNumber, whatsappMessage(sent)) : null;

  return (
    <form ref={formRef} className="cform rv relative" onSubmit={onSubmit} onFocus={() => void loadSchema()} noValidate aria-label="Project enquiry">
      <div className="fld">
        <label htmlFor={fid("name")}>Your name</label>
        <input id={fid("name")} name="name" type="text" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={describe("name")} />
        {err("name")}
      </div>
      <div className="fld">
        <label htmlFor={fid("reply")}>Email or phone, so I can reply</label>
        <input id={fid("reply")} name="reply" type="text" autoComplete="email" inputMode="email" required aria-invalid={!!errors.reply} aria-describedby={describe("reply")} />
        {err("reply")}
      </div>
      <div className="fld">
        <label htmlFor={fid("business")}>Your business</label>
        <input id={fid("business")} name="business" type="text" autoComplete="organization" placeholder="For example, a salon in Deira" aria-invalid={!!errors.business} aria-describedby={describe("business")} />
        {err("business")}
      </div>
      <div className="fld">
        <label htmlFor={fid("need")}>What do you need?</label>
        <select id={fid("need")} name="need" required defaultValue="" aria-invalid={!!errors.need} aria-describedby={describe("need")}>
          <option value="">Choose one</option>
          {needs.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {err("need")}
      </div>
      <div className="fld">
        <label htmlFor={fid("message")}>Anything else?</label>
        <textarea id={fid("message")} name="message" rows={3} aria-invalid={!!errors.message} aria-describedby={describe("message")} />
        {err("message")}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={fid("website")}>Leave this empty</label>
        <input id={fid("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn btn-solid" type="submit" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "Sending…" : "Send my message"}
      </button>
      <div role="status" aria-live="polite">
        {status.kind === "error" && <p className="ferr">{status.message}</p>}
        {sent && (
          <div className="cres">
            <p className="font-medium">Thanks, {sent.name}. Your message is in my inbox and I&apos;ll reply soon.</p>
            {wa && (
              <div className="row">
                <a className="btn btn-solid" href={wa} target="_blank" rel="noopener">
                  Open WhatsApp with my details
                </a>
              </div>
            )}
          </div>
        )}
      </div>
      {!sent && (
        <p className="text-[13px] text-muted">
          Your details go straight to my inbox.
          {waLink(whatsappNumber) ? " After sending, you can also open WhatsApp with them already written." : ""}
        </p>
      )}
    </form>
  );
}
