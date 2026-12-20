"use client";

import { Bold, List } from "lucide-react";
import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import { buttons, inputClass } from "@/components/admin/styles";
import { ServiceIcon, serviceIcons } from "@/components/site/ServiceIcon";
import type { Issues } from "@/lib/admin/issues";

/** What still needs attention, so each field can show its own message. */
export const IssuesContext = createContext<Issues>({});

type Base<T> = {
  label: string;
  /** Where the value sits in the service, such as "sections.2.heading". */
  path: string;
  value: T;
  onChange: (value: T) => void;
  hint?: ReactNode;
};

/** Connects an input to its label, hint and message. */
export function useField(path: string, hint: ReactNode) {
  const id = useId();
  const issue = useContext(IssuesContext)[path];
  const describedBy = [issue ? `${id}-issue` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
  return { issue, props: { id, "aria-invalid": issue ? true : undefined, "aria-describedby": describedBy || undefined } };
}

type FieldShellProps = { id: string; label: string; hint?: ReactNode; issue?: string; tools?: ReactNode; children: ReactNode };

export function FieldShell({ id, label, hint, issue, tools, children }: FieldShellProps) {
  return (
    <div>
      <div className="mb-1.5 flex min-h-5 items-end justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-gray-800">
          {label}
        </label>
        {tools}
      </div>
      {children}
      {issue ? (
        <p id={`${id}-issue`} className="mt-1.5 text-sm font-medium text-red-700">
          {issue}
        </p>
      ) : null}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-gray-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** A message that belongs to a group of fields instead of one input. */
export function GroupIssue({ path }: { path: string }) {
  const issue = useContext(IssuesContext)[path];
  return issue ? (
    <p tabIndex={-1} data-issue className="text-sm font-medium text-red-700">
      {issue}
    </p>
  ) : null;
}

type TextFieldProps = Base<string> & {
  prefix?: string;
  /** Offered while typing. Other text is allowed too. */
  suggestions?: string[];
  /** For usernames: no capitals or spelling help from the keyboard. */
  isPlain?: boolean;
};

export function TextField({ label, path, value, onChange, hint, prefix, suggestions, isPlain }: TextFieldProps) {
  const { issue, props } = useField(path, hint);
  const input = (
    <input
      {...props}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="off"
      autoCapitalize={isPlain ? "none" : undefined}
      spellCheck={isPlain ? false : undefined}
      list={suggestions ? `${props.id}-list` : undefined}
      className={`${inputClass} ${prefix ? "min-w-0 rounded-l-none" : ""}`}
    />
  );

  return (
    <FieldShell id={props.id} label={label} hint={hint} issue={issue}>
      {prefix ? (
        <div className="flex">
          <span className="flex items-center rounded-l-lg border border-r-0 border-gray-400 bg-gray-100 px-3 text-sm text-gray-700">
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
      {suggestions ? (
        <datalist id={`${props.id}-list`}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      ) : null}
    </FieldShell>
  );
}

const areaClass = `${inputClass} field-sizing-content resize-y leading-relaxed`;

export function TextArea({ label, path, value, onChange, hint, rows = 2 }: Base<string> & { rows?: number }) {
  const { issue, props } = useField(path, hint);

  return (
    <FieldShell id={props.id} label={label} hint={hint} issue={issue}>
      <textarea
        {...props}
        style={{ minHeight: `${rows * 1.6 + 1.1}rem` }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={areaClass}
      />
    </FieldShell>
  );
}

const toolClass =
  "flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-sm font-bold transition-colors hover:bg-gray-200";

type RichFieldProps = Base<string> & {
  rows?: number;
  /** Paragraphs and lists. Without it, only bold text is offered. */
  hasBlocks?: boolean;
};

/** Plain text with light formatting, as described in service-schema.ts. */
export function RichField({ label, path, value, onChange, hint, rows = 2, hasBlocks }: RichFieldProps) {
  const { issue, props } = useField(path, hint);
  const ref = useRef<HTMLTextAreaElement>(null);

  /** Replaces text as if it were typed, so Ctrl+Z still works. */
  function replace(start: number, end: number, text: string) {
    ref.current?.focus();
    ref.current?.setSelectionRange(start, end);
    document.execCommand("insertText", false, text);
    ref.current?.setSelectionRange(start, start + text.length);
  }

  function makeBold(color: string) {
    if (!ref.current) return;
    const { selectionStart: start, selectionEnd: end } = ref.current;
    const lines = (value.slice(start, end) || "text").split("\n");
    replace(
      start,
      end,
      lines.map((line) => line.replace(/^(\s*(?:- )?)(.*?\S)(\s*)$/, `$1**$2**${color}$3`)).join("\n"),
    );
  }

  function toggleList() {
    if (!ref.current) return;
    const { selectionStart, selectionEnd } = ref.current;
    const start = value.lastIndexOf("\n", selectionStart - 1) + 1;
    const next = value.indexOf("\n", selectionEnd);
    const end = next === -1 ? value.length : next;
    const lines = value.slice(start, end).split("\n");
    const isList = lines.every((line) => line.startsWith("- "));
    replace(start, end, lines.map((line) => (isList ? line.slice(2) : line.replace(/^(- )?/, "- "))).join("\n"));
  }

  const tools = (
    <div role="group" aria-label={`Format ${label}`} className="flex shrink-0 gap-0.5">
      <button type="button" onClick={() => makeBold("")} title="Bold" aria-label="Bold" className={`${toolClass} text-navy`}>
        <Bold size={15} aria-hidden />
      </button>
      <button type="button" onClick={() => makeBold("{blue}")} title="Bold and blue" className={`${toolClass} text-blue`}>
        Blue
      </button>
      <button
        type="button"
        onClick={() => makeBold("{orange}")}
        title="Bold and orange"
        className={`${toolClass} text-navy underline decoration-orange decoration-2 underline-offset-2`}
      >
        Orange
      </button>
      {hasBlocks ? (
        <button type="button" onClick={toggleList} title="List" aria-label="List" className={`${toolClass} text-gray-700`}>
          <List size={16} aria-hidden />
        </button>
      ) : null}
    </div>
  );

  return (
    <FieldShell id={props.id} label={label} hint={hint} issue={issue} tools={tools}>
      <textarea
        {...props}
        ref={ref}
        style={{ minHeight: `${rows * 1.6 + 1.1}rem` }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={areaClass}
      />
    </FieldShell>
  );
}

/** A list of short texts, typed one per line. */
export function LinesField({ value, onChange, hint = "One per line.", ...field }: Base<string[]> & { rows?: number }) {
  return (
    <TextArea {...field} hint={hint} rows={3} value={value.join("\n")} onChange={(text) => onChange(text ? text.split("\n") : [])} />
  );
}

const iconLabel = (name: string) => {
  const words = name.replace(/\d/g, "").replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

type IconFieldProps = { label: string; value: string; onChange: (value: string) => void };

/** Shows the chosen icon. The full set opens below it. */
export function IconField({ label, value, onChange }: IconFieldProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <p id={id} className="mb-1.5 text-sm font-semibold text-gray-800">
        {label}
      </p>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-describedby={id}
        className={buttons.secondary}
      >
        <ServiceIcon name={value} size={18} className="text-blue" />
        {iconLabel(value)}
      </button>
      {isOpen ? (
        <div role="group" aria-labelledby={id} className="mt-2 flex flex-wrap gap-1 rounded-lg border border-gray-300 p-2">
          {Object.keys(serviceIcons).map((name) => (
            <button
              key={name}
              type="button"
              aria-label={iconLabel(name)}
              title={iconLabel(name)}
              aria-pressed={name === value}
              onClick={() => {
                onChange(name);
                setIsOpen(false);
              }}
              className="flex size-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-200 aria-pressed:bg-blue aria-pressed:text-white"
            >
              <ServiceIcon name={name} size={20} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The colours already in use on service pages. */
const palette: Record<string, string> = {
  "#0077b6": "Blue",
  "#f77f00": "Orange",
  "#03045e": "Navy",
  "#023e8a": "Deep blue",
  "#0096c7": "Ocean blue",
  "#00b4d8": "Cyan",
  "#0d9488": "Teal",
  "#7c3aed": "Purple",
};

type ColorFieldProps = { label: string; value?: string; onChange: (value: string | undefined) => void };

export function ColorField({ label, value, onChange }: ColorFieldProps) {
  const name = useId();
  const current = value?.toLowerCase();
  const colors = current && !palette[current] ? { ...palette, [current]: current } : palette;
  const ring = "has-checked:ring-2 has-checked:ring-gray-900 has-checked:ring-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-orange";

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-gray-800">{label}</legend>
      <div className="flex min-h-9 flex-wrap items-center gap-2.5">
        <label className={`cursor-pointer rounded-md border border-gray-300 px-2.5 py-1 text-sm text-gray-800 ${ring}`}>
          <input type="radio" name={name} checked={!current} onChange={() => onChange(undefined)} className="sr-only" />
          Automatic
        </label>
        {Object.entries(colors).map(([color, colorName]) => (
          <label key={color} title={colorName} className={`size-7 cursor-pointer rounded-full ${ring}`} style={{ backgroundColor: color }}>
            <input
              type="radio"
              name={name}
              checked={color === current}
              onChange={() => onChange(color)}
              aria-label={colorName}
              className="sr-only"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
