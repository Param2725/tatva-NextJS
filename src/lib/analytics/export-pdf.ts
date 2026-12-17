import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import { axisLabel, comparedWith, dateOf, dayAndTime, number, percent, periodName } from "@/lib/analytics/format";
import type { Dashboard, Row } from "@/lib/analytics/dashboard";
import { filterNames } from "@/lib/analytics/filters";
import { site } from "@/lib/site";

const colours = { navy: "#03045e", blue: "#0077b6", orange: "#d65a00", text: "#1f2937", quiet: "#4b5563", line: "#d1d5db", grid: "#e5e7eb" };
const margin = 42;
const width = 595.28 - 2 * margin;
const bottom = 841.89 - margin - 18;

// Each path is written out in full, so builds package only these two files.
const readFonts = () =>
  Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff")),
    readFile(join(process.cwd(), "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff")),
  ]);

type Align = "left" | "right";
type Column = { title: string; width: number; align?: Align };

/** The dashboard on paper: key numbers, the trend, services and the four lists. */
export async function pdfExport(data: Dashboard): Promise<Buffer> {
  const [medium, bold] = await readFonts();
  // Naming a font here keeps pdfkit from looking for its own font files.
  const doc = new PDFDocument({ size: "A4", margin, bufferPages: true, font: medium as unknown as string, info: { Title: "Website report" } });
  doc.registerFont("medium", medium).registerFont("bold", bold);

  const chunks: Buffer[] = [];
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const write = (text: string, x: number, y: number, size: number, options: { font?: string; colour?: string; width?: number; align?: Align } = {}) => {
    doc.font(options.font ?? "medium").fontSize(size).fillColor(options.colour ?? colours.text);
    // One line each. Text that is too long ends in "…".
    doc.text(text, x, y, { width: options.width ?? width, height: size * 1.1, ellipsis: true, align: options.align ?? "left" });
  };
  const rule = (x: number, y: number, length: number, colour = colours.line) =>
    doc.moveTo(x, y).lineTo(x + length, y).lineWidth(0.5).strokeColor(colour).stroke();

  // Heading
  write("Website report", margin, margin, 20, { font: "bold", colour: colours.navy });
  write(site.name, margin, margin + 5, 10, { colour: colours.quiet, align: "right" });
  write(periodName(data.period), margin, margin + 28, 11);
  let y = margin + 46;
  const chosen = filterNames.flatMap((name) => (data.filters[name] ? [`${name} ${data.filterLabels[name]}`] : []));
  if (chosen.length) {
    write(`Only visits with ${chosen.join(", ")}`, margin, y, 10, { colour: colours.quiet });
    y += 16;
  }

  // Key numbers
  const { totals, previous } = data;
  const figures = [
    ["Visitors", number(totals.visitors), previous && number(previous.visitors)],
    ["Visits", number(totals.visits), previous && number(previous.visits)],
    ["WhatsApp clicks", number(totals.clicks), previous && number(previous.clicks)],
    ["Click rate", percent(totals.clickers, totals.measured), previous && percent(previous.clickers, previous.measured)],
  ] as const;
  y += 8;
  rule(margin, y, width);
  figures.forEach(([label, value, before], index) => {
    const x = margin + (index * width) / 4;
    const space = width / 4 - 10;
    write(label, x, y + 10, 9, { colour: colours.quiet, width: space });
    write(value, x, y + 23, 20, { font: "bold", colour: colours.navy, width: space });
    if (before) write(`${before} before`, x, y + 49, 9, { colour: colours.quiet, width: space });
  });
  y += 66;
  write(previous ? `Before means ${comparedWith(data.period)}.` : "No comparison yet, because the whole period before this one was not counted in the same way.", margin, y, 8.5, {
    colour: colours.quiet,
  });
  if (data.exactSince) {
    y += 13;
    write(
      `Visitors before ${dateOf(data.exactSince)} are estimates from the old website, which did not count WhatsApp clicks.`,
      margin,
      y,
      8.5,
      { colour: colours.quiet },
    );
  }
  y += 24;

  // Trend, as two plots that share the days below them
  const { trend, unit } = data;
  const slots = unit === "hour" ? 24 : trend.length;
  const plotX = margin + 30;
  const band = (width - 30) / slots;
  const barWidth = Math.max(0.5, Math.min(14, band * 0.7));
  for (const [key, title, colour, size] of [
    ["visitors", "Visitors over time", colours.blue, 90],
    ["clicks", "WhatsApp clicks over time", colours.orange, 46],
  ] as const) {
    const most = Math.max(1, ...trend.map((point) => point[key]));
    write(title, margin, y, 10, { font: "bold", colour: colours.navy });
    y += 18;
    for (const value of [most, 0]) {
      const lineY = y + size * (1 - value / most);
      rule(plotX, lineY, width - 30, colours.grid);
      write(number(value), margin, lineY - 5, 8, { colour: colours.quiet, width: 24, align: "right" });
    }
    trend.forEach((point, index) => {
      const tall = (size * point[key]) / most;
      if (tall) doc.rect(plotX + (index + 0.5) * band - barWidth / 2, y + size - tall, barWidth, tall).fill(colour);
    });
    y += size + 8;
  }
  const labelEvery = Math.ceil(52 / band);
  trend.forEach(({ start }, index) => {
    if (index % labelEvery) return;
    const x = Math.min(plotX + (index + 0.5) * band - 30, margin + width - 60);
    doc.font("medium").fontSize(8).fillColor(colours.quiet).text(axisLabel(start, unit), x, y - 2, { width: 60, align: "center", lineBreak: false });
  });
  y += 26;

  /** Draws a table and returns where it ends. Moves to a new page when it would not fit. */
  const table = (title: string, columns: Column[], rows: string[][], x: number, top: number) => {
    const total = columns.reduce((sum, column) => sum + column.width, 0);
    const row = (cells: string[], rowY: number, font: string, colour: string) => {
      let cellX = x;
      columns.forEach((column, index) => {
        write(cells[index] ?? "", cellX, rowY, 9, { font, colour, width: column.align === "right" ? column.width : column.width - 6, align: column.align });
        cellX += column.width;
      });
    };
    write(title, x, top, 12, { font: "bold", colour: colours.navy, width: total });
    row(columns.map((column) => column.title), top + 22, "medium", colours.quiet);
    rule(x, top + 36, total);
    rows.forEach((cells, index) => row(cells, top + 42 + index * 16, "medium", colours.text));
    if (!rows.length) write("No visits in this period", x, top + 42, 9, { colour: colours.quiet, width: total });
    return top + 42 + Math.max(1, rows.length) * 16 + 18;
  };
  const makeRoom = (rows: number) => {
    if (y + 42 + rows * 16 <= bottom) return;
    doc.addPage();
    y = margin;
  };

  const services = data.services.slice(0, 30);
  makeRoom(services.length);
  y = table(
    "Services",
    [
      { title: "Service", width: width - 270 },
      { title: "Page views", width: 90, align: "right" },
      { title: "WhatsApp clicks", width: 90, align: "right" },
      { title: "Click rate", width: 90, align: "right" },
    ],
    services.map((row) => [row.name, number(row.views), number(row.clicks), percent(row.clickers, row.measured)]),
    margin,
    y,
  );

  const half = (width - 24) / 2;
  const list = (title: string, rows: Row[], second: "views" | "clicks", x: number) =>
    table(
      title,
      [
        { title: "Name", width: half - 110 },
        { title: "Visitors", width: 55, align: "right" },
        { title: second === "views" ? "Views" : "Clicks", width: 55, align: "right" },
      ],
      rows.slice(0, 10).map((row) => [row.name, number(row.visitors), number(row[second])]),
      x,
      y,
    );
  for (const [first, second] of [
    [["Sources", data.sources, "clicks"], ["Pages", data.pages, "views"]],
    [["Cities", data.cities, "clicks"], ["Devices", data.devices, "clicks"]],
  ] as const) {
    makeRoom(Math.min(10, Math.max(first[1].length, second[1].length)));
    y = Math.max(list(first[0], first[1], first[2], margin), list(second[0], second[1], second[2], margin + half + 24));
  }

  const { start, count } = doc.bufferedPageRange();
  for (let page = start; page < start + count; page += 1) {
    doc.switchToPage(page);
    write(`Figures read on ${dayAndTime(data.updatedAt)}, India time`, margin, bottom + 4, 8, { colour: colours.quiet });
    write(`Page ${page + 1} of ${count}`, margin, bottom + 4, 8, { colour: colours.quiet, align: "right" });
  }
  doc.end();
  return finished;
}
