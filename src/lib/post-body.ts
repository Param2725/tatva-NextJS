import { z } from "zod";

/**
 * The text of a blog post, as the editor stores it: a tree of paragraphs,
 * headings, lists, quotes, pictures and tables. Anything not listed here is
 * dropped or refused, so a post can never carry scripts or stray HTML.
 */

export type Mark = { type: "bold" } | { type: "italic" } | { type: "link"; attrs: { href: string } };
export type InlineNode = { type: "text"; marks?: Mark[]; text: string } | { type: "hardBreak" };
export type Picture = { src: string; alt: string; width: number; height: number };
export type TableCell = {
  type: "tableHeader" | "tableCell";
  attrs?: { colspan?: number; rowspan?: number };
  content?: Block[];
};
export type ListItem = { type: "listItem"; content?: Block[] };
export type Block =
  | { type: "paragraph"; content?: InlineNode[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: InlineNode[] }
  | { type: "image"; attrs: Picture }
  | { type: "bulletList"; content: ListItem[] }
  | { type: "orderedList"; attrs?: { start?: number }; content: ListItem[] }
  | { type: "blockquote"; content: Block[] }
  | { type: "table"; content: { type: "tableRow"; content?: TableCell[] }[] };
export type PostBody = { type: "doc"; content: Block[] };

export const emptyBody: PostBody = { type: "doc", content: [{ type: "paragraph" }] };

/** Web, email and phone links, pages of this site, and headings on the same page. */
const safeHref = /^(?:https?:\/\/[^\s/]|mailto:\S|tel:\+?\d|\/(?![/\\])|#)\S*$/i;
export const isSafeHref = (href: string) => safeHref.test(href);

/** Pictures uploaded in the admin. Pictures on other websites are not allowed. */
const pictureSrc = /^\/media\/([0-9a-f]{32})\.webp$/;
export const pictureId = (src: string) => src.match(pictureSrc)?.[1];

export const pictureSchema = z.object({
  src: z.string().regex(pictureSrc, "Upload this picture again"),
  alt: z
    .string()
    .nullish()
    .transform((alt) => alt?.trim() ?? ""),
  width: z.coerce.number().int().positive(),
  height: z.coerce.number().int().positive(),
});

const markSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({ type: z.literal("link"), attrs: z.object({ href: z.string().refine(isSafeHref, "Check the links in the text") }) }),
]);

const inline = z
  .array(
    z.discriminatedUnion("type", [
      z.object({ type: z.literal("text"), marks: z.array(markSchema).optional(), text: z.string() }),
      z.object({ type: z.literal("hardBreak") }),
    ]),
  )
  .optional();

const blocks: z.ZodType<Block[]> = z.lazy(() => z.array(blockSchema));
const listItems = z.array(z.object({ type: z.literal("listItem"), content: blocks.optional() }));
const span = z.number().int().min(1).max(50).optional();

const blockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("paragraph"), content: inline }),
  z.object({ type: z.literal("heading"), attrs: z.object({ level: z.literal([2, 3]) }), content: inline }),
  z.object({ type: z.literal("image"), attrs: pictureSchema }),
  z.object({ type: z.literal("bulletList"), content: listItems }),
  z.object({
    type: z.literal("orderedList"),
    attrs: z.object({ start: z.number().int().optional() }).optional(),
    content: listItems,
  }),
  z.object({ type: z.literal("blockquote"), content: blocks }),
  z.object({
    type: z.literal("table"),
    content: z.array(
      z.object({
        type: z.literal("tableRow"),
        content: z
          .array(
            z.object({
              type: z.enum(["tableHeader", "tableCell"]),
              attrs: z.object({ colspan: span, rowspan: span }).optional(),
              content: blocks.optional(),
            }),
          )
          .optional(),
      }),
    ),
  }),
]);

export const bodySchema = z.object({ type: z.literal("doc"), content: z.array(blockSchema) });

/** Every picture in the text, wherever it sits. */
export function picturesIn(node: unknown): Picture[] {
  const { type, attrs, content } = node as { type?: string; attrs?: Picture; content?: unknown[] };
  if (type === "image" && attrs) return [attrs];
  return content?.flatMap(picturesIn) ?? [];
}

/** The words in part of the text, without formatting. */
export function plainText(node: unknown): string {
  const { text, content } = node as { text?: string; content?: unknown[] };
  return text ?? content?.map(plainText).join("") ?? "";
}

export type BodyHeading = { id: string; text: string; level: 2 | 3 };

/** The headings in order, each with an address of its own to link to. */
export function headingsIn(body: PostBody, toId: (text: string) => string): BodyHeading[] {
  const used = new Map<string, number>();
  return body.content.flatMap((block) => {
    if (block.type !== "heading") return [];
    const text = plainText(block).trim();
    const base = toId(text) || "section";
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return { id: count > 1 ? `${base}-${count}` : base, text, level: block.attrs.level };
  });
}
