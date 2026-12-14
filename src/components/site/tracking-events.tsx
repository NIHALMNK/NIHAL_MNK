"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { applyConsent, captureAttribution, getConsent, trackContact, trackPageView, type ContactMethod } from "@/lib/analytics";

/** Page views on every route change, plus WhatsApp, email and phone link clicks anywhere on the site. */
export function TrackingEvents() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
    const consent = getConsent();
    if (consent) applyConsent(consent); // loads the Meta Pixel for returning visitors who accepted

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href;
      let method: ContactMethod | null = null;
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href)) method = "whatsapp";
      else if (href.startsWith("mailto:")) method = "email";
      else if (href.startsWith("tel:")) method = "phone";
      if (method) trackContact(method, href.split("?")[0]);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  return null;
}
