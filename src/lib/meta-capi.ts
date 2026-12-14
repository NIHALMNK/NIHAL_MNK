import "server-only";
import { createHash } from "node:crypto";
import { tracking } from "./tracking-config";

/**
 * Meta Conversions API: sends the Lead from the server as well as the browser, so leads still
 * count when an ad blocker or iOS stops the Pixel. Meta merges the two copies by event_id.
 * Needs NEXT_PUBLIC_META_PIXEL_ID and META_CAPI_ACCESS_TOKEN; does nothing without them.
 * Only called when the visitor accepted cookies.
 */
const GRAPH_VERSION = "v21.0";
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

type LeadInput = {
  eventId: string;
  reply: string;
  name: string;
  need: string;
  sourceUrl: string;
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
};

export function metaCapiEnabled() {
  return Boolean(tracking.metaPixelId && process.env.META_CAPI_ACCESS_TOKEN);
}

export async function sendMetaLead(input: LeadInput) {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const pixel = tracking.metaPixelId;
  if (!token || !pixel) return;

  const reply = input.reply.trim();
  const isEmail = reply.includes("@");
  const [first, ...rest] = input.name.trim().toLowerCase().split(/\s+/);
  const user_data: Record<string, unknown> = {
    // Meta's normalisation rules: lowercase email; phone as digits with country code.
    ...(isEmail ? { em: [sha256(reply.toLowerCase())] } : { ph: [sha256(reply.replace(/\D/g, ""))] }),
    ...(first ? { fn: [sha256(first)] } : {}),
    ...(rest.length ? { ln: [sha256(rest.join(" "))] } : {}),
    ...(input.ip && input.ip !== "unknown" ? { client_ip_address: input.ip } : {}),
    ...(input.userAgent ? { client_user_agent: input.userAgent } : {}),
    ...(input.fbp ? { fbp: input.fbp } : {}),
    ...(input.fbc ? { fbc: input.fbc } : {}),
  };
  const body = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        event_source_url: input.sourceUrl,
        user_data,
        custom_data: { content_name: input.need },
      },
    ],
    ...(process.env.META_CAPI_TEST_EVENT_CODE ? { test_event_code: process.env.META_CAPI_TEST_EVENT_CODE } : {}),
  };

  try {
    const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[meta-capi] Lead rejected (${res.status}): ${(await res.text()).slice(0, 300)}`);
  } catch (err) {
    console.error("[meta-capi] Could not reach Meta:", err instanceof Error ? err.message : err);
  }
}
