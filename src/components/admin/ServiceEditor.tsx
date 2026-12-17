"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { saveService } from "@/app/admin/(panel)/services/actions";
import { IconField, IssuesContext, LinesField, TextArea, TextField } from "@/components/admin/editor/fields";
import { SectionList, type KeyedSection } from "@/components/admin/editor/SectionList";
import { ServicePreview } from "@/components/admin/editor/ServicePreview";
import { buttons, statusDots, statusLabels } from "@/components/admin/styles";
import { AdminLink, useUnsavedChanges } from "@/components/admin/UnsavedChanges";
import { checkService } from "@/lib/admin/check-service";
import type { EditableService } from "@/lib/admin/services";
import type { Service, ServiceStatus } from "@/lib/service-schema";

type Form = Omit<Service, "sections" | "updatedAt"> & { sections: KeyedSection[] };
type Saved = { version: string; form: Form };
type Notice = { text: string; isConflict?: boolean };

const timeFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

function toForm({ updatedAt, sections, ...service }: Service): Form {
  return { ...service, sections: sections.map((section, index) => ({ ...section, key: `saved-${index}` })) };
}

/** What is checked and saved: no keys, and no values left over from another card style. */
function toService({ sections, ...form }: Form): Service {
  return {
    ...form,
    sections: sections.map(({ key, ...section }) =>
      section.type === "cards" && section.layout !== "limits"
        ? { ...section, items: section.items.map((item) => ({ ...item, facts: undefined })) }
        : section,
    ),
  };
}

/** "GST & Tax Filing" becomes "gst-and-tax-filing". */
function toSlug(name: string) {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 100);
}

