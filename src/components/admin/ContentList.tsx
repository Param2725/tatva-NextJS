"use client";

import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useOptimistic, useState, useTransition, type DragEvent } from "react";
import { DeleteDialog } from "@/components/admin/DeleteDialog";
import { buttons, inputClass, statusDots, statusLabels } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import type { ActionResult } from "@/lib/admin/action";
import type { ServiceStatus } from "@/lib/service-schema";

/** A service, a blog post or a review. */
export type ContentRow = {
  id: string;
  name: string;
  /** Address on the website. */
  path: string;
  /** Shown below the name in place of the address. */
  detail?: string;
  status: ServiceStatus;
  updatedAt: string;
  icon?: string;
};

type Props = {
  items: ContentRow[];
  /** What one item is called, such as "service". Its plural adds an "s". */
  noun: string;
  /** Address of the list in the admin. */
  base: string;
  setStatus: (id: string, status: ServiceStatus) => Promise<ActionResult>;
  remove: (id: string, typedName: string) => Promise<ActionResult>;
  /** Saves a new order. Without it, items cannot be moved. */
  reorder?: (ids: string[]) => Promise<ActionResult>;
};

type Filter = "all" | ServiceStatus;
type Notice = { text: string; isError?: boolean; undo?: () => void };

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archive" },
];

const emptyText = (noun: string): Record<Filter, string> => ({
  all: `No ${noun}s yet. Add the first one to show it on the website.`,
  published: `No published ${noun}s. Publish a draft to show it on the website.`,
  draft: `No drafts. A new ${noun} stays a draft until you publish it.`,
  archived: `The archive is empty. Archived ${noun}s are kept here until you restore or delete them.`,
});

const matchesFilter = (item: ContentRow, filter: Filter) =>
  filter === "all" ? item.status !== "archived" : item.status === filter;

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

/** Moves one item to the place of another. */
function move(items: ContentRow[], id: string, targetId: string) {
  const from = items.findIndex((item) => item.id === id);
  const to = items.findIndex((item) => item.id === targetId);
  const moved = items[from];
  return moved ? items.toSpliced(from, 1).toSpliced(to, 0, moved) : items;
}

type RowButtonProps = { label: string; name: string; isPending: boolean; isDanger?: boolean; onClick: () => void };

