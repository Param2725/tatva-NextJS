"use client";

import { ChevronDown } from "lucide-react";
import { useContext } from "react";
import { IssuesContext } from "@/components/admin/editor/fields";
import { moveItem, MoveButtons } from "@/components/admin/editor/ItemList";
import { SectionFields, sectionTypes, type SectionType } from "@/components/admin/editor/SectionFields";
import { introLength } from "@/components/site/ServiceView";
import type { ServiceSection } from "@/lib/service-schema";

/** `key` tells sections apart while they move. It is not saved. */
export type KeyedSection = ServiceSection & { key: string };

let added = 0;
const withKey = (section: ServiceSection): KeyedSection => ({ ...section, key: `added-${added++}` });

type Props = {
  sections: KeyedSection[];
  openKeys: ReadonlySet<string>;
  onToggle: (key: string) => void;
  /** `removed` names what was taken away, so it can be offered back. */
  onChange: (sections: KeyedSection[], removed?: string) => void;
};

/** The page content: one panel per section, in the order they appear on the page. */
export function SectionList({ sections, openKeys, onToggle, onChange }: Props) {
  const issues = useContext(IssuesContext);
  const introEnd = introLength(sections);

  function add(type: SectionType) {
    const section = withKey(structuredClone(sectionTypes[type].blank));
    onChange([...sections, section]);
    onToggle(section.key);
  }

  return (
    <>
      <ol className="space-y-3">
        {sections.map((section, index) => {
          const { key, ...fields } = section;
          const isOpen = openKeys.has(key);
          const { label } = sectionTypes[section.type];
          const heading = section.heading || (section.type === "text" ? section.body.replaceAll("**", "") : "");
          const name = `section ${index + 1}, ${label}`;
          const hasIssue = Object.keys(issues).some((path) => path.startsWith(`sections.${index}.`));

          return (
            <li key={key} className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-1 pr-2">
                <h3 className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggle(key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-colors hover:bg-gray-50"
                  >
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gray-500 transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`}
                      aria-hidden
                    />
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-semibold break-words text-navy sm:line-clamp-1">{heading || "No heading yet"}</span>
                      <span className="block truncate text-sm text-gray-600">
                        {label}
                        {index < introEnd ? ", beside the enquiry form" : ""}
                        {hasIssue ? <span className="font-medium text-red-700">: needs attention</span> : null}
                      </span>
                    </span>
                  </button>
                </h3>
                <MoveButtons
                  name={name}
                  index={index}
                  count={sections.length}
                  onMove={(to) => onChange(moveItem(sections, index, to))}
                  onRemove={() => onChange(sections.toSpliced(index, 1), heading ? `“${heading.slice(0, 60)}”` : label)}
                />
              </div>
              {isOpen ? (
                <div className="space-y-5 border-t border-gray-200 p-4 sm:p-6">
                  <SectionFields
                    section={fields}
                    path={`sections.${index}`}
                    onChange={(changed, removed) => onChange(sections.with(index, { ...changed, key }), removed)}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <h3 className="mt-6 mb-3 text-sm font-semibold text-gray-800">Add a section</h3>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(sectionTypes) as SectionType[]).map((type) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => add(type)}
              className="h-full w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-left transition-colors hover:border-blue hover:bg-blue/5"
            >
              <span className="block text-sm font-semibold text-blue">{sectionTypes[type].label}</span>
              <span className="block text-sm text-gray-600">{sectionTypes[type].about}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
