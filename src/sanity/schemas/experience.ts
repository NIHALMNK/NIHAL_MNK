import { defineField, defineType } from "sanity";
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
    defineField({ name: "description", type: "text", rows: 3 }),
    orderField,
  ],
  orderings: [{ title: "Newest first", name: "startDesc", by: [{ field: "startDate", direction: "desc" }] }, ...byOrder],
  preview: { select: { title: "role", subtitle: "company" } },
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
    prepare: ({ n, l, v }) => ({ title: `${n} ${l}`, subtitle: v ? "Verified, shown" : "Not verified, hidden" }),
  },
});
