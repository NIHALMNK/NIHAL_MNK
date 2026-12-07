import { defineArrayMember, defineField, defineType } from "sanity";
import { mediaField } from "./fields";

const heading = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "object",
    options: { collapsible: true, collapsed: true },
    fields: [
      defineField({ name: "label", title: "Small label", type: "string" }),
      defineField({ name: "title", title: "Heading", type: "string" }),
    ],
  });

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "contact", title: "Contact" },
    { name: "about", title: "About" },
    { name: "sections", title: "Section headings" },
    { name: "process", title: "Process" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "logoText", title: "Logo text", type: "string", group: "hero", description: 'Shown as "MNK." with an accent dot.', validation: (r) => r.required().max(12) }),
    defineField({ name: "name", title: "Full name", type: "string", group: "hero", validation: (r) => r.required() }),
    defineField({ name: "jobTitle", title: "Job title", type: "string", group: "hero", description: "e.g. Software Developer. Used in the About section and for Google." }),
    defineField({ name: "location", title: "Location", type: "string", group: "hero", initialValue: "Dubai, UAE", description: 'Public location, e.g. "Dubai, UAE". The nav clock shows the part before the comma.' }),
    defineField({ name: "availability", title: "Availability line", type: "string", group: "hero", description: "The small line above the headline." }),
    defineField({
      name: "heroLines",
      title: "Hero headline lines",
      type: "array",
      group: "hero",
      description: "Each line is revealed on its own. Keep it to 2 to 4 short lines.",
      of: [defineArrayMember({ type: "string" })],
      validation: (r) => r.required().min(1).max(5),
    }),
    defineField({ name: "heroText", title: "Hero text", type: "text", rows: 3, group: "hero", description: 'Shown after "I\'m {name}."' }),
    defineField({ name: "heroStack", title: "Hero stack line", type: "string", group: "hero" }),
    defineField({ name: "marquee", title: "Marquee words", type: "array", group: "hero", of: [defineArrayMember({ type: "string" })] }),

    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: "Digits only, with country code, no + or spaces. Example: 971501234567",
      validation: (r) => r.regex(/^\d{8,15}$/, { name: "digits only" }),
    }),
    defineField({ name: "whatsappGreeting", title: "WhatsApp greeting", type: "string", group: "contact", description: "Prefilled text when someone taps a WhatsApp button." }),
    defineField({ name: "contactEmail", title: "Contact email (shown on site)", type: "string", group: "contact", validation: (r) => r.email() }),
    defineField({ name: "contactLead", title: "Contact intro", type: "text", rows: 2, group: "contact" }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      group: "contact",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),

    defineField({ name: "aboutText", title: "About text (summary)", type: "text", rows: 6, group: "about" }),
    defineField({ name: "languages", title: "Languages", type: "array", group: "about", of: [defineArrayMember({ type: "string" })] }),
    { ...mediaField("photo", "Photo", "Portrait, at least 800 px wide. Shown in the About section.", true), group: "about" },

    defineField({
      name: "sections",
      title: "Section headings",
      type: "object",
      group: "sections",
      fields: [
        heading("services", "Services"),
        heading("work", "Selected work"),
        heading("experience", "Experience"),
        heading("skills", "Skills"),
        heading("process", "Process"),
        heading("achievements", "Achievements"),
        heading("blog", "Blog (home)"),
        heading("about", "About"),
        heading("contact", "Contact"),
        heading("projects", "All projects page"),
        heading("blogs", "Blog page"),
      ],
    }),

    defineField({
      name: "processSteps",
      title: "Process steps",
      type: "array",
      group: "process",
      of: [
        defineArrayMember({
          type: "object",
          name: "processStep",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
    }),

    defineField({
      name: "seo",
      title: "SEO defaults",
      type: "object",
      group: "seo",
      fields: [
        defineField({ name: "title", title: "Home page title", type: "string", validation: (r) => r.max(70).warning("Google shows about 60 characters.") }),
        defineField({ name: "description", title: "Meta description", type: "text", rows: 3, validation: (r) => r.max(170).warning("Google shows about 155 characters.") }),
        defineField({ name: "keywords", title: "Keywords", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
        mediaField("ogImage", "Share image", "1200 × 630. Leave empty to use the generated one.", true),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
