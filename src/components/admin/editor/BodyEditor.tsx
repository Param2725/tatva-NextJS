"use client";

import { Image } from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Redo2,
  Table as TableIcon,
  TextQuote,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useContext, useEffect, useRef, useState, type FormEvent } from "react";
import { GroupIssue, IssuesContext } from "@/components/admin/editor/fields";
import { pictureTypes, uploadPicture } from "@/components/admin/editor/upload-picture";
import { buttons, inputClass } from "@/components/admin/styles";
import { isSafeHref, pictureId, type PostBody } from "@/lib/post-body";

/* The same parts as post-body.ts allows. Anything else is dropped when pasted. */
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => isSafeHref(url) },
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
  }),
  Image.extend({
    // Pictures copied from other websites are left out. They would break when that site changes.
    parseHTML: () => [{ tag: "img[src]", getAttrs: (image) => (pictureId(image.getAttribute("src") ?? "") ? null : false) }],
  }),
  TableKit.configure({ table: { resizable: false, renderWrapper: true } }),
];

/** Word and Google Docs use other heading sizes than a post does. */
const fitHeadings = (html: string) =>
  html.replace(/<(\/?)h1\b/gi, "<$1h2").replace(/<(\/?)h[4-6]\b/gi, "<$1h3");

/** Completes an address typed without its beginning. */
function toHref(typed: string) {
  const text = typed.trim();
  if (!text || isSafeHref(text)) return text;
  return /^[^\s/@]+@[^\s/@]+$/.test(text) ? `mailto:${text}` : `https://${text}`;
}

const toolClass =
  "flex size-9 shrink-0 items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-35 aria-pressed:bg-navy aria-pressed:text-white";
const textToolClass = "rounded-md px-2.5 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200";

type ToolProps = { icon: LucideIcon; label: string; isOn?: boolean; isOff?: boolean; onClick: () => void };

function Tool({ icon: Icon, label, isOn, isOff, onClick }: ToolProps) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={isOn} disabled={isOff} onClick={onClick} className={toolClass}>
      <Icon size={17} aria-hidden />
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px shrink-0 bg-gray-300" aria-hidden />;

type Props = { value: PostBody; onChange: (body: PostBody) => void };

