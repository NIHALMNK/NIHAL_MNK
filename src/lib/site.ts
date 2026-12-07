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

const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatMonth(date?: string | null): string {
  if (!date) return "Present";
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? date : monthFmt.format(d);
}

export function formatDay(date?: string | null): string {
  if (!date) return "";
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? date : dayFmt.format(d);
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
