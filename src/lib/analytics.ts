"use client";

/**
 * Browser-side measurement: consent, page views, conversions and ad-click attribution.
 * Every function is a no-op when the matching ID is not configured (see tracking-config.ts),
 * so components can call them unconditionally.
 */
import { tracking } from "./tracking-config";

type Gtag = (...args: unknown[]) => void;
type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/* ---------- Consent ---------- */

export type Consent = "granted" | "denied";
const CONSENT_KEY = "nk-consent";
export const CONSENT_EVENT = "nk-consent-change";

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Private mode: the choice lasts for this page view only.
  }
  applyConsent(value);
  // The page view at load time skipped Meta (no consent yet); count it now.
  if (value === "granted") window.fbq?.("track", "PageView");
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

/** Tells Google (Consent Mode v2) and Meta what the visitor chose. */
export function applyConsent(value: Consent) {
  window.gtag?.("consent", "update", {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  });
  if (value === "granted") loadMetaPixel();
  window.fbq?.("consent", value === "granted" ? "grant" : "revoke");
}

/** Opens the cookie banner again (footer "Cookie settings" link). */
export function reopenConsent() {
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: "ask" }));
}

/* ---------- Meta Pixel (loaded only after consent) ---------- */

export function loadMetaPixel() {
  const id = tracking.metaPixelId;
  if (!id || window.fbq) return;
  // Meta's standard bootstrap: queue calls until fbevents.js arrives.
  const fbq: Fbq = function (...args: unknown[]) {
    if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void)(...args);
    else fbq.queue!.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  fbq("init", id);
}

/* ---------- Events ---------- */

const consented = () => getConsent() === "granted";
const newEventId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function trackPageView() {
  const page = { page_location: location.href, page_path: location.pathname + location.search, page_title: document.title };
  // Sent to every configured Google tag: GA4 counts the view, Google Ads uses it for remarketing.
  window.gtag?.("event", "page_view", page);
  if (consented()) window.fbq?.("track", "PageView");
}

export type ContactMethod = "whatsapp" | "email" | "phone";

/** A click on a WhatsApp, email or phone link: Google Ads "Contact" conversion + Meta Contact. */
export function trackContact(method: ContactMethod, linkUrl: string) {
  window.gtag?.("event", "contact", { method, link_url: linkUrl });
  if (tracking.googleAdsId && tracking.googleAdsContactLabel) {
    window.gtag?.("event", "conversion", { send_to: `${tracking.googleAdsId}/${tracking.googleAdsContactLabel}` });
  }
  if (consented()) window.fbq?.("track", "Contact", { content_name: method });
}

/**
 * A sent contact form: GA4 generate_lead, Google Ads "Lead" conversion (with enhanced conversions
 * data when consent is given) and Meta Lead. Returns the event ID, which the server reuses for the
 * Meta Conversions API so Meta counts the lead once.
 */
export function trackLead(eventId: string, need: string, reply: string) {
  const isEmail = /@/.test(reply);
  if (consented() && window.gtag) {
    // Enhanced conversions: gtag normalises and hashes this before sending it.
    window.gtag("set", "user_data", isEmail ? { email: reply.trim().toLowerCase() } : { phone_number: reply.replace(/[^\d+]/g, "") });
  }
  window.gtag?.("event", "generate_lead", { form_name: "contact", lead_need: need });
  if (tracking.googleAdsId && tracking.googleAdsLeadLabel) {
    window.gtag?.("event", "conversion", { send_to: `${tracking.googleAdsId}/${tracking.googleAdsLeadLabel}`, transaction_id: eventId });
  }
  if (consented()) window.fbq?.("track", "Lead", { content_name: need }, { eventID: eventId });
}

export { newEventId };

/* ---------- Attribution (which ad or link brought the visitor) ---------- */

const ATTR_KEY = "nk-attribution";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"] as const;
const CLICK_IDS = new Set(["gclid", "gbraid", "wbraid", "fbclid"]);
export type Attribution = Partial<Record<(typeof PARAMS)[number] | "landing" | "referrer", string>>;

/** Keeps the first visit of the session: the ad or link that brought the visitor in. */
export function captureAttribution() {
  try {
    const url = new URL(location.href);
    const found: Attribution = {};
    for (const p of PARAMS) {
      const v = url.searchParams.get(p);
      if (v) found[p] = v.slice(0, 200);
    }
    const existing = sessionStorage.getItem(ATTR_KEY);
    // A new ad click replaces the stored source; otherwise keep the first one of the session.
    if (existing && Object.keys(found).length === 0) return;
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 300) : "";
    sessionStorage.setItem(ATTR_KEY, JSON.stringify({ ...found, landing: url.pathname.slice(0, 200), ...(ref ? { referrer: ref } : {}) }));
  } catch {
    // Storage blocked: attribution is simply not sent.
  }
}

/** What to send with a lead. Ad click IDs are personal data, so they are included only with consent. */
export function getAttribution(): Attribution {
  try {
    const a = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "{}") as Attribution;
    if (consented()) return a;
    return Object.fromEntries(Object.entries(a).filter(([k]) => !CLICK_IDS.has(k)));
  } catch {
    return {};
  }
}

export const hasConsent = consented;
