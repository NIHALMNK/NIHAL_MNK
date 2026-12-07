import { z } from "zod";

/** Shared by the contact form (client) and POST /api/contact (server). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(80, "That name is too long."),
  reply: z
    .string()
    .trim()
    .min(5, "Add an email or phone number so I can reply.")
    .max(120, "That is too long.")
    .refine(
      (v) => z.email().safeParse(v).success || /^\+?[\d\s()-]{7,20}$/.test(v),
      "Enter a valid email or phone number.",
    ),
  business: z.string().trim().max(120, "Keep this under 120 characters.").optional().default(""),
  need: z.string().trim().min(1, "Choose what you need.").max(80),
  message: z.string().trim().max(2000, "Keep the message under 2000 characters.").optional().default(""),
  /** Honeypot. Hidden from people; bots fill it in. */
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

export function whatsappMessage(d: Pick<ContactData, "name" | "business" | "need" | "message">): string {
  return (
    `Hi Nihal, I am ${d.name}${d.business ? ` from ${d.business}` : ""}. I need: ${d.need}.` +
    (d.message ? `\n\n${d.message}` : "")
  );
}
