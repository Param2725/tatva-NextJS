"use client";

import { Plus, Trash2 } from "lucide-react";
import { ColorField, GroupIssue, IconField, LinesField, RichField, TextArea, TextField } from "@/components/admin/editor/fields";
import { ItemList } from "@/components/admin/editor/ItemList";
import { buttons, inputClass } from "@/components/admin/styles";
import { cardLayouts, type CardLayout, type SectionOf, type ServiceSection } from "@/lib/service-schema";

export type SectionType = ServiceSection["type"];

/** The kinds of section, as named in the editor, and what a new one starts with. */
export const sectionTypes: { [T in SectionType]: { label: string; about: string; blank: SectionOf<T> } } = {
  text: { label: "Text", about: "Paragraphs and lists", blank: { type: "text", body: "" } },
  cards: {
    label: "Cards",
    about: "Boxes with a title and text, in 16 styles",
    blank: { type: "cards", layout: "feature", heading: "", items: [{ title: "" }, { title: "" }, { title: "" }, { title: "" }] },
  },
  steps: {
    label: "Steps",
    about: "Numbered steps of a process",
    blank: { type: "steps", heading: "", items: [{ title: "" }, { title: "" }, { title: "" }] },
  },
  table: {
    label: "Table",
    about: "Rows and columns",
    blank: { type: "table", heading: "", columns: ["", ""], rows: [["", ""], ["", ""]] },
  },
  split: {
    label: "Text with side box",
    about: "Text on the left, a blue box on the right",
    blank: { type: "split", heading: "", body: "", asideHeading: "" },
  },
  faq: {
    label: "Questions",
    about: "Questions that open to show the answer",
    blank: { type: "faq", heading: "Frequently Asked Questions", items: [{ question: "", answer: "" }] },
  },
};

type FieldsProps<T extends SectionType> = {
  section: SectionOf<T>;
  path: string;
  /** `removed` names what was taken away, so it can be offered back. */
  onChange: (changes: Partial<SectionOf<T>>, removed?: string) => void;
};

function TextFields({ section, path, onChange }: FieldsProps<"text">) {
  return (
    <>
      <TextField label="Heading" hint="Optional." path={`${path}.heading`} value={section.heading ?? ""} onChange={(heading) => onChange({ heading })} />
      <RichField label="Text" hasBlocks rows={6} hint="Leave an empty line between paragraphs." path={`${path}.body`} value={section.body} onChange={(body) => onChange({ body })} />
    </>
  );
}

type OpeningProps = {
  section: { heading: string; intro?: string };
  path: string;
  onChange: (changes: { heading?: string; intro?: string }) => void;
};

/** Heading and introduction, shared by most sections. */
function Opening({ section, path, onChange }: OpeningProps) {
  return (
    <>
      <TextField label="Heading" path={`${path}.heading`} value={section.heading} onChange={(heading) => onChange({ heading })} />
      <RichField label="Introduction" hasBlocks hint="Optional. Shown under the heading." path={`${path}.intro`} value={section.intro ?? ""} onChange={(intro) => onChange({ intro })} />
    </>
  );
}

type Card = SectionOf<"cards">["items"][number];
type CardField = Exclude<keyof Card, "title">;

/** The fields that each style draws, in the order they are edited. */
const cardFields: Record<CardLayout, CardField[]> = {
  feature: ["icon", "color", "subtitle", "text"],
  accent: ["icon", "color", "text"],
  points: ["icon", "color", "text", "points"],
  compact: ["icon", "color", "text"],
  tiles: ["icon"],
  labels: ["icon"],
  checklist: ["text"],
  numbered: ["text"],
  levels: ["icon", "color", "mark", "subtitle", "text"],
  limits: ["icon", "color", "facts"],
  thresholds: ["icon", "color", "subtitle", "text"],
  figures: ["color", "text"],
  marks: ["mark", "text"],
  stages: ["icon", "color", "text", "subtitle"],
  rows: ["icon", "color", "text", "pointsLabel", "points"],
  beside: ["icon", "color", "text"],
};

const subtitleLabels: Partial<Record<CardLayout, string>> = {
  thresholds: "Large figure",
  stages: "Highlighted note",
};

type CardFieldsProps = { layout: CardLayout; card: Card; path: string; onChange: (changes: Partial<Card>, removed?: string) => void };

