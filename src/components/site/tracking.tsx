import Script from "next/script";
import { googleTagId, tracking, trackingEnabled } from "@/lib/tracking-config";
import { ConsentBanner } from "./consent-banner";
import { TrackingEvents } from "./tracking-events";

/**
 * Google tag (GA4 + Google Ads) with Consent Mode v2, Meta Pixel (loaded only after consent),
 * page views, contact-link conversions and the cookie banner. Renders nothing until at least one
 * ID is set in the environment (see src/lib/tracking-config.ts and the README).
 */
export function Tracking() {
  if (!trackingEnabled) return null;
  const ids = [tracking.ga4Id, tracking.googleAdsId].filter(Boolean) as string[];
  // IDs are validated against strict patterns in tracking-config, so they are safe to inline.
  const bootstrap = googleTagId
    ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;` +
      // Nothing is stored and no ad personalisation happens until the visitor accepts.
      `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});` +
      `gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);` +
      `try{if(localStorage.getItem('nk-consent')==='granted')gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'})}catch(e){}` +
      `gtag('js',new Date());` +
      // Page views are sent by TrackingEvents on every route change, including the first.
      ids.map((id) => `gtag('config','${id}',{send_page_view:false});`).join("")
    : null;

  return (
    <>
      {bootstrap && (
        <>
          {/* A plain inline script runs while the HTML is parsed, before any React code. */}
          <script id="gtag-init" dangerouslySetInnerHTML={{ __html: bootstrap }} />
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`} strategy="afterInteractive" />
        </>
      )}
      <TrackingEvents />
      <ConsentBanner />
    </>
  );
}
