/* Days and periods in India time, which is UTC+5:30 all year. */

export const timeZone = "Asia/Kolkata";
const dayLength = 24 * 60 * 60_000;
const offset = 5.5 * 60 * 60_000;

/** A calendar day, such as "2026-12-17". */
export type Day = string;

export const dayOf = (time: Date): Day => new Date(time.getTime() + offset).toISOString().slice(0, 10);
export const startOf = (day: Day) => new Date(`${day}T00:00:00+05:30`);
export const addDays = (day: Day, count: number) => dayOf(new Date(startOf(day).getTime() + count * dayLength));
export const daysBetween = (first: Day, last: Day) =>
  Math.round((startOf(last).getTime() - startOf(first).getTime()) / dayLength);

const isDay = (value: string | null | undefined): value is Day =>
  Boolean(value && /^20\d\d-\d\d-\d\d$/.test(value)) && !Number.isNaN(Date.parse(value ?? "")) && dayOf(startOf(value ?? "")) === value;

export const ranges = [
  { value: "today", label: "Today", days: 1 },
  { value: "7", label: "7 days", days: 7 },
  { value: "30", label: "30 days", days: 30 },
  { value: "90", label: "90 days", days: 90 },
] as const;

export type Range = (typeof ranges)[number]["value"] | "custom";

/** From `from` up to, but not including, `to`. */
export type Span = { from: Date; to: Date };

export type Period = Span & {
  range: Range;
  firstDay: Day;
  lastDay: Day;
  days: number;
  /** True when the last day is today, so the period is still running. */
  isRunning: boolean;
  /** The same length just before. While today is running, its last day stops at the same time of day. */
  previous: Span;
};

type Choice = { range?: string | null; from?: string | null; to?: string | null };

export const getChoice = (params: { get(name: string): string | null }): Choice => ({
  range: params.get("range"),
  from: params.get("from"),
  to: params.get("to"),
});

/** The chosen period. Anything that makes no sense becomes the last 30 days. */
export function getPeriod({ range, from, to }: Choice, now: Date): Period {
  const today = dayOf(now);
  let chosen: Range = "30";
  let firstDay = addDays(today, -29);
  let lastDay = today;

  if (range === "custom" && isDay(from) && isDay(to)) {
    const [first, last] = [from, to].sort() as [Day, Day];
    if (first <= today) {
      chosen = "custom";
      firstDay = first;
      lastDay = last > today ? today : last;
    }
  } else {
    const preset = ranges.find(({ value }) => value === range);
    if (preset) {
      chosen = preset.value;
      firstDay = addDays(today, 1 - preset.days);
    }
  }

  const isRunning = lastDay === today;
  const days = daysBetween(firstDay, lastDay) + 1;
  const span = { from: startOf(firstDay), to: isRunning ? now : startOf(addDays(lastDay, 1)) };
  const back = (time: Date) => new Date(time.getTime() - days * dayLength);

  return {
    ...span,
    range: chosen,
    firstDay,
    lastDay,
    days,
    isRunning,
    previous: { from: back(span.from), to: back(span.to) },
  };
}

export type Unit = "hour" | "day" | "week" | "month";

/** Short periods are drawn by hour or day, and long ones by week or month. */
export const unitFor = (days: number): Unit => (days === 1 ? "hour" : days <= 92 ? "day" : days <= 400 ? "week" : "month");

/** Start of every hour, day, week or month that touches the period. */
export function bucketsIn({ firstDay, lastDay, days }: Pick<Period, "firstDay" | "lastDay" | "days">): Date[] {
  const unit = unitFor(days);
  const end = startOf(addDays(lastDay, 1)).getTime();
  const starts: Date[] = [];

  if (unit === "month") {
    let [year = 0, month = 0] = firstDay.split("-").map(Number);
    for (;;) {
      const start = startOf(`${year}-${String(month).padStart(2, "0")}-01`);
      if (start.getTime() >= end) return starts;
      starts.push(start);
      month = month === 12 ? 1 : month + 1;
      if (month === 1) year += 1;
    }
  }

  // Weeks start on Monday.
  const weekday = (new Date(`${firstDay}T00:00:00Z`).getUTCDay() + 6) % 7;
  const step = unit === "hour" ? dayLength / 24 : unit === "day" ? dayLength : 7 * dayLength;
  for (let time = startOf(unit === "week" ? addDays(firstDay, -weekday) : firstDay).getTime(); time < end; time += step) {
    starts.push(new Date(time));
  }
  return starts;
}