/** Unsaved work is kept in the browser tab, in case the page is left by accident. */
const backup = {
  read(key: string): Saved | null {
    try {
      return JSON.parse(sessionStorage.getItem(key) ?? "null") as Saved | null;
    } catch {
      return null;
    }
  },
  write(key: string, value: Saved | null) {
    try {
      if (value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
    } catch {
      // Storage can be full or blocked. The warning before leaving still works.
    }
  },
};

export function ServiceEditor({ id, version, service }: Omit<EditableService, "id"> & { id: string | null }) {
  const router = useRouter();
  const [saved, setSaved] = useState<Saved>(() => ({ version, form: toForm(service) }));
  const [form, setForm] = useState(saved.form);
  const [openKeys, setOpenKeys] = useState<ReadonlySet<string>>(
    () => new Set(id ? [] : saved.form.sections.map((section) => section.key)),
  );
  const [view, setView] = useState<"edit" | "preview">("edit");
  // Messages appear only after a save was tried, and then follow what is typed.
  const [checkAs, setCheckAs] = useState<ServiceStatus>();
  const [takenSlug, setTakenSlug] = useState<string>();
  const [removed, setRemoved] = useState<{ name: string; form: Form }>();
  const [notice, setNotice] = useState<Notice>();
  const [isPending, startTransition] = useTransition();

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved.form), [form, saved.form]);
  const issues = useMemo(() => {
    const found = checkAs ? (checkService({ ...toService(form), status: checkAs }).issues ?? {}) : {};
    return takenSlug === form.slug ? { ...found, slug: "Another page uses this address. Choose a different one." } : found;
  }, [checkAs, form, takenSlug]);

  const backupKey = `tatva-service:${id ?? "new"}`;
  const clearBackup = () => backup.write(backupKey, null);
  useUnsavedChanges(isDirty, clearBackup);

  useEffect(() => {
    const left = backup.read(backupKey);
    if (!left) return;
    const timer = setTimeout(() => {
      setForm(left.form);
      setSaved((current) => ({ ...current, version: left.version }));
      setNotice({ text: "Your unsaved changes from before are back." });
    });
    return () => clearTimeout(timer);
  }, [backupKey]);

  useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => backup.write(backupKey, { version: saved.version, form }), 400);
    return () => clearTimeout(timer);
  }, [backupKey, form, isDirty, saved.version]);

  function change(changes: Partial<Form>, removedName?: string) {
    setRemoved(removedName ? { name: removedName, form } : undefined);
    setForm({ ...form, ...changes });
  }

  function changeName(name: string) {
    // The address follows the name until it is edited or the service is saved.
    const followsName = !id && form.slug === toSlug(form.name);
    change({ name, ...(followsName ? { slug: toSlug(name) } : {}) });
  }

  function toggleSection(key: string) {
    setOpenKeys((keys) => {
      const next = new Set(keys);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  function showIssues(found: Record<string, string>) {
    setNotice(undefined);
    setView("edit");
    const keys = Object.keys(found).map((path) => form.sections[Number(path.match(/^sections\.(\d+)/)?.[1])]?.key);
    setOpenKeys((open) => new Set([...open, ...keys.filter((key) => key !== undefined)]));
    // Wait for closed sections to open.
    setTimeout(() => document.querySelector<HTMLElement>("main [aria-invalid], main [data-issue]")?.focus(), 50);
  }

  function save(status: ServiceStatus, overwrite = false) {
    const sent = { ...form, status };
    const { issues: found } = checkService(toService(sent));
    setCheckAs(status);
    if (found) return showIssues(found);

    startTransition(async () => {
      const result = await saveService({
        id,
        version: overwrite ? null : saved.version,
        service: toService(sent),
      }).catch(() => null); // Rejects when the connection is lost.

      if (!result?.ok) {
        if (result?.issues?.slug) setTakenSlug(form.slug);
        if (result?.issues) return showIssues(result.issues);
        setNotice({
          text: result?.message ?? "Nothing was saved. Check your internet connection, then try again.",
          isConflict: result?.isConflict,
        });
        return;
      }
      setSaved({ version: result.version, form: sent });
      // Keep anything typed while this was being saved.
      setForm((current) => ({ ...current, status }));
      setCheckAs(undefined);
      setRemoved(undefined);
      setNotice(undefined);
      clearBackup();
      if (!id) router.replace(`/admin/services/${result.id}`);
    });
  }

  function discard() {
    if (!window.confirm("Throw away your unsaved changes?")) return;
    clearBackup();
    // The version may be an old one after changes were brought back, so load the page again.
    window.setTimeout(() => window.location.reload());
    setForm(saved.form);
  }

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
    <>
      <AdminLink
        href="/admin/services"
        className="mb-4 inline-flex items-center gap-1.5 rounded text-sm font-medium text-gray-700 hover:text-navy hover:underline"
      >
        <ArrowLeft size={16} aria-hidden />
        All services
      </AdminLink>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold break-words text-navy">
            {form.name || (id ? "Untitled service" : "Add a service")}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
            <span className="flex items-center gap-2 font-medium">
              <span className={`size-2 rounded-full ${statusDots[status]}`} aria-hidden />
              {statusLabels[status]}
            </span>
            {status === "published" ? (
              <a
                href={`/services/${saved.form.slug}`}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 text-blue underline"
              >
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

      {view === "preview" ? <ServicePreview service={toService(form)} /> : null}

      {/* Stays in place while the preview shows, so open icon lists and scroll positions are kept. */}
      <IssuesContext value={issues}>
        <div hidden={view === "preview"} className="space-y-10">
          <Part title="Basics">
            <TextField
              label="Name"
              hint="Used on the homepage card, in the footer and in the enquiry form."
              path="name"
              value={form.name}
              onChange={changeName}
            />
            <TextField
              label="Page heading"
              hint="The large heading at the top of the service page."
              path="title"
              value={form.title}
              onChange={(title) => change({ title })}
            />
            <TextField
              label="Line under the heading"
              hint="Optional."
              path="tagline"
              value={form.tagline}
              onChange={(tagline) => change({ tagline })}
            />
            <TextField
              label="Page address"
              prefix="/services/"
              hint={
                status !== "draft" && form.slug !== saved.form.slug
                  ? `Visitors who open /services/${saved.form.slug} will be sent to the new address.`
                  : "Short, with the words people search for. Try not to change it later."
              }
              path="slug"
              value={form.slug}
              onChange={(slug) => change({ slug })}
            />
          </Part>

          <Part title="Homepage card" about="Shown on the homepage and on the page that lists all services.">
            <IconField label="Icon" value={form.icon} onChange={(icon) => change({ icon })} />
            <TextArea
              label="Short description"
              path="summary"
              value={form.summary}
              onChange={(summary) => change({ summary })}
            />
            <LinesField
              label="Highlights"
              hint="One per line. Three or four work best."
              path="features"
              value={form.features}
              onChange={(features) => change({ features })}
            />
            <TextField
              label="Starting price"
              hint="Optional, such as ₹2,999."
              path="priceLabel"
              value={form.priceLabel}
              onChange={(priceLabel) => change({ priceLabel })}
            />
          </Part>

          <section aria-labelledby="part-content">
            <h2 id="part-content" className="text-lg font-bold text-navy">
              Page content
            </h2>
            <p className="mt-1 mb-4 text-sm text-gray-700">
              Sections appear on the page in this order. Text placed first sits beside the enquiry form.
            </p>
            <SectionList
              sections={form.sections}
              openKeys={openKeys}
              onToggle={toggleSection}
              onChange={(sections, removedName) => change({ sections }, removedName)}
            />
          </section>

          <Part title="Google search" about="Optional. Without these, Google sees the page heading and short description.">
            <TextField
              label="Title in search results"
              hint={`${form.seoTitle.length} characters. Google shows about 60.`}
              path="seoTitle"
              value={form.seoTitle}
              onChange={(seoTitle) => change({ seoTitle })}
            />
            <TextArea
              label="Description in search results"
              hint={`${form.seoDescription.length} characters. Google shows about 155.`}
              path="seoDescription"
              value={form.seoDescription}
              onChange={(seoDescription) => change({ seoDescription })}
            />
            <div>
              <p className="mb-2 text-sm font-semibold text-gray-800">How it may look on Google</p>
              <div className="max-w-xl rounded-lg border border-gray-200 p-4">
                <p className="truncate text-sm text-gray-700">tatvaconsultancy.in/services/{form.slug}</p>
                <p className="truncate text-xl text-[#1a0dab]">
                  {form.seoTitle || `${form.title || form.name || "Page heading"} | Tatva Consultancy`}
                </p>
                <p className="line-clamp-2 text-sm text-gray-700">
                  {form.seoDescription || form.summary || "Short description"}
                </p>
              </div>
            </div>
          </Part>
        </div>
      </IssuesContext>

      <div data-save-bar className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 mt-10 rounded-xl border border-gray-300 bg-white px-4 py-3 shadow-lg sm:px-6">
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
                  <button
                    type="button"
                    onClick={() => {
                      setForm(removed.form);
                      setRemoved(undefined);
                    }}
                    className="font-semibold text-blue underline"
                  >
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
              <button type="button" onClick={discard} className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100">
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
    </>
  );
}

function Part({ title, about, children }: { title: string; about?: string; children: ReactNode }) {
  const id = `part-${toSlug(title)}`;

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
