import { Fragment } from "react";

/** Renders **bold** inside a line of text. */
export function Inline({ children }: { children: string }) {
  return children
    .split(/\*\*(.+?)\*\*/g)
    .map((part, index) =>
      index % 2 ? (
        <strong key={index} className="font-semibold text-navy">
          {part}
        </strong>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    );
}

/** Renders paragraphs separated by blank lines, and "- " lines as a list. */
export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/).filter(Boolean);

  return (
    <div className={`grid gap-4 ${className}`}>
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return <BulletList key={index} items={lines.map((line) => line.slice(2))} />;
        }
        return (
          <p key={index}>
            <Inline>{block}</Inline>
          </p>
        );
      })}
    </div>
  );
}

export function BulletList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`grid list-disc gap-2 pl-5 marker:text-orange ${className}`}>
      {items.map((item) => (
        <li key={item} className="pl-1">
          <Inline>{item}</Inline>
        </li>
      ))}
    </ul>
  );
}