function CardFields({ layout, card, path, onChange }: CardFieldsProps) {
  const fields = cardFields[layout];

  return (
    <>
      <TextField label={layout === "figures" ? "Figure" : "Title"} path={`${path}.title`} value={card.title} onChange={(title) => onChange({ title })} />
      {fields.includes("icon") || fields.includes("color") ? (
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          {fields.includes("icon") ? (
            <IconField label="Icon" value={card.icon ?? "circle-check"} onChange={(icon) => onChange({ icon })} />
          ) : null}
          {fields.includes("color") ? (
            <ColorField label="Colour" value={card.color} onChange={(color) => onChange({ color })} />
          ) : null}
        </div>
      ) : null}
      {fields.map((field) => {
        const shared = { path: `${path}.${field}` };
        switch (field) {
          case "mark":
            return (
              <TextField key={field} {...shared} label="Short figure" hint={layout === "levels" ? "Optional. Shown in place of the icon, such as 1%." : "Shown in the coloured square, such as 30%."} value={card.mark ?? ""} onChange={(mark) => onChange({ mark })} />
            );
          case "subtitle":
            return (
              <TextField key={field} {...shared} label={subtitleLabels[layout] ?? "Line under the title"} hint="Optional." value={card.subtitle ?? ""} onChange={(subtitle) => onChange({ subtitle })} />
            );
          case "text":
            return <RichField key={field} {...shared} label="Text" value={card.text ?? ""} onChange={(text) => onChange({ text })} />;
          case "pointsLabel":
            return (
              <TextField key={field} {...shared} label="Line above the points" hint="Optional." value={card.pointsLabel ?? ""} onChange={(pointsLabel) => onChange({ pointsLabel })} />
            );
          case "points":
            return <LinesField key={field} {...shared} label="Points" value={card.points ?? []} onChange={(points) => onChange({ points })} />;
          case "facts":
            return <FactFields key={field} {...shared} facts={card.facts ?? []} onChange={(facts, removed) => onChange({ facts }, removed)} />;
          default:
            return null;
        }
      })}
    </>
  );
}

type Facts = NonNullable<Card["facts"]>;

type FactFieldsProps = { path: string; facts: Facts; onChange: (facts: Facts, removed?: string) => void };

function FactFields({ path, facts, onChange }: FactFieldsProps) {
  return (
    <div className="space-y-3">
      {facts.map((fact, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            <TextField label={`Label ${index + 1}`} path={`${path}.${index}.label`} value={fact.label} onChange={(label) => onChange(facts.with(index, { ...fact, label }))} />
            <TextField label={`Value ${index + 1}`} path={`${path}.${index}.value`} value={fact.value} onChange={(value) => onChange(facts.with(index, { ...fact, value }))} />
          </div>
          <button type="button" onClick={() => onChange(facts.toSpliced(index, 1), `Value ${index + 1}`)} aria-label={`Remove value ${index + 1}`} className={`${buttons.icon} mt-6.5`}>
            <Trash2 size={16} aria-hidden />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...facts, { label: "", value: "" }])} className={buttons.secondary}>
        <Plus size={16} aria-hidden />
        Add Value
      </button>
    </div>
  );
}

function CardsFields({ section, path, onChange }: FieldsProps<"cards">) {
  return (
    <>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-gray-800">Card style</span>
        <select value={section.layout} onChange={(event) => onChange({ layout: event.target.value as CardLayout })} className={inputClass}>
          {Object.entries(cardLayouts).map(([layout, about]) => (
            <option key={layout} value={layout}>
              {about}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-start gap-2.5 text-sm text-gray-800">
        <input type="checkbox" checked={section.joined ?? false} onChange={(event) => onChange({ joined: event.target.checked || undefined })} className="mt-0.5 size-4 shrink-0 accent-blue" />
        Join to the section above, on the same background
      </label>
      <Opening section={section} path={path} onChange={onChange} />
      <ItemList itemName="Card" path={`${path}.items`} items={section.items} newItem={{ title: "" }} onChange={(items, removed) => onChange({ items }, removed)}>
        {(card, cardPath, update) => <CardFields layout={section.layout} card={card} path={cardPath} onChange={update} />}
      </ItemList>
      {section.layout === "beside" ? null : (
        <RichField label="Note" hint="Optional. Shown under the cards." path={`${path}.note`} value={section.note ?? ""} onChange={(note) => onChange({ note })} />
      )}
    </>
  );
}

function StepsFields({ section, path, onChange }: FieldsProps<"steps">) {
  return (
    <>
      <Opening section={section} path={path} onChange={onChange} />
      <ColorField label="Colour of the numbers" value={section.color} onChange={(color) => onChange({ color })} />
      <ItemList itemName="Step" path={`${path}.items`} items={section.items} newItem={{ title: "" }} onChange={(items, removed) => onChange({ items }, removed)}>
        {(step, stepPath, update) => (
          <>
            <TextField label="Title" path={`${stepPath}.title`} value={step.title} onChange={(title) => update({ title })} />
            <RichField label="Text" path={`${stepPath}.text`} value={step.text ?? ""} onChange={(text) => update({ text })} />
          </>
        )}
      </ItemList>
      <RichField label="Note" hint="Optional. Shown under the steps." path={`${path}.note`} value={section.note ?? ""} onChange={(note) => onChange({ note })} />
    </>
  );
}

const cellClass = `${inputClass} field-sizing-content min-w-40 resize-none`;

function TableFields({ section, path, onChange }: FieldsProps<"table">) {
  const { columns } = section;
  // Every row gets one cell per column, whatever was stored.
  const rows = section.rows.map((row) => columns.map((_, index) => row[index] ?? ""));

  return (
    <>
      <Opening section={section} path={path} onChange={onChange} />
      <div className="overflow-x-auto pb-2">
        <table className="w-full border-separate border-spacing-2 text-left">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index} scope="col" className="align-top font-normal">
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm font-semibold text-gray-800">
                    Column {index + 1}
                    <button
                      type="button"
                      disabled={columns.length <= 2}
                      onClick={() => onChange({ columns: columns.toSpliced(index, 1), rows: rows.map((row) => row.toSpliced(index, 1)) }, `Column ${index + 1}`)}
                      aria-label={`Remove column ${index + 1}`}
                      className={buttons.icon}
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                  <textarea rows={1} value={column} onChange={(event) => onChange({ columns: columns.with(index, event.target.value) })} aria-label={`Heading of column ${index + 1}`} className={`${cellClass} font-semibold`} />
                  <GroupIssue path={`${path}.columns.${index}`} />
                </th>
              ))}
              <td />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) => (
                  <td key={index} className="align-top">
                    <textarea
                      rows={1}
                      value={cell}
                      onChange={(event) => onChange({ rows: rows.with(rowIndex, row.with(index, event.target.value)) })}
                      aria-label={`Row ${rowIndex + 1}, column ${index + 1}`}
                      className={cellClass}
                    />
                  </td>
                ))}
                <td className="w-9 align-top">
                  <button type="button" onClick={() => onChange({ rows: rows.toSpliced(rowIndex, 1) }, `Row ${rowIndex + 1}`)} aria-label={`Remove row ${rowIndex + 1}`} className={buttons.icon}>
                    <Trash2 size={16} aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onChange({ rows: [...rows, columns.map(() => "")] })} className={buttons.secondary}>
          <Plus size={16} aria-hidden />
          Add Row
        </button>
        <button type="button" onClick={() => onChange({ columns: [...columns, ""], rows: rows.map((row) => [...row, ""]) })} className={buttons.secondary}>
          <Plus size={16} aria-hidden />
          Add Column
        </button>
        <GroupIssue path={`${path}.rows`} />
      </div>
    </>
  );
}

