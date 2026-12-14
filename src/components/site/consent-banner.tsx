"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CONSENT_EVENT, getConsent, reopenConsent, setConsent } from "@/lib/analytics";
import { tracking } from "@/lib/tracking-config";

const hasGoogle = Boolean(tracking.ga4Id || tracking.googleAdsId);
const providers = hasGoogle && tracking.metaPixelId ? "Google and Meta" : hasGoogle ? "Google" : "Meta";

// Set when "Cookie settings" asks again; cleared by Accept or Decline.
let asking = false;

function subscribe(onChange: () => void) {
  const handler = (e: Event) => {
    asking = (e as CustomEvent).detail === "ask";
    onChange();
  };
  window.addEventListener(CONSENT_EVENT, handler);
  return () => window.removeEventListener(CONSENT_EVENT, handler);
}
const isOpen = () => asking || getConsent() === null;
// Never rendered on the server, so the HTML is the same for everyone and cached pages stay valid.
const closedOnServer = () => false;

/** Asks once; the choice is kept in this browser. "Cookie settings" in the footer asks again. */
export function ConsentBanner() {
  const open = useSyncExternalStore(subscribe, isOpen, closedOnServer);

  if (!open) return null;
  return (
    <div className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title">
      <p id="consent-title">
        This site uses cookies from {providers} to count visits and see which ads bring people here. Nothing is
        stored until you accept. <Link href="/privacy">Privacy notice</Link>
      </p>
      <div className="row">
        <button type="button" className="btn btn-solid" onClick={() => setConsent("granted")}>
          Accept
        </button>
        <button type="button" className="btn btn-line" onClick={() => setConsent("denied")}>
          Decline
        </button>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function CookieSettingsButton() {
  return (
    <button type="button" className="linkish" onClick={reopenConsent}>
      Cookie settings
    </button>
  );
}
