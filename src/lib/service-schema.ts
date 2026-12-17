import { z } from "zod";

/**
 * The shape of a service. The database, the seed file and the admin
 * editor all validate against this one definition.
 *
 * Longer text fields accept light formatting: **bold**, **bold**{blue},
 * **bold**{orange}, blank lines between paragraphs, and lines starting with
 * "- " for lists.
 */

/** How a group of cards is drawn on a service page. */
export const cardLayouts = {
  feature: "White cards with an icon, four to a row",
  accent: "Cards with a coloured icon, three to a row",
  points: "Cards with an icon and ticked points",
  compact: "Small cards with a plain icon",
  tiles: "One-line tiles with an icon",
  labels: "Larger one-line tiles with an icon",
  checklist: "Ticked items with a short explanation",
  numbered: "Centred cards, numbered",
  levels: "Cards with a coloured bar on top",
  limits: "Centred cards with label and value pairs",
  thresholds: "Centred cards with one large figure",
  figures: "Large figures with a caption",
  marks: "Wide cards with a figure in a coloured square",
  stages: "Two detailed cards with a highlighted note",
  rows: "Full-width cards with a coloured side bar",
  beside: "Text on the left with small cards on the right",
} as const;

export type CardLayout = keyof typeof cardLayouts;

const text = z.string().trim();
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a colour such as #0077b6").optional();
/** Optional fields left empty in the editor are dropped. */
const optionalText = text.transform((value) => value || undefined).optional();
const lines = z.array(text).transform((values) => values.filter(Boolean));
const optionalLines = lines.transform((values) => (values.length ? values : undefined)).optional();
/** Continues in the same background band as the section above it. */
const joined = z.boolean().optional();

/** A draft may have gaps. A published service may not. */
function buildSchema(isDraft: boolean) {
  const required = isDraft ? text : text.min(1, "Fill this in");
  const list = <T extends z.ZodType>(item: T) => (isDraft ? z.array(item) : z.array(item).min(1, "Add at least one"));

  const card = z.object({
    title: required,
    icon: optionalText,
    color,
    mark: optionalText,
    subtitle: optionalText,
    text: optionalText,
    pointsLabel: optionalText,
    points: optionalLines,
    facts: z
      .array(z.object({ label: required, value: required }))
      .transform((facts) => (facts.length ? facts : undefined))
      .optional(),
  });

  const section = z.discriminatedUnion("type", [
    z.object({ type: z.literal("text"), heading: optionalText, body: required }),
    z.object({
      type: z.literal("cards"),
      layout: z.enum(Object.keys(cardLayouts) as [CardLayout, ...CardLayout[]]).default("feature"),
      joined,
      heading: required,
      intro: optionalText,
      note: optionalText,
      items: list(card),
    }),
    z.object({
      type: z.literal("steps"),
      color,
      heading: required,
      intro: optionalText,
      note: optionalText,
      items: list(z.object({ title: required, text: optionalText })),
    }),
    z.object({
      type: z.literal("table"),
      heading: required,
      intro: optionalText,
      columns: isDraft ? z.array(text) : z.array(required).min(2, "Add at least two columns"),
      rows: list(z.array(text)),
    }),
    z.object({
      type: z.literal("split"),
      heading: required,
      body: required,
      asideHeading: required,
      asideBody: optionalText,
      asidePoints: optionalLines,
      asideNote: optionalText,
    }),
    z.object({
      type: z.literal("faq"),
      heading: required,
      intro: optionalText,
      items: list(z.object({ question: required, answer: required })),
    }),
  ]);

  return z.object({
    slug: z
      .string()
      .trim()
      .max(100, "Use 100 characters or fewer")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens, such as gem-registration"),
    name: text.min(1, "Fill this in"),
    title: required,
    tagline: text.default(""),
    icon: text.default("file-text"),
    summary: required,
    features: lines.default([]),
    priceLabel: text.default(""),
    order: z.number().int().default(0),
    status: z.enum(["draft", "published", "archived"]).default("draft"),
    seoTitle: text.default(""),
    seoDescription: text.default(""),
    sections: z.array(section).default([]),
    /** Set by the database. Starter content does not have it. */
    updatedAt: z.date().optional(),
  });
}

/** Everything a published service needs. */
export const serviceSchema = buildSchema(false);
/** Same shape, but only the name and address are required. */
export const serviceDraftSchema = buildSchema(true);

export type Service = z.infer<typeof serviceSchema>;
export type ServiceStatus = Service["status"];
export type ServiceSection = Service["sections"][number];
export type SectionOf<T extends ServiceSection["type"]> = Extract<ServiceSection, { type: T }>;