function SplitFields({ section, path, onChange }: FieldsProps<"split">) {
  return (
    <>
      <TextField label="Heading" path={`${path}.heading`} value={section.heading} onChange={(heading) => onChange({ heading })} />
      <RichField label="Text" hasBlocks rows={5} path={`${path}.body`} value={section.body} onChange={(body) => onChange({ body })} />
      <TextField label="Heading of the side box" path={`${path}.asideHeading`} value={section.asideHeading} onChange={(asideHeading) => onChange({ asideHeading })} />
      <RichField label="Text in the side box" hasBlocks rows={3} hint="Optional." path={`${path}.asideBody`} value={section.asideBody ?? ""} onChange={(asideBody) => onChange({ asideBody })} />
      <LinesField
        label="Points in the side box"
        hint="Optional, one per line. Start a line with **Class 9** to show that part as a label."
        path={`${path}.asidePoints`}
        value={section.asidePoints ?? []}
        onChange={(asidePoints) => onChange({ asidePoints })}
      />
      <TextField label="Small print in the side box" hint="Optional." path={`${path}.asideNote`} value={section.asideNote ?? ""} onChange={(asideNote) => onChange({ asideNote })} />
    </>
  );
}

function FaqFields({ section, path, onChange }: FieldsProps<"faq">) {
  return (
    <>
      <TextField label="Heading" path={`${path}.heading`} value={section.heading} onChange={(heading) => onChange({ heading })} />
      <TextArea label="Introduction" hint="Optional." path={`${path}.intro`} value={section.intro ?? ""} onChange={(intro) => onChange({ intro })} />
      <ItemList itemName="Question" path={`${path}.items`} items={section.items} newItem={{ question: "", answer: "" }} onChange={(items, removed) => onChange({ items }, removed)}>
        {(item, itemPath, update) => (
          <>
            <TextField label="Question" path={`${itemPath}.question`} value={item.question} onChange={(question) => update({ question })} />
            <RichField label="Answer" hasBlocks rows={3} path={`${itemPath}.answer`} value={item.answer} onChange={(answer) => update({ answer })} />
          </>
        )}
      </ItemList>
    </>
  );
}

type Props = {
  section: ServiceSection;
  path: string;
  onChange: (section: ServiceSection, removed?: string) => void;
};

/** The fields of one section, whatever its kind. */
export function SectionFields({ section, path, onChange }: Props) {
  switch (section.type) {
    case "text":
      return <TextFields section={section} path={path} onChange={(changes) => onChange({ ...section, ...changes })} />;
    case "cards":
      return <CardsFields section={section} path={path} onChange={(changes, removed) => onChange({ ...section, ...changes }, removed)} />;
    case "steps":
      return <StepsFields section={section} path={path} onChange={(changes, removed) => onChange({ ...section, ...changes }, removed)} />;
    case "table":
      return <TableFields section={section} path={path} onChange={(changes, removed) => onChange({ ...section, ...changes }, removed)} />;
    case "split":
      return <SplitFields section={section} path={path} onChange={(changes) => onChange({ ...section, ...changes })} />;
    case "faq":
      return <FaqFields section={section} path={path} onChange={(changes, removed) => onChange({ ...section, ...changes }, removed)} />;
  }
}
