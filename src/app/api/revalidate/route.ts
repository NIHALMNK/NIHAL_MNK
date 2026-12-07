import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = { _type?: string; slug?: string | { current?: string } };

/**
 * Called by a Sanity webhook on create, update and delete (see README).
 * Marks cached content stale so the next visit gets fresh content, with no redeploy.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "SANITY_REVALIDATE_SECRET is not set." }, { status: 500 });
  }
  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret, true);
    if (!isValidSignature) {
      console.warn("[revalidate] Rejected a webhook call: its signature does not match SANITY_REVALIDATE_SECRET.");
      return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });
    }
    const type = body?._type;
    const tags = ["sanity", ...(type ? [type] : [])];
    // Expire now, so the very next visit fetches fresh content (with "max" the first visit after
    // publishing would still get the old page).
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    console.info(`[revalidate] ${tags.join(", ")}`);
    return NextResponse.json({ ok: true, revalidated: tags, now: Date.now() });
  } catch (err) {
    console.error("[revalidate]", err);
    return NextResponse.json({ ok: false, error: "Could not revalidate." }, { status: 500 });
  }
}
