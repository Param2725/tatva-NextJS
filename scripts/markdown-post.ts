/**
 * Reads a starter blog post written in a small part of Markdown: front matter,
 * "##" and "###" headings, paragraphs, "-" and "1." lists, tables, **bold**,
 * *italic* and [links](/path). Anything else is kept as plain text.
 */
import type { Block, InlineNode, Mark, PostBody, TableCell } from "@/lib/post-body";

function inline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) nodes.push({ type: "text", text: text.slice(last, match.index) });
    const [, bold, italic, label = "", href = ""] = match;
    const mark: Mark = bold ? { type: "bold" } : italic ? { type: "italic" } : { type: "link", attrs: { href } };
    nodes.push({ type: "text", marks: [mark], text: bold ?? italic ?? label });
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push({ type: "text", text: text.slice(last) });
  return nodes;
}

const paragraph = (text: string): Block => ({ type: "paragraph", content: inline(text) });
const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

function table(rows: string[]): Block {
  const [header = "", , ...body] = rows;
  const row = (line: string, type: TableCell["type"]) => ({
    type: "tableRow" as const,
    content: cells(line).map((text): TableCell => ({ type, content: [text ? paragraph(text) : { type: "paragraph" }] })),
  });
  return { type: "table", content: [row(header, "tableHeader"), ...body.map((line) => row(line, "tableCell"))] };
}

export function readMarkdownPost(source: string) {
  const [, front = "", text = ""] = source.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const fields = Object.fromEntries(
    front.split("\n").flatMap((line) => {
      const at = line.indexOf(":");
      return at > 0 ? [[line.slice(0, at).trim(), line.slice(at + 1).trim()]] : [];
    }),
  );

  const content: Block[] = [];
  for (const chunk of text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean)) {
    const lines = chunk.split("\n");
    const [, hashes, headingText] = chunk.match(/^(#{2,3}) (.+)$/) ?? [];
    if (hashes && headingText) content.push({ type: "heading", attrs: { level: hashes.length as 2 | 3 }, content: inline(headingText) });
    else if (lines.every((line) => line.startsWith("|"))) content.push(table(lines));
    else if (lines.every((line) => line.startsWith("- ")))
      content.push({ type: "bulletList", content: lines.map((line) => ({ type: "listItem", content: [paragraph(line.slice(2))] })) });
    else if (lines.every((line) => /^\d+\. /.test(line)))
      content.push({
        type: "orderedList",
        content: lines.map((line) => ({ type: "listItem", content: [paragraph(line.replace(/^\d+\. /, ""))] })),
      });
    else content.push(paragraph(lines.join(" ")));
  }
  const body: PostBody = { type: "doc", content };
  return { ...fields, body };
}
