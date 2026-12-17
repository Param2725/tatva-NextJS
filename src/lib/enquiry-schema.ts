import { z } from "zod";
import { emailPattern, otherService, phonePattern, spamTrapName } from "@/lib/enquiry-fields";

/** Trims text and shortens it if needed. An enquiry is never refused for being long. */
const text = (maxLength: number) => z.string().transform((value) => value.trim().slice(0, maxLength));
const line = (maxLength: number) => z.string().transform((value) => value.replace(/\s+/g, " ")).pipe(text(maxLength));
const optionalText = (maxLength: number) => text(maxLength).catch("");
const whole = (pattern: string) => new RegExp(`^(?:${pattern})$`);

/** What the forms send to /api/enquiries. */
export const enquirySchema = z.object({
  /** Made in the browser. Sending the same id again updates the enquiry instead of adding another. */
  id: z.string().regex(/^[0-9a-f]{32}$/),
  name: line(100).pipe(z.string().min(1)),
  phone: line(30).pipe(z.string().regex(whole(phonePattern))),
  email: line(200).pipe(z.string().regex(whole(emailPattern))),
  service: text(100).catch(otherService.slug),
  message: optionalText(4000),
  /** False when sent from a service page, before the visitor finishes the contact form. */
  confirmed: z.boolean().catch(false),
  page: optionalText(200),
  referrer: optionalText(500),
  [spamTrapName]: optionalText(100),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
