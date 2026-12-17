import { CircleCheck } from "lucide-react";
import { Fragment, type ReactNode } from "react";

const boldColors = { blue: "text-blue", orange: "text-orange" };

/** Renders **bold** inside a line. It is navy unless followed by {blue} or {orange}. */
export function Inline({ children }: { children: string }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(/\*\*(.+?)\*\*(?:\{(blue|orange)\})?/g)) {
    parts.push(
      <Fragment key={end}>{children.slice(end, match.index)}</Fragment>,
      <strong key={`bold-${end}`} className={boldColors[match[2] as "blue" | "orange"] ?? "text-navy"}>
        {match[1]}
      </strong>,
    );
    end = match.index + match[0].length;
  }
  return [...parts, <Fragment key={end}>{children.slice(end)}</Fragment>];
}

type Block = { type: "text"; text: string } | { type: "list"; items: string[] };

/** Splits on blank lines. A block whose lines all start with "- " is a list. */
export function parseBlocks(text: string): Block[] {
  return text
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n");
      return lines.every((line) => line.startsWith("- "))
        ? { type: "list", items: lines.map((line) => line.slice(2)) }
        : { type: "text", text: block };
    });
}

/** Paragraphs and lists, styled by `className` on the wrapper. */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {parseBlocks(text).map((block, index) =>
        block.type === "text" ? (
          <p key={index}>
            <Inline>{block.text}</Inline>
          </p>
        ) : (
          <ul key={index} className="space-y-3 text-left">
            {block.items.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CircleCheck className="mt-[0.3em] size-[1.1em] shrink-0 text-blue" aria-hidden />
                <span>
                  <Inline>{item}</Inline>
                </span>
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
