import { z } from "zod";

/**
 * The shape of a service. The database, the seed file and (later) the admin
 * forms all validate against this one definition.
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
const required = text.min(1);
const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a colour such as #0077b6");
/** Continues in the same background band as the section above it. */
const joined = z.boolean().optional();

const cardSchema = z.object({
  title: required,
  icon: text.optional(),
  color: color.optional(),
  mark: text.optional(),
  subtitle: text.optional(),
  text: text.optional(),
  pointsLabel: text.optional(),
  points: z.array(required).optional(),
  facts: z.array(z.object({ label: required, value: required })).optional(),
});

export const sectionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), heading: text.optional(), body: required }),
  z.object({
    type: z.literal("cards"),
    layout: z.enum(Object.keys(cardLayouts) as [CardLayout, ...CardLayout[]]).default("feature"),
    joined,
    heading: required,
    intro: text.optional(),
    note: text.optional(),
    items: z.array(cardSchema).min(1),
  }),
  z.object({
    type: z.literal("steps"),
    color: color.optional(),
    heading: required,
    intro: text.optional(),
    note: text.optional(),
    items: z.array(z.object({ title: required, text: text.optional() })).min(1),
  }),
  z.object({
    type: z.literal("table"),
    heading: required,
    intro: text.optional(),
    columns: z.array(required).min(2),
    rows: z.array(z.array(text)).min(1),
  }),
  z.object({
    type: z.literal("split"),
    heading: required,
    body: required,
    asideHeading: required,
    asideBody: text.optional(),
    asidePoints: z.array(required).optional(),
    asideNote: text.optional(),
  }),
  z.object({
    type: z.literal("faq"),
    heading: required,
    intro: text.optional(),
    items: z.array(z.object({ question: required, answer: required })).min(1),
  }),
]);

export const serviceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  name: required,
  title: required,
  tagline: text.default(""),
  icon: text.default("file-text"),
  summary: required,
  features: z.array(required).default([]),
  priceLabel: text.default(""),
  order: z.number().int().default(0),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seoTitle: text.default(""),
  seoDescription: text.default(""),
  sections: z.array(sectionSchema).default([]),
  /** Set by the database. Starter content does not have it. */
  updatedAt: z.date().optional(),
});

export type ServiceSection = z.infer<typeof sectionSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type SectionOf<T extends ServiceSection["type"]> = Extract<ServiceSection, { type: T }>;
