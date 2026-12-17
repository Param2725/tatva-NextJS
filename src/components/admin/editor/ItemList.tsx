"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { GroupIssue } from "@/components/admin/editor/fields";
import { buttons } from "@/components/admin/styles";

/** Puts the entry at `from` in position `to`. */
export function moveItem<T>(items: T[], from: number, to: number) {
  return items.toSpliced(from, 1).toSpliced(to, 0, items[from] as T);
}

type MoveButtonsProps = {
  /** Names the thing being moved, for screen readers. */
  name: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
};

export function MoveButtons({ name, index, count, onMove, onRemove }: MoveButtonsProps) {
  return (
    <div className="flex shrink-0">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label={`Move ${name} up`}
        className={buttons.icon}
      >
        <ArrowUp size={16} aria-hidden />
      </button>
      <button
        type="button"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label={`Move ${name} down`}
        className={buttons.icon}
      >
        <ArrowDown size={16} aria-hidden />
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className={buttons.icon}>
        <Trash2 size={16} aria-hidden />
      </button>
    </div>
  );
}

type Props<T> = {
  /** What one entry is called, such as "Card". */
  itemName: string;
  path: string;
  items: T[];
  newItem: T;
  /** `removed` names what was taken away, so it can be offered back. */
  onChange: (items: T[], removed?: string) => void;
  children: (item: T, path: string, update: (changes: Partial<T>, removed?: string) => void) => ReactNode;
};

/** Repeated entries of a section, with buttons to add, move and remove them. */
export function ItemList<T>({ itemName, path, items, newItem, onChange, children }: Props<T>) {
  return (
    <div>
      <ol className="divide-y divide-gray-200 border-y border-gray-200">
        {items.map((item, index) => {
          const name = `${itemName} ${index + 1}`;
          return (
            <li key={index} className="py-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-navy">{name}</h4>
                <MoveButtons
                  name={name}
                  index={index}
                  count={items.length}
                  onMove={(to) => onChange(moveItem(items, index, to))}
                  onRemove={() => onChange(items.toSpliced(index, 1), name)}
                />
              </div>
              <div className="space-y-4">
                {children(item, `${path}.${index}`, (changes, removed) =>
                  onChange(items.with(index, { ...item, ...changes }), removed),
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => onChange([...items, newItem])} className={buttons.secondary}>
          <Plus size={16} aria-hidden />
          Add {itemName}
        </button>
        <GroupIssue path={path} />
      </div>
    </div>
  );
}
