import { groq } from "next-sanity";

// Cloudinary media (see src/lib/cloudinary.ts, toMedia): the stored asset fields the site uses.
const media = `{alt, asset{secure_url, resource_type, width, height, derived[]{secure_url}}}`;

export const settingsQuery = groq`*[_type == "siteSettings"][0]{
  logoText, name, jobTitle, location, availability, heroLines, heroText, heroStack, marquee,
  whatsappNumber, whatsappGreeting, contactEmail, contactLead, socials[]{label, url},
  aboutText, languages, photo${media}, sections, processSteps[]{_key, title, text},
  seo{title, description, keywords, ogImage${media}}
}`;

const projectFields = `_id, name, "slug": slug.current, kind, description, "tech": coalesce(tech, []),
  liveUrl, codeUrl, "highlights": coalesce(highlights, []), media${media}, "gallery": gallery[]${media}, "gradientFrom": coalesce(gradientFrom, "#102A5C"),
  "gradientTo": coalesce(gradientTo, "#4FB5FF"), "featured": coalesce(featured, false)`;

const postListFields = `_id, title, "slug": slug.current, date, readTime, summary, "tags": coalesce(tags, []),
  externalUrl, "hasBody": count(body) > 0`;

const ordered = `| order(coalesce(order, 999) asc, _createdAt asc)`;

export const homeQuery = groq`{
  "services": *[_type == "service"] ${ordered} {_id, title, description},
  "projects": *[_type == "project" && featured == true && defined(slug.current)] ${ordered} {${projectFields}},
  "experience": *[_type == "experience"] ${ordered} {_id, role, company, place, startDate, endDate, description, "bullets": coalesce(bullets, [])},
  "stats": *[_type == "stat" && verified == true] ${ordered} {_id, number, label, verified},
  "skills": *[_type == "skillGroup"] ${ordered} {_id, name, "chips": coalesce(chips, [])},
  "achievements": *[_type == "achievement"] ${ordered} {_id, title, issuer, date, description, certificateUrl, credentialId},
  "education": *[_type == "education"] ${ordered} {_id, title, institution, years},
  "posts": *[_type == "post" && defined(slug.current)] | order(date desc) [0...4] {${postListFields}}
}`;

export const projectsQuery = groq`*[_type == "project" && defined(slug.current)] ${ordered} {${projectFields}}`;

export const projectBySlugQuery = groq`*[_type == "project" && slug.current == $slug][0]{${projectFields}}`;

export const postsQuery = groq`*[_type == "post" && defined(slug.current)] | order(date desc) {${postListFields}}`;

export const postBySlugQuery = groq`*[_type == "post" && slug.current == $slug][0]{
  ${postListFields}, body
}`;

export const slugsQuery = groq`{
  "projects": *[_type == "project" && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt},
  "posts": *[_type == "post" && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt, date}
}`;
