import "server-only";
import type { QueryFilter } from "mongoose";
import type { Names } from "@/lib/analytics/names";
import { timeZone } from "@/lib/analytics/period";
import { VisitModel, type Visit } from "@/models/Visit";

// Written as "2026-12-17 14:05:09", which spreadsheets read as a date.
const timeFormat = new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short", timeStyle: "medium" });

/** Some of these texts come from visitors, so none may start like a spreadsheet formula. */
function cell(value: string | number) {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
}

/** Gives each new ID the next number, because the IDs themselves are too long to read. */
function numbering() {
  const seen = new Map<string, number>();
  return (id: string) => {
    if (!seen.has(id)) seen.set(id, seen.size + 1);
    return seen.get(id) ?? 0;
  };
}

/** Every page view and WhatsApp click, oldest first. Sent row by row, so long periods need little memory. */
export function csvExport(match: QueryFilter<Visit>, names: Names): ReadableStream<Uint8Array> {
  const visitor = numbering();
  const visit = numbering();
  const columns: [string, (row: Visit) => string | number][] = [
    ["Time in India", (row) => timeFormat.format(row.timestamp)],
    ["Activity", (row) => (row.event === "view" ? "Page view" : "WhatsApp click")],
    ["Page", (row) => names.page(row.page)],
    ["Page address", (row) => row.page],
    ["Service", (row) => (row.service ? names.service(row.service) : "")],
    ["Source", (row) => row.source],
    ["Linked from", (row) => row.referrer],
    ["City", (row) => row.city],
    ["Region", (row) => row.region],
    ["Country", (row) => row.country],
    ["Device", (row) => row.device],
    ["Browser", (row) => row.browser],
    ["Visitor", (row) => visitor(row.visitorId)],
    ["Visit", (row) => visit(row.sessionId)],
  ];

  const encoder = new TextEncoder();
  const line = (cells: (string | number)[]) => encoder.encode(`${cells.map(cell).join(",")}\r\n`);
  const cursor = VisitModel.find(match).sort({ timestamp: 1, _id: 1 }).lean().cursor();

  return new ReadableStream({
    start(controller) {
      // Tells Excel that the file is UTF-8.
      controller.enqueue(new Uint8Array([0xef, 0xbb, 0xbf]));
      controller.enqueue(line(columns.map(([name]) => name)));
    },
    async pull(controller) {
      const row = (await cursor.next()) as Visit | null;
      if (row) controller.enqueue(line(columns.map(([, value]) => value(row))));
      else controller.close();
    },
    cancel: () => cursor.close(),
  });
}
