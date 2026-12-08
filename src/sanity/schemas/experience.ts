import { defineArrayMember, defineField, defineType } from "sanity";
import { byOrder, orderField } from "./fields";

export const experience = defineType({
  name: "experience",
  title: "Experience",
  type: "document",
  fields: [
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "company", type: "string", validation: (r) => r.required() }),
    defineField({ name: "place", type: "string" }),
    defineField({ name: "startDate", title: "Start", type: "date", options: { dateFormat: "MMM YYYY" }, validation: (r) => r.required() }),
    defineField({ name: "endDate", title: "End", type: "date", options: { dateFormat: "MMM YYYY" }, description: "Leave empty if you still work here (shows “Present”)." }),
    defineField({
      name: "period",
      title: "Dates as text (optional)",
      type: "string",
      description: "Shown instead of Start/End when set, e.g. “2025” when you do not have exact months.",
    }),
    defineField({ name: "description", title: "Summary (optional)", type: "text", rows: 2 }),
    defineField({
      name: "bullets",
      title: "What I did",
      type: "array",
      description: "One achievement per line, shown as a list.",
      of: [defineArrayMember({ type: "text", rows: 2 })],
    }),
    orderField,
  ],
  orderings: [...byOrder, { title: "Newest first", name: "startDesc", by: [{ field: "startDate", direction: "desc" }] }],
  preview: {
    select: { role: "role", company: "company", start: "startDate", end: "endDate", period: "period" },
    prepare: ({ role, company, start, end, period }) => ({
      title: role,
      subtitle: `${company ?? ""} · ${period || `${start ? String(start).slice(0, 7) : "?"} to ${end ? String(end).slice(0, 7) : "present"}`}`,
    }),
  },
});

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "document",
  description: "Numbers shown above Experience. Only stats marked Verified appear on the live site.",
  fields: [
    defineField({ name: "number", type: "string", description: "e.g. 200+", validation: (r) => r.required().max(10) }),
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "verified",
      type: "boolean",
      initialValue: false,
      description: "Tick only when you can back this number up. Unverified stats are hidden.",
    }),
    orderField,
  ],
  orderings: byOrder,
  preview: {
    select: { n: "number", l: "label", v: "verified" },
    prepare: ({ n, l, v }) => ({ title: `${n} ${l}`, subtitle: v ? "✓ Verified, shown on site" : "Not verified, hidden from site" }),
  },
});
