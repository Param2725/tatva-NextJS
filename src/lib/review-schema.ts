import { z } from "zod";

/** The shape of a client's letter. The database, the seed file and the admin editor all validate against this. */

const text = z.string().trim();

/** A draft may have gaps, but needs a company to be found in the list. A published review may not. */
function buildSchema(isDraft: boolean) {
  const required = isDraft ? text : text.min(1, "Fill this in");

  return z
    .object({
      name: text.default(""),
      role: text.default(""),
      company: text.min(1, "Fill this in"),
      /** What the client came for, such as "GeM Registration". */
      service: required,
      /** The letter, with an empty line between paragraphs. */
      text: required,
      rating: z.coerce.number().int().min(1).max(5).default(5),
      /** Shown in the circle. Worked out from the name when empty. */
      initials: text.max(3, "Use 3 letters or fewer").default(""),
      order: z.number().default(0),
      status: z.enum(["draft", "published", "archived"]).default("draft"),
      updatedAt: z.date().optional(),
    })
    .superRefine((review, context) => {
      if (isDraft || review.name || review.role) return;
      context.addIssue({ code: "custom", path: ["name"], message: "Fill in the name, or at least the job title" });
    });
}

/** Everything a published review needs. */
export const reviewSchema = buildSchema(false);
/** Same shape, but only the company is required. */
export const reviewDraftSchema = buildSchema(true);

export type Review = z.infer<typeof reviewSchema>;
export type ReviewStatus = Review["status"];

/** What the website needs to draw a review. */
export type ShownReview = Pick<Review, "name" | "role" | "company" | "service" | "text" | "rating" | "initials"> & {
  id: string;
  color: string;
};

const colors = ["#0077b6", "#023e8a", "#00b4d8", "#0096c7"];

function toInitials(name: string) {
  const words = name.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) ?? [];
  return words
    .slice(0, 2)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

/** Colours take turns by position, so neighbours always differ. */
export function toShownReview(review: Omit<Review, "updatedAt">, id: string, position: number): ShownReview {
  const { name, role, company, service, text, rating } = review;
  const initials = review.initials || toInitials(name || company);
  return { id, name, role, company, service, text, rating, initials, color: colors[position % colors.length] ?? "#0077b6" };
}