function RowButton({ label, name, isPending, isDanger, onClick }: RowButtonProps) {
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={onClick}
      aria-label={`${label} ${name}`}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 ${
        isDanger ? "text-red-700 hover:bg-red-50" : "text-blue hover:bg-blue/10"
      }`}
    >
      {label}
    </button>
  );
}

/** Finds, orders, publishes and archives services, posts or reviews. */
export function ContentList({ items: saved, noun, base, setStatus, remove, reorder }: Props) {
  const params = useSearchParams();
  const search = params.get("q") ?? "";
  const filter = filters.find(({ value }) => value === params.get("show"))?.value ?? "all";

  // Shows a change at once. If the server refuses it, the saved list comes back.
  const [items, showItems] = useOptimistic(saved);
  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>();
  const [draggedId, setDraggedId] = useState<string>();
  const [toDelete, setToDelete] = useState<ContentRow>();

  const query = search.trim().toLowerCase();
  const shown = items.filter(
    (item) =>
      matchesFilter(item, filter) && (!query || `${item.name} ${item.detail ?? item.path}`.toLowerCase().includes(query)),
  );
  const canReorder = Boolean(reorder) && filter === "all" && !query;

  function setParam(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  }

  function apply(changed: ContentRow[], action: () => Promise<ActionResult>, success: Notice) {
    startTransition(async () => {
      showItems(changed);
      // Rejects when the connection is lost.
      const result = await action().catch(() => null);
      if (result?.ok) setNotice(success);
      else setNotice({ text: result?.message ?? "Nothing was saved. Check your internet connection.", isError: true });
    });
  }

  function changeStatus(item: ContentRow, status: ServiceStatus, text: string, canUndo = true) {
    const undo = () => changeStatus({ ...item, status }, item.status, "Change undone.", false);
    apply(
      items.map((other) => (other.id === item.id ? { ...other, status } : other)),
      () => setStatus(item.id, status),
      { text, undo: canUndo ? undo : undefined },
    );
  }

  function moveTo(id: string, targetId: string | undefined) {
    if (!reorder || !targetId || id === targetId) return;
    const changed = move(items, id, targetId);
    const position = changed.filter(({ status }) => status !== "archived").findIndex((item) => item.id === id) + 1;
    apply(changed, () => reorder(changed.map((item) => item.id)), {
      text: `${changed.find((item) => item.id === id)?.name} is now number ${position}.`,
    });
  }

  function handleDrop(event: DragEvent, targetId: string) {
    event.preventDefault();
    if (draggedId) moveTo(draggedId, targetId);
    setDraggedId(undefined);
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-0.5 sm:gap-1">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setParam("show", value === "all" ? "" : value)}
              className="rounded-lg px-2.5 py-2 text-sm font-medium text-gray-700 sm:px-3 transition-colors hover:bg-gray-200 aria-pressed:bg-navy aria-pressed:text-white"
            >
              {label}{" "}
              <span className="tabular-nums">{items.filter((item) => matchesFilter(item, value)).length}</span>
            </button>
          ))}
        </div>
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-500"
            aria-hidden
          />
          <input
            type="search"
            aria-label={`Search ${noun}s`}
            placeholder={`Search ${noun}s…`}
            defaultValue={search}
            onChange={(event) => setParam("q", event.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      <div aria-live="polite" className="mb-3 min-h-5 text-sm">
        {notice ? (
          <p className={notice.isError ? "text-red-800" : "text-gray-800"}>
            {notice.text}{" "}
            {notice.undo ? (
              <button type="button" onClick={notice.undo} disabled={isPending} className="font-semibold text-blue underline">
                Undo
              </button>
            ) : null}
          </p>
        ) : canReorder && shown.length > 1 ? (
          <p className="text-gray-600">
            The website lists {noun}s in this order. Use the arrows to move them
            <span className="hidden lg:inline">, or drag a row</span>.
          </p>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-400 px-6 py-12 text-center text-gray-700">
          {query ? `No ${noun} here matches “${search}”.` : emptyText(noun)[filter]}
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white" aria-busy={isPending}>
          {shown.map((item, index) => {
            const change = (status: ServiceStatus, text: string) => () => changeStatus(item, status, text);
            const rowButton = { name: item.name, isPending };

            return (
              <li
                key={item.id}
                draggable={canReorder}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  setDraggedId(item.id);
                }}
                onDragOver={(event) => {
                  if (draggedId) event.preventDefault();
                }}
                onDrop={(event) => handleDrop(event, item.id)}
                onDragEnd={() => setDraggedId(undefined)}
                className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 transition-opacity md:flex-nowrap ${
                  draggedId === item.id ? "opacity-40" : ""
                }`}
              >
                {canReorder ? (
                  <div className="flex shrink-0 items-center">
                    <GripVertical size={18} className="hidden cursor-grab text-gray-400 lg:block" aria-hidden />
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveTo(item.id, shown[index - 1]?.id)}
                      aria-label={`Move ${item.name} up`}
                      className={buttons.icon}
                    >
                      <ArrowUp size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={index === shown.length - 1}
                      onClick={() => moveTo(item.id, shown[index + 1]?.id)}
                      aria-label={`Move ${item.name} down`}
                      className={buttons.icon}
                    >
                      <ArrowDown size={16} aria-hidden />
                    </button>
                  </div>
                ) : null}

                {item.icon ? <ServiceIcon name={item.icon} size={20} className="hidden shrink-0 text-blue sm:block" /> : null}
                <div className="min-w-0 flex-1">
                  <AdminLink
                    href={`${base}/${item.id}`}
                    draggable={false}
                    className="line-clamp-2 font-semibold text-navy hover:underline md:line-clamp-1"
                  >
                    {item.name}
                  </AdminLink>
                  <p className="truncate text-sm text-gray-600">{item.detail ?? item.path}</p>
                </div>

                <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 pl-2 md:w-auto md:flex-nowrap md:pl-0">
                  <div className="shrink-0 text-sm md:w-28">
                    <p className="flex items-center gap-2 font-medium text-gray-800">
                      <span className={`size-2 rounded-full ${statusDots[item.status]}`} aria-hidden />
                      {statusLabels[item.status]}
                    </p>
                    {item.updatedAt ? (
                      <p className="text-gray-600 tabular-nums">{dateFormat.format(new Date(item.updatedAt))}</p>
                    ) : null}
                  </div>
                  <div className="ml-auto flex shrink-0 items-center justify-end md:w-56">
                    {item.status === "published" ? (
                      <>
                        <a
                          href={item.path}
                          target="_blank"
                          rel="noopener"
                          draggable={false}
                          aria-label={`View ${item.name} on the website`}
                          className={buttons.icon}
                        >
                          <ExternalLink size={16} aria-hidden />
                        </a>
                        <RowButton
                          {...rowButton}
                          label="Unpublish"
                          onClick={change("draft", `${item.name} is no longer on the website.`)}
                        />
                      </>
                    ) : null}
                    {item.status === "draft" ? (
                      <RowButton
                        {...rowButton}
                        label="Publish"
                        onClick={change("published", `${item.name} is now on the website.`)}
                      />
                    ) : null}
                    {item.status === "archived" ? (
                      <>
                        <RowButton
                          {...rowButton}
                          label="Restore"
                          onClick={change("draft", `${item.name} is now a draft.`)}
                        />
                        <RowButton {...rowButton} label="Delete…" isDanger onClick={() => setToDelete(item)} />
                      </>
                    ) : (
                      <RowButton
                        {...rowButton}
                        label="Archive"
                        onClick={change("archived", `${item.name} is now in the archive.`)}
                      />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {toDelete ? (
        <DeleteDialog
          name={toDelete.name}
          onDelete={(typedName) => remove(toDelete.id, typedName)}
          onClose={(text) => {
            setToDelete(undefined);
            if (text) setNotice({ text });
          }}
        />
      ) : null}
    </>
  );
}
