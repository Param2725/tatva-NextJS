"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import { useId, type ReactNode } from "react";
import { IssuesContext, TextArea, TextField } from "@/components/admin/editor/fields";
import type { Editor } from "@/components/admin/editor/useEditor";
import { buttons, statusDots, statusLabels } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";

const timeFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

type Props = {
  editor: Editor;
  title: string;
  /** The list this belongs to. */
  list: { href: string; label: string };
  /** Address of the saved page on the website. */
  path: string;
  preview: ReactNode;
  children: ReactNode;
};

/** Title, edit and preview buttons, the fields, and the save bar. */
export function EditorFrame({ editor, title, list, path, preview, children }: Props) {
  const { saved, view, setView } = editor;
  const { status } = saved.form;

  return (
    <>
      <AdminLink
        href={list.href}
        className="mb-4 inline-flex items-center gap-1.5 rounded text-sm font-medium text-gray-700 hover:text-navy hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        {list.label}
      </AdminLink>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words text-navy">{title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
            <span className="flex items-center gap-2 font-medium">
              <span className={`size-2 rounded-full ${statusDots[status]}`} aria-hidden />
              {statusLabels[status]}
            </span>
            {status === "published" ? (
              <a href={path} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-blue underline">
                View on the website
                <ExternalLink size={14} aria-hidden />
              </a>
            ) : null}
          </p>
        </div>
        <div role="group" aria-label="View" className="flex rounded-lg border border-gray-300 bg-white p-1">
          {(["edit", "preview"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={view === name}
              onClick={() => setView(name)}
              className="rounded-md px-4 py-1.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 aria-pressed:bg-navy aria-pressed:text-white"
            >
              {name === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
        </div>
      </div>

      {view === "preview" ? preview : null}

      {/* Stays in place while the preview shows, so open lists and scroll positions are kept. */}
      <IssuesContext value={editor.issues}>
        <div hidden={view === "preview"} className="space-y-10">
          {children}
        </div>
      </IssuesContext>

      <SaveBar editor={editor} />
    </>
  );
}

function SaveBar({ editor }: { editor: Editor }) {
  const { saved, issues, notice, removed, isPending, isDirty, save } = editor;
  const { status } = saved.form;
  const issueCount = Object.keys(issues).length;
  const message =
    issueCount > 0 ? `${issueCount} ${issueCount === 1 ? "detail needs" : "details need"} attention.` : notice?.text;
  const state = isPending
    ? "Saving…"
    : isDirty
      ? "Unsaved changes"
      : saved.version
        ? `Saved ${timeFormat.format(new Date(saved.version))}`
        : "Not saved yet";

  return (
    <div
      data-save-bar
      className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 mt-10 rounded-xl border border-gray-300 bg-white px-4 py-3 shadow-lg sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div role="status" className="min-w-0 flex-1 basis-36 text-sm text-gray-800">
          <p>
            {message && !isPending ? <span className="font-semibold">{message} </span> : null}
            {notice?.isConflict && !isPending ? (
              <button type="button" onClick={() => save(status, true)} className="font-semibold text-blue underline">
                Save Mine Anyway
              </button>
            ) : removed ? (
              <>
                {removed.name} removed.{" "}
                <button type="button" onClick={editor.undoRemove} className="font-semibold text-blue underline">
                  Undo
                </button>
              </>
            ) : (
              state
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDirty && !isPending ? (
            <button
              type="button"
              onClick={editor.discard}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              Discard
            </button>
          ) : null}
          {status === "draft" ? (
            <>
              <button type="button" disabled={isPending} onClick={() => save("draft")} className={buttons.secondary}>
                Save Draft
              </button>
              <button type="button" disabled={isPending} onClick={() => save("published")} className={buttons.primary}>
                Publish
              </button>
            </>
          ) : (
            <button type="button" disabled={isPending || !isDirty} onClick={() => save(status)} className={buttons.primary}>
              Save Changes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** A titled group of fields. */
export function Part({ title, about, children }: { title: string; about?: string; children: ReactNode }) {
  const id = useId();

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-lg font-bold text-navy">
        {title}
      </h2>
      {about ? <p className="mt-1 text-sm text-gray-700">{about}</p> : null}
      <div className="mt-4 space-y-5 rounded-xl border border-gray-200 bg-white p-4 sm:p-6">{children}</div>
    </section>
  );
}

type AddressProps = {
  prefix: string;
  value: string;
  /** The address in use now, if visitors may know it. */
  current?: string;
  onChange: (slug: string) => void;
};

export function AddressField({ prefix, value, current, onChange }: AddressProps) {
  return (
    <TextField
      label="Page address"
      prefix={prefix}
      hint={
        current && value !== current
          ? `Visitors who open ${prefix}${current} will be sent to the new address.`
          : "Short, with the words people search for. Try not to change it later."
      }
      path="slug"
      value={value}
      onChange={onChange}
    />
  );
}

type SearchFieldsProps = {
  title: string;
  description: string;
  /** What Google shows when the fields are empty. */
  fallback: { title: string; description: string };
  address: string;
  about: string;
  onChange: (changes: { seoTitle?: string; seoDescription?: string }) => void;
};

export function SearchFields({ title, description, fallback, address, about, onChange }: SearchFieldsProps) {
  return (
    <Part title="Google search" about={about}>
      <TextField
        label="Title in search results"
        hint={`${title.length} characters. Google shows about 60.`}
        path="seoTitle"
        value={title}
        onChange={(seoTitle) => onChange({ seoTitle })}
      />
      <TextArea
        label="Description in search results"
        hint={`${description.length} characters. Google shows about 155.`}
        path="seoDescription"
        value={description}
        onChange={(seoDescription) => onChange({ seoDescription })}
      />
      <div>
        <p className="mb-2 text-sm font-semibold text-gray-800">How it may look on Google</p>
        <div className="max-w-xl rounded-lg border border-gray-200 p-4">
          <p className="truncate text-sm text-gray-700">tatvaconsultancy.in{address}</p>
          <p className="truncate text-xl text-[#1a0dab]">{title || `${fallback.title} | Tatva Consultancy`}</p>
          <p className="line-clamp-2 text-sm text-gray-700">{description || fallback.description}</p>
        </div>
      </div>
    </Part>
  );
}
