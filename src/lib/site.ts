export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** wa.me link. `number` is digits with country code; returns null when no number is set. */
export function waLink(number: string | null | undefined, text?: string): string | null {
  const digits = (number || "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** "971567869483" -> "+971 56 786 9483" for UAE numbers, "+<digits>" otherwise. */
export function formatPhone(number: string | null | undefined): string | null {
  const d = (number || "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("971") && d.length === 12) return `+971 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
  return `+${d}`;
}

// Fixed names rather than Intl so output is identical on every server ("Sep", not "Sept").
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const parse = (s: string) => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(s);
  return m ? { y: m[1], mo: MONTHS[Number(m[2]) - 1], d: m[3] ? String(Number(m[3])) : "" } : null;
};

export function formatMonth(date?: string | null): string {
  if (!date) return "Present";
  const p = parse(date);
  return p?.mo ? `${p.mo} ${p.y}` : date;
}

export function formatDay(date?: string | null): string {
  if (!date) return "";
  const p = parse(date);
  return p?.mo ? `${p.d} ${p.mo} ${p.y}`.trim() : date;
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Prefilled WhatsApp text built from the contact form fields. */
export function whatsappMessage(d: { name: string; business?: string; need: string; message?: string }): string {
  return (
    `Hi Nihal, I am ${d.name}${d.business ? ` from ${d.business}` : ""}. I need: ${d.need}.` +
    (d.message ? `\n\n${d.message}` : "")
  );
}
