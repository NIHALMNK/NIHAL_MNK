# MNK. Portfolio

Portfolio of Mohammed Nihal K, web developer in Dubai. Rebuilt from the single-file prototype in
`docs/reference/Nihal-portfolio-reference.html`, with **every piece of content editable in Sanity**:
change projects, skills, your number or any heading in `/studio`, press Publish, and the live site
updates within seconds. No code change, no redeploy.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Sanity (Studio embedded at `/studio`)
· three.js · GSAP + ScrollTrigger · next-themes · Resend · zod · Vercel.

---

## Contents

1. [Run it locally](#1-run-it-locally)
2. [Set up Sanity](#2-set-up-sanity)
3. [Fill Sanity with the starting content](#3-fill-sanity-with-the-starting-content)
4. [Set up the contact form (Resend)](#4-set-up-the-contact-form-resend)
5. [Deploy to Vercel](#5-deploy-to-vercel)
6. [Add the publish webhook](#6-add-the-publish-webhook)
7. [Push to your own GitHub](#7-push-to-your-own-github)
8. [Editing guide](#8-editing-guide)
9. [Google Ads, Meta and tracking](#9-google-ads-meta-and-tracking)
10. [How it works](#10-how-it-works)
11. [Still to provide](#11-still-to-provide)

---

## 1. Run it locally

Needs Node.js 20.9 or newer (22 recommended).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without any env vars the site already works: it renders the bundled
starting content (`src/content/seed.ts`). The Studio at http://localhost:3000/studio needs step 2.

| Script | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run seed` | Fill Sanity with the starting content ([step 3](#3-fill-sanity-with-the-starting-content)) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

## 2. Set up Sanity

1. Create a free project at https://www.sanity.io/manage (**Create new project**). Use a dataset
   called `production`, visibility **Public** (published content is public on the site anyway).
2. Copy the **Project ID** into `.env.local`:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=abc123de
   NEXT_PUBLIC_SANITY_DATASET=production
   ```
3. **API > CORS origins > Add CORS origin**, tick **Allow credentials**, for each of:
   `http://localhost:3000` and later your live URL (for example `https://www.nihalmnk.site`)
   and your `*.vercel.app` URL. Without this, `/studio` cannot log in.
4. **API > Tokens > Add API token**:
   - `portfolio-site`, permission **Viewer** → put it in `SANITY_API_READ_TOKEN`.
   - `portfolio-seed`, permission **Editor** → only for seeding: put it in `SANITY_API_WRITE_TOKEN`
     in `.env.local` (do not add this one to Vercel). You can delete it after seeding.
5. Restart `npm run dev` and open http://localhost:3000/studio. Log in with the same account.

> Using the Sanity project from the old version of this site? The new site reads only the new
> document types. Old documents (`blogPost`, `stack`, `about`, ...) are ignored, but old `project`
> documents would show up on `/projects`. Either start with a fresh dataset, or delete the old
> projects in Studio after seeding.

## 3. Fill Sanity with the starting content

```bash
npm run seed -- --dry-run
npm run seed
```

The dry run prints how many documents of each type it would write and which retired starter
documents it would delete. The real run writes 31 documents: Site settings, 5 services, 4 projects,
3 jobs, 4 stats (all unverified), 6 skill groups, 4 certifications, 2 education entries and 2 blog
posts, from `src/content/seed.ts` (your CV plus the reference file).

Every document has a fixed ID, so re-running never creates duplicates. **It does overwrite your
Studio edits to the fields it writes** (text, links, tags), so after the first run, edit in Studio
and only re-seed when you have changed `src/content/seed.ts` on purpose. Fields it does not write,
such as images and videos you added from Cloudinary, are kept.
Documents you create yourself in Studio are never touched. Starter documents from earlier seeds that
are no longer used (listed in `retiredIds` in `src/content/seed.ts`) are deleted.

If the dataset still has documents from an earlier portfolio (for example "Untitled" projects in
Studio), add `--clean`. It also deletes every other document of the site's content types, and stale
drafts of the seeded ones. List them first, then run it:

```bash
npm run seed -- --dry-run --clean
npm run seed -- --clean
```

Only use `--clean` before you start adding your own documents in Studio: it deletes those too.

If it fails, the one-line message says why: dataset missing, token invalid, token without write
access (use an Editor token), or no network.

## 4. Set up the contact form (Resend)

1. Sign up at https://resend.com, **API Keys > Create**. Put it in `RESEND_API_KEY`.
2. Set `CONTACT_EMAIL` to the inbox that should receive enquiries.
3. Until you verify a domain, Resend's test sender (`onboarding@resend.dev`) **only delivers to the
   email you signed up to Resend with**, so use that as `CONTACT_EMAIL` at first. To send from your own
   domain: **Domains > Add domain**, add the DNS records it shows, then set
   `RESEND_FROM_EMAIL=Portfolio <hello@yourdomain.com>`.

Without these keys the form still validates and shows a clear "not set up yet, use WhatsApp" message.

The form has a hidden honeypot field (bots that fill it get a fake success) and allows 5 messages per
10 minutes per IP. That limit is per server instance; for a hard global limit add a Vercel Firewall
rate-limit rule on `/api/contact`.

## 5. Deploy to Vercel

1. Push the repo to GitHub ([step 7](#7-push-to-your-own-github)).
2. https://vercel.com/new → import the repo. Framework: Next.js (detected). No build settings to change.
3. **Environment Variables** (Production and Preview):

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.yourdomain.com` (no trailing slash) |
   | `NEXT_PUBLIC_SANITY_PROJECT_ID` | from step 2 |
   | `NEXT_PUBLIC_SANITY_DATASET` | `production` |
   | `SANITY_API_READ_TOKEN` | the Viewer token |
   | `SANITY_REVALIDATE_SECRET` | a long random string: `openssl rand -hex 32` |
   | `RESEND_API_KEY` | from step 4 |
   | `CONTACT_EMAIL` | your inbox |
   | `RESEND_FROM_EMAIL` | optional, once your domain is verified |

4. Deploy. Then add your domain under **Settings > Domains**, and add that URL to the Sanity CORS
   origins (step 2.3).

## 6. Add the publish webhook

This is what makes Publish in Studio show up on the live site within seconds.

https://www.sanity.io/manage → your project → **API > Webhooks > Create webhook**:

| Field | Value |
| --- | --- |
| Name | `Revalidate site` |
| URL | `https://www.yourdomain.com/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | *(leave empty)* |
| Projection | `{_type, "slug": slug.current}` |
| Status | Enabled |
| HTTP method | POST |
| Secret | the same value as `SANITY_REVALIDATE_SECRET` |

Leave "Drafts" and "Versions" unticked. Test it: edit any text in Studio, Publish, reload the live
page. The first reload after a publish may still show the old version while the new one renders in
the background; the next reload shows the change.

## 7. Push to your own GitHub

The project is a git repository with small commits. To publish it to a new GitHub repository:

```bash
git remote remove origin   # only if a remote is already set and you want a new one
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin HEAD:main
```

Create the empty repository on GitHub first (no README, no .gitignore, so the push is clean).
`.env.local` is git-ignored and never pushed.

## 8. Editing guide

Everything below happens at `https://www.yourdomain.com/studio`. After any change, press **Publish**.

### Add a project
1. **Projects > + (Create)**.
2. Fill **Name** (then click **Generate** next to Slug), **Kind** (e.g. "Restaurant website"),
   **Description**, **Tech tags** (type and press Enter), **Live URL**.
3. **Screenshot**: upload a 16:10 image, at least 1600 px wide, and fill **Alt text**. Drag the
   hotspot to the part that must never be cropped. No screenshot? The two gradient colours are used.
4. Tick **Featured on home page** to show it in "Selected work". Every project shows on `/projects`.
5. **Order**: lower numbers show first (the seeded ones use 10, 20, 30, 40).

### Change a skill
**Skills** → open a group (e.g. "Build") → edit the chips (click × to remove, type + Enter to add).
New group: **+**, give it a name and an Order.

### Update your WhatsApp number
**Site settings > Contact > WhatsApp number**: digits only with country code, no `+` or spaces,
e.g. `971501234567`. Every WhatsApp button, the number shown under Contact, and the structured data
for Google update together. Clear the field to hide all WhatsApp buttons.

### Show an experience stat
Stats (3 live apps, 200+ leads, 100+ inquiries, 99%+ uptime) are hidden until verified. **Experience stats** → open one → tick
**Verified** → Publish. If none are verified, the stats row is not shown at all.

### Other common edits
- **Photo**: Site settings > About > Photo (portrait, at least 800 px wide).
- **Headline, availability line, marquee words**: Site settings > Hero.
- **Section headings** (the small label and the big title): Site settings > Section headings.
- **Process steps**: Site settings > Process.
- **Google title, description, share image**: Site settings > SEO.
- **Blog post**: Blog posts > +. Write the Body to publish it on `/blogs/<slug>`, or only fill
  External URL to link to a post published elsewhere.
- **Services**: Services. There is no price field by design; every service shows "Get a quote".

## 9. Google Ads, Meta and tracking

Everything here is off until you add the IDs, so the site works without any of it. All values go in
**Vercel > Project > Settings > Environment Variables** (Production). `NEXT_PUBLIC_*` values are
built into the page, so **redeploy** after adding or changing one.

| Variable | Where to find it | Secret? |
|---|---|---|
| `NEXT_PUBLIC_GA4_ID` | Google Analytics > Admin > Data streams > your web stream > Measurement ID (`G-…`) | no |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Google Ads > Goals > Conversions > a conversion > Tag setup > "Use Google tag" (`AW-…`) | no |
| `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` | the part after `/` in `send_to: 'AW-…/xxxx'` of a **Submit lead form** conversion | no |
| `NEXT_PUBLIC_GOOGLE_ADS_CONTACT_LABEL` | the same, for a **Contact** conversion (WhatsApp, email, phone clicks). Optional | no |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Events Manager > Data sources > your Pixel (digits only) | no |
| `META_CAPI_ACCESS_TOKEN` | Events Manager > your Pixel > Settings > Conversions API > Generate access token | **yes** (mark Sensitive) |
| `META_CAPI_TEST_EVENT_CODE` | Events Manager > Test events. Set only while testing, then delete | no |
| `GOOGLE_SITE_VERIFICATION` | Search Console > Add property > URL prefix > HTML tag: only the `content` value | no |
| `META_DOMAIN_VERIFICATION` | Business settings > Brand safety > Domains > Meta-tag: only the `content` value | no |

**What gets tracked**

- Google tag (GA4 + Google Ads) with **Consent Mode v2**: everything is denied by default; a banner
  asks once and remembers the choice. "Cookie settings" in the footer reopens it.
- Page views on every page, including client-side navigation.
- **Contact**: a click on any WhatsApp, email or phone link. GA4 `contact`, Ads conversion (contact
  label), Meta `Contact`.
- **Lead**: a successful contact-form send. GA4 `generate_lead`, Ads conversion (lead label, with
  enhanced conversions from the email), Meta `Lead`. If the CAPI token is set, the same Lead is also
  sent server-side with the same event ID, so Meta counts it once.
- The Meta Pixel only loads after the visitor accepts.
- UTM tags and click IDs (`gclid`, `gbraid`, `wbraid`, `fbclid`) are kept for the visit and added to the
  contact email as a "Source" block, so you can see which ad brought each lead.

**Set up the conversions**

1. Google Ads > Goals > Conversions > New > Website > enter the domain > **Add manually**: create
   "Submit lead form" (count: One) and optionally "Contact" (count: One). Copy the IDs and labels above.
2. Link Google Ads and GA4 (GA4 Admin > Product links), and optionally import `generate_lead` as a
   conversion instead.
3. Google Ads > Conversions > Settings: turn on **Enhanced conversions for leads** (Google tag).
4. Meta Events Manager: verify the domain, then in **Aggregated event measurement**, rank `Lead` first.
5. Search Console: verify the site, then submit `https://www.nihalmnk.site/sitemap.xml`.
6. Check it: open the site with `?utm_source=test`, accept the banner, and use Google Tag Assistant
   and Meta Pixel Helper. Send one form message with `META_CAPI_TEST_EVENT_CODE` set and look in Test events.

The privacy notice at `/privacy` lists only the providers that are switched on.

## 10. How it works

```
src/
  app/(site)/           pages: / , /projects, /projects/[slug], /blogs, /blogs/[slug]
  app/studio/           embedded Sanity Studio
  app/api/contact       zod validation, honeypot, rate limit, Resend
  app/api/revalidate    Sanity webhook → revalidateTag
  app/og, sitemap.ts, robots.ts
  components/sections/  one server component per home section
  components/site/      nav, Dubai clock, theme toggle, WebGL background, GSAP motion, cursor
  sanity/schemas/       content model
  sanity/queries.ts     GROQ
  sanity/fetch.ts       cached fetching with fallbacks
  content/seed.ts       starting content (used by `npm run seed` and as the last-resort fallback)
scripts/seed.ts
```

**Caching.** Pages are statically generated. Every Sanity query is cached with tags (`sanity` plus
the document type). The webhook marks those tags stale, so the next visit renders fresh content.
Pages also re-check Sanity at most once a minute on their own, so a publish shows up within a minute even without the webhook.

**If Sanity is down**, visitors still get a full page: the cached copy keeps being served (a failed
refresh never replaces it). If nothing is cached yet, the server's last good response is used, and
failing that the bundled starting content. The page is never blank.

**Performance.** The hero text, fonts and CSS load first. zod loads when the form is focused; GSAP
and the three.js background load on the first scroll, touch or pointer move, or a few seconds after
load. The background uses fewer nodes and a lower pixel ratio on phones, pauses in hidden tabs, and
draws one still frame with reduced motion. Measured locally with Lighthouse (mobile): Performance
95 to 98, Accessibility, Best Practices and SEO 100. Re-check on the live URL with
https://pagespeed.web.dev after deploying.

**Theme.** Dark by default; the Theme button switches to light and remembers the choice. next-themes
sets it before first paint, so there is no flash.

## 11. Still to provide

Everything marked `TODO(nihal)` in `src/content/seed.ts`:

- [ ] **Photo**: upload in Site settings > About > Photo. (`public/NIHAL_MNK.png` from the previous
      site is still in the repo if you want to use that one.)
- [ ] **Project screenshots** for Hydrops, KizunaFit, TACTICS and Chattify.
- [ ] **Hydrops live URL**, once the site is public (Projects > Hydrops > Live URL).
- [ ] **More projects**, if any.
- [ ] **Stats**: tick Verified only for the numbers you can back up.
- [ ] **Sanity project ID**, Viewer token, and the **webhook** (steps 2 and 6).
- [ ] **Resend API key**, `CONTACT_EMAIL`, and later a verified sending domain (step 4).
- [ ] **Domain** and `NEXT_PUBLIC_SITE_URL` (step 5).
- [ ] Optional: certificate links for the certifications, a custom share image.
