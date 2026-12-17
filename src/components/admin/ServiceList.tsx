"use client";

import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useOptimistic, useState, useTransition, type DragEvent } from "react";
import { reorderServices, setServiceStatus, type ActionResult } from "@/app/admin/(panel)/services/actions";
import { DeleteServiceDialog } from "@/components/admin/DeleteServiceDialog";
import { buttons, inputClass, statusDots, statusLabels } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import type { ServiceRow } from "@/lib/admin/services";
import type { ServiceStatus } from "@/lib/service-schema";

type Filter = "all" | ServiceStatus;
type Notice = { text: string; isError?: boolean; undo?: () => void };

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archive" },
];

const emptyText: Record<Filter, string> = {
  all: "No services yet. Add the first one to show it on the website.",
  published: "No published services. Publish a draft to show it on the website.",
  draft: "No drafts. A new service stays a draft until you publish it.",
  archived: "The archive is empty. Archived services are kept here until you restore or delete them.",
};

const matchesFilter = (service: ServiceRow, filter: Filter) =>
  filter === "all" ? service.status !== "archived" : service.status === filter;

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

/** Moves one service to the place of another. */
function move(services: ServiceRow[], id: string, targetId: string) {
  const from = services.findIndex((service) => service.id === id);
  const to = services.findIndex((service) => service.id === targetId);
  const moved = services[from];
  return moved ? services.toSpliced(from, 1).toSpliced(to, 0, moved) : services;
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

export function ServiceList({ services: saved }: { services: ServiceRow[] }) {
  const params = useSearchParams();
  const search = params.get("q") ?? "";
  const filter = filters.find(({ value }) => value === params.get("show"))?.value ?? "all";

  // Shows a change at once. If the server refuses it, the saved list comes back.
  const [services, showServices] = useOptimistic(saved);
  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>();
  const [draggedId, setDraggedId] = useState<string>();
  const [toDelete, setToDelete] = useState<ServiceRow>();

  const query = search.trim().toLowerCase();
  const shown = services.filter(
    (service) =>
      matchesFilter(service, filter) && (!query || `${service.name} ${service.slug}`.toLowerCase().includes(query)),
  );
  const canReorder = filter === "all" && !query;

  function setParam(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  }

  function apply(changed: ServiceRow[], action: () => Promise<ActionResult>, success: Notice) {
    startTransition(async () => {
      showServices(changed);
      // Rejects when the connection is lost.
      const result = await action().catch(() => null);
      if (result?.ok) setNotice(success);
      else setNotice({ text: result?.message ?? "Nothing was saved. Check your internet connection.", isError: true });
    });
  }

  function changeStatus(service: ServiceRow, status: ServiceStatus, text: string, canUndo = true) {
    const undo = () => changeStatus({ ...service, status }, service.status, "Change undone.", false);
    apply(
      services.map((other) => (other.id === service.id ? { ...other, status } : other)),
      () => setServiceStatus(service.id, status),
      { text, undo: canUndo ? undo : undefined },
    );
  }

  function moveTo(id: string, targetId: string | undefined) {
    if (!targetId || id === targetId) return;
    const changed = move(services, id, targetId);
    const position = changed.filter(({ status }) => status !== "archived").findIndex((service) => service.id === id) + 1;
    apply(changed, () => reorderServices(changed.map((service) => service.id)), {
      text: `${changed.find((service) => service.id === id)?.name} is now number ${position}.`,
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
              <span className="tabular-nums">{services.filter((service) => matchesFilter(service, value)).length}</span>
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
            aria-label="Search services"
            placeholder="Search services…"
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
            The website lists services in this order. Use the arrows to move them
            <span className="hidden lg:inline">, or drag a row</span>.
          </p>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-400 px-6 py-12 text-center text-gray-700">
          {query ? `No service here matches “${search}”.` : emptyText[filter]}
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white" aria-busy={isPending}>
          {shown.map((service, index) => {
            const change = (status: ServiceStatus, text: string) => () => changeStatus(service, status, text);
            const rowButton = { name: service.name, isPending };

            return (
              <li
                key={service.id}
                draggable={canReorder}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  setDraggedId(service.id);
                }}
                onDragOver={(event) => {
                  if (draggedId) event.preventDefault();
                }}
                onDrop={(event) => handleDrop(event, service.id)}
                onDragEnd={() => setDraggedId(undefined)}
                className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 transition-opacity md:flex-nowrap ${
                  draggedId === service.id ? "opacity-40" : ""
                }`}
              >
                {canReorder ? (
                  <div className="flex shrink-0 items-center">
                    <GripVertical size={18} className="hidden cursor-grab text-gray-400 lg:block" aria-hidden />
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveTo(service.id, shown[index - 1]?.id)}
                      aria-label={`Move ${service.name} up`}
                      className={buttons.icon}
                    >
                      <ArrowUp size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={index === shown.length - 1}
                      onClick={() => moveTo(service.id, shown[index + 1]?.id)}
                      aria-label={`Move ${service.name} down`}
                      className={buttons.icon}
                    >
                      <ArrowDown size={16} aria-hidden />
                    </button>
                  </div>
                ) : null}

                <ServiceIcon name={service.icon} size={20} className="hidden shrink-0 text-blue sm:block" />
                <div className="min-w-0 flex-1">
                  <AdminLink
                    href={`/admin/services/${service.id}`}
                    draggable={false}
                    className="block truncate font-semibold text-navy hover:underline"
                  >
                    {service.name}
                  </AdminLink>
                  <p className="truncate text-sm text-gray-600">/services/{service.slug}</p>
                </div>

                <div className="flex w-full items-center justify-between gap-3 pl-2 md:w-auto md:pl-0">
                  <div className="shrink-0 text-sm md:w-28">
                    <p className="flex items-center gap-2 font-medium text-gray-800">
                      <span className={`size-2 rounded-full ${statusDots[service.status]}`} aria-hidden />
                      {statusLabels[service.status]}
                    </p>
                    {service.updatedAt ? (
                      <p className="text-gray-600 tabular-nums">{dateFormat.format(new Date(service.updatedAt))}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center justify-end md:w-56">
                    {service.status === "published" ? (
                      <>
                        <a
                          href={`/services/${service.slug}`}
                          target="_blank"
                          rel="noopener"
                          draggable={false}
                          aria-label={`View ${service.name} on the website`}
                          className={buttons.icon}
                        >
                          <ExternalLink size={16} aria-hidden />
                        </a>
                        <RowButton
                          {...rowButton}
                          label="Unpublish"
                          onClick={change("draft", `${service.name} is no longer on the website.`)}
                        />
                      </>
                    ) : null}
                    {service.status === "draft" ? (
                      <RowButton
                        {...rowButton}
                        label="Publish"
                        onClick={change("published", `${service.name} is now on the website.`)}
                      />
                    ) : null}
                    {service.status === "archived" ? (
                      <>
                        <RowButton
                          {...rowButton}
                          label="Restore"
                          onClick={change("draft", `${service.name} is now a draft.`)}
                        />
                        <RowButton {...rowButton} label="Delete…" isDanger onClick={() => setToDelete(service)} />
                      </>
                    ) : (
                      <RowButton
                        {...rowButton}
                        label="Archive"
                        onClick={change("archived", `${service.name} is now in the archive.`)}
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
        <DeleteServiceDialog
          service={toDelete}
          onClose={(text) => {
            setToDelete(undefined);
            if (text) setNotice({ text });
          }}
        />
      ) : null}
    </>
  );
}
