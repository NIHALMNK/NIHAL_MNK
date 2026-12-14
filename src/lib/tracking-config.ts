/**
 * Ad and analytics IDs, read from NEXT_PUBLIC_* environment variables (set them in Vercel, then
 * redeploy: they are built into the page). Each one is checked against its expected format, so a
 * typo can never inject script into the page; an invalid or missing ID simply turns that part off.
 * With none set, no tracking code loads at all and no cookie banner is shown.
 */
const pick = (value: string | undefined, pattern: RegExp) => {
  const v = (value ?? "").trim();
  return pattern.test(v) ? v : null;
};

export const tracking = {
  /** Google Analytics 4 measurement ID, e.g. G-ABC123XYZ9. */
  ga4Id: pick(process.env.NEXT_PUBLIC_GA4_ID, /^G-[A-Z0-9]{4,16}$/),
  /** Google Ads tag ID, e.g. AW-123456789. */
  googleAdsId: pick(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, /^AW-\d{6,14}$/),
  /** Conversion label of the Google Ads "Lead form" conversion (the part after the slash). */
  googleAdsLeadLabel: pick(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL, /^[A-Za-z0-9_-]{6,40}$/),
  /** Conversion label of the Google Ads "Contact" conversion (WhatsApp, email and phone clicks). */
  googleAdsContactLabel: pick(process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL, /^[A-Za-z0-9_-]{6,40}$/),
  /** Meta (Facebook/Instagram) Pixel ID, e.g. 1234567890123456. */
  metaPixelId: pick(process.env.NEXT_PUBLIC_META_PIXEL_ID, /^\d{10,20}$/),
};

export const googleTagId = tracking.ga4Id ?? tracking.googleAdsId;
export const trackingEnabled = Boolean(googleTagId || tracking.metaPixelId);