/** Where the post is written. It looks like the finished page. */
export function BodyEditor({ value, onChange }: Props) {
  const issue = useContext(IssuesContext).body;
  const shown = useRef(value);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const editor = useEditor({
    extensions,
    content: value,
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: {
        class: "article min-h-96 px-4 py-5 focus:outline-none sm:px-6",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Text of the post",
      },
      transformPastedHTML: fitHeadings,
      handlePaste: (_view, event) => takeFiles(event.clipboardData?.files),
      handleDrop: (_view, event, _slice, isMove) => !isMove && takeFiles(event.dataTransfer?.files),
    },
    onUpdate: ({ editor }) => {
      // Copied into plain objects, because others cannot be sent to a server action.
      shown.current = JSON.parse(JSON.stringify(editor.getJSON())) as PostBody;
      onChange(shown.current);
    },
  });

  // Follows changes made elsewhere, such as unsaved work that was brought back.
  useEffect(() => {
    if (!editor || value === shown.current) return;
    shown.current = value;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  /** Uploads pasted, dropped or chosen pictures. Returns false if there are none. */
  function takeFiles(files: FileList | null | undefined) {
    const pictures = [...(files ?? [])].filter((file) => file.type.startsWith("image/"));
    if (!pictures.length) return false;
    void (async () => {
      setError("");
      setIsUploading(true);
      for (const file of pictures) {
        const result = await uploadPicture(file);
        if ("message" in result) setError(result.message);
        else {
          // Goes after the selection, so it never replaces a selected picture.
          editor?.commands.insertContentAt(editor.state.selection.to, { type: "image", attrs: result.picture }, { updateSelection: true });
        }
      }
      setIsUploading(false);
    })();
    return true;
  }

  return (
    <div>
      <div
        className={`rounded-xl border bg-white focus-within:border-blue focus-within:ring-2 focus-within:ring-blue/25 ${
          issue ? "border-red-600" : "border-gray-400"
        }`}
      >
        {editor ? <Toolbar editor={editor} isUploading={isUploading} onFiles={takeFiles} /> : <div className="h-12 border-b border-gray-200" />}
        <EditorContent editor={editor} />
      </div>
      <div role="status" className="text-sm not-empty:mt-2">
        {isUploading ? "Uploading the picture…" : null}
        {error ? <p className="font-medium text-red-700">{error}</p> : null}
      </div>
      <div className="not-empty:mt-2">
        <GroupIssue path="body" />
      </div>
    </div>
  );
}

type ToolbarProps = { editor: Editor; isUploading: boolean; onFiles: (files: FileList | null) => void };

function Toolbar({ editor, isUploading, onFiles }: ToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [isLinking, setIsLinking] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      h2: editor.isActive("heading", { level: 2 }),
      h3: editor.isActive("heading", { level: 3 }),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      link: editor.isActive("link"),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      table: editor.isActive("table"),
      image: editor.isActive("image") ? String(editor.getAttributes("image").alt ?? "") : null,
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div className="sticky top-0 z-10 rounded-t-xl border-b border-gray-200 bg-gray-50">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 p-1.5">
        <Tool icon={Heading2} label="Heading" isOn={state.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
        <Tool icon={Heading3} label="Smaller heading" isOn={state.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
        <Divider />
        <Tool icon={Bold} label="Bold" isOn={state.bold} onClick={() => run().toggleBold().run()} />
        <Tool icon={Italic} label="Italic" isOn={state.italic} onClick={() => run().toggleItalic().run()} />
        <Tool icon={LinkIcon} label="Link" isOn={state.link || isLinking} onClick={() => setIsLinking(!isLinking)} />
        <Divider />
        <Tool icon={List} label="Bulleted list" isOn={state.bullets} onClick={() => run().toggleBulletList().run()} />
        <Tool icon={ListOrdered} label="Numbered list" isOn={state.numbers} onClick={() => run().toggleOrderedList().run()} />
        <Tool icon={TextQuote} label="Highlighted note" isOn={state.quote} onClick={() => run().toggleBlockquote().run()} />
        <Divider />
        <Tool icon={ImagePlus} label="Picture" isOff={isUploading} onClick={() => fileRef.current?.click()} />
        <Tool
          icon={TableIcon}
          label="Table"
          isOff={state.table}
          onClick={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        />
        <Divider />
        <Tool icon={Undo2} label="Undo" isOff={!state.canUndo} onClick={() => run().undo().run()} />
        <Tool icon={Redo2} label="Redo" isOff={!state.canRedo} onClick={() => run().redo().run()} />
        <input
          ref={fileRef}
          type="file"
          accept={pictureTypes}
          multiple
          aria-label="Pictures for the text"
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            onFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {isLinking ? <LinkForm editor={editor} onClose={() => setIsLinking(false)} /> : null}

      {state.table ? (
        <div role="toolbar" aria-label="Table" className="flex flex-wrap gap-0.5 border-t border-gray-200 p-1.5">
          <button type="button" className={textToolClass} onClick={() => run().addRowAfter().run()}>
            Add Row
          </button>
          <button type="button" className={textToolClass} onClick={() => run().addColumnAfter().run()}>
            Add Column
          </button>
          <button type="button" className={textToolClass} onClick={() => run().deleteRow().run()}>
            Remove Row
          </button>
          <button type="button" className={textToolClass} onClick={() => run().deleteColumn().run()}>
            Remove Column
          </button>
          <button type="button" className={textToolClass} onClick={() => run().toggleHeaderRow().run()}>
            Heading Row
          </button>
          <button type="button" className={textToolClass} onClick={() => run().deleteTable().run()}>
            Remove Table
          </button>
        </div>
      ) : null}

      {state.image !== null ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-gray-200 p-2.5">
          <label htmlFor="picture-alt" className="text-sm font-semibold text-gray-800">
            What the picture shows
          </label>
          <input
            id="picture-alt"
            value={state.image}
            onChange={(event) => editor.commands.updateAttributes("image", { alt: event.target.value })}
            autoComplete="off"
            className={`${inputClass} min-w-48 flex-1`}
          />
          <button type="button" className={textToolClass} onClick={() => run().deleteSelection().run()}>
            Remove Picture
          </button>
        </div>
      ) : null}
    </div>
  );
}

function LinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [href, setHref] = useState(() => String(editor.getAttributes("link").href ?? ""));
  const [error, setError] = useState("");
  const hasLink = editor.isActive("link");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // The page's own form must not be sent.
    event.stopPropagation();
    const address = toHref(href);
    if (!isSafeHref(address)) return setError("Type a web address, such as gst.gov.in, or a page of this site, such as /contact.");

    const { empty } = editor.state.selection;
    const chain = editor.chain().focus();
    if (empty && !hasLink) {
      chain.insertContent({ type: "text", text: href.trim(), marks: [{ type: "link", attrs: { href: address } }] }).run();
    } else {
      chain.extendMarkRange("link").setLink({ href: address }).run();
    }
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 p-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label htmlFor="link-address" className="text-sm font-semibold text-gray-800">
          Link to
        </label>
        <input
          id="link-address"
          value={href}
          onChange={(event) => setHref(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onClose();
          }}
          // The form opens when its button is pressed, so this is where typing goes next.
          autoFocus
          autoComplete="off"
          spellCheck={false}
          placeholder="https://… or /services/gem-registration"
          aria-invalid={error ? true : undefined}
          aria-describedby="link-error"
          className={`${inputClass} min-w-48 flex-1`}
        />
        <button type="submit" className={buttons.primary}>
          Add Link
        </button>
        {hasLink ? (
          <button
            type="button"
            className={textToolClass}
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onClose();
            }}
          >
            Remove Link
          </button>
        ) : null}
      </div>
      <p id="link-error" role="alert" className="text-sm font-medium text-red-700 not-empty:mt-2">
        {error}
      </p>
    </form>
  );
}
