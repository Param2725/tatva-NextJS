import { z } from "zod";

/**
 * The shape of a service. The database, the seed file and (later) the admin
 * forms all validate against this one definition.
 *
 * Longer text fields accept light formatting: **bold**, blank lines between
 * paragraphs, and lines starting with "- " for lists.
 */

export const serviceGroups = {
  start: "Start and protect a business",
  government: "Win government work",
  industry: "Run a factory",
  finance: "Fund your growth",
} as const;

const text = z.string().trim();
const required = text.min(1);

const cardSchema = z.object({
  title: required,
  icon: text.optional(),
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
    heading: required,
    intro: text.optional(),
    note: text.optional(),
    items: z.array(cardSchema).min(1),
  }),
  z.object({
    type: z.literal("steps"),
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
  group: z.enum(Object.keys(serviceGroups) as [ServiceGroup, ...ServiceGroup[]]),
  icon: text.default("file-text"),
  summary: required,
  features: z.array(required).default([]),
  timeline: text.default(""),
  priceLabel: text.default(""),
  order: z.number().int().default(0),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seoTitle: text.default(""),
  seoDescription: text.default(""),
  sections: z.array(sectionSchema).default([]),
});

export type ServiceGroup = keyof typeof serviceGroups;
export type ServiceSection = z.infer<typeof sectionSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type SectionOf<T extends ServiceSection["type"]> = Extract<ServiceSection, { type: T }>;
