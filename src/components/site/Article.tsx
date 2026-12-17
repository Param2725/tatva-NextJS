import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { headingsIn, plainText, type Block, type InlineNode, type Mark, type PostBody } from "@/lib/post-body";
import { toSlug } from "@/lib/slug";

/** Adds bold, italic or a link around some text. */
function withMark(content: ReactNode, mark: Mark) {
  if (mark.type === "bold") return <strong>{content}</strong>;
  if (mark.type === "italic") return <em>{content}</em>;
  const { href } = mark.attrs;
  if (href.startsWith("/")) return <Link href={href}>{content}</Link>;
  return /^https?:/i.test(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <a href={href}>{content}</a>
  );
}

function Inline({ nodes = [] }: { nodes?: InlineNode[] }) {
  return nodes.map((node, index) => (
    <Fragment key={index}>
      {node.type === "hardBreak" ? <br /> : (node.marks ?? []).reduce<ReactNode>(withMark, node.text)}
    </Fragment>
  ));
}

type BlockProps = { block: Block; headingId?: string };

function BlockView({ block, headingId }: BlockProps) {
  switch (block.type) {
    case "paragraph":
      // An empty paragraph only adds a gap, which the styles already give.
      return block.content?.length ? (
        <p>
          <Inline nodes={block.content} />
        </p>
      ) : null;
    case "heading": {
      const Heading = block.attrs.level === 2 ? "h2" : "h3";
      return plainText(block).trim() ? (
        <Heading id={headingId}>
          <Inline nodes={block.content} />
        </Heading>
      ) : null;
    }
    case "image":
      return <Image {...block.attrs} alt={block.attrs.alt} sizes="(min-width: 1280px) 780px, 100vw" />;
    case "bulletList":
    case "orderedList": {
      const items = block.content.map((item, index) => (
        <li key={index}>
          <Blocks blocks={item.content} />
        </li>
      ));
      return block.type === "bulletList" ? <ul>{items}</ul> : <ol start={block.attrs?.start}>{items}</ol>;
    }
    case "blockquote":
      return (
        <blockquote>
          <Blocks blocks={block.content} />
        </blockquote>
      );
    case "table":
      return (
        <div role="region" aria-label="Table" tabIndex={0} className="tableWrapper">
          <table>
            <tbody>
              {block.content.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.content?.map((cell, index) => {
                    const Cell = cell.type === "tableHeader" ? "th" : "td";
                    return (
                      <Cell key={index} colSpan={cell.attrs?.colspan} rowSpan={cell.attrs?.rowspan}>
                        <Blocks blocks={cell.content} />
                      </Cell>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function Blocks({ blocks = [] }: { blocks?: Block[] }) {
  return blocks.map((block, index) => <BlockView key={index} block={block} />);
}

/** The text of a post. Its look is the `article` class in globals.css, which the editor shares. */
export function Article({ body }: { body: PostBody }) {
  const headings = headingsIn(body, toSlug);
  let next = 0;

  return (
    <div className="article">
      {body.content.map((block, index) => (
        <BlockView key={index} block={block} headingId={block.type === "heading" ? headings[next++]?.id : undefined} />
      ))}
    </div>
  );
}
