import type { Dashboard } from "@/lib/analytics/dashboard";
import { startOf, timeZone, type Day, type Unit } from "@/lib/analytics/period";

/* All times are shown in India time, wherever the dashboard is opened. */

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone, ...options });

const dayAndMonth = format({ day: "numeric", month: "short" });
const fullDay = format({ day: "numeric", month: "short", year: "numeric" });
const weekday = format({ weekday: "short", day: "numeric", month: "short" });
const monthAndYear = format({ month: "short", year: "numeric" });
const clock = format({ hour: "numeric", minute: "2-digit", hour12: true });
const hour = format({ hour: "numeric", hour12: true });
const numbers = new Intl.NumberFormat("en-IN");

export const number = (value: number) => numbers.format(value);
export const clockTime = (time: string) => clock.format(new Date(time));
export const dayName = (day: Day) => fullDay.format(startOf(day));
export const dateOf = (time: string) => fullDay.format(new Date(time));
export const dayAndTime = (time: string) => `${dayAndMonth.format(new Date(time))}, ${clockTime(time)}`;

/** "12 to 18 Dec 2026", or one date for a single day. */
export function periodName({ firstDay, lastDay }: Dashboard["period"]) {
  return firstDay === lastDay ? dayName(firstDay) : `${dayName(firstDay)} to ${dayName(lastDay)}`;
}

/** A rate from 0 to 1 as a percentage, or a dash when there was nobody to count. */
export function percent(part: number, whole: number) {
  if (!whole) return "–";
  const value = (part / whole) * 100;
  return `${value.toFixed(value > 0 && value < 10 ? 1 : 0)}%`;
}

/** Under the chart, where space is short. */
export function axisLabel(start: string, unit: Unit) {
  const time = new Date(start);
  if (unit === "hour") return hour.format(time);
  return unit === "month" ? monthAndYear.format(time) : dayAndMonth.format(time);
}

/** In the tooltip and the table. */
export function bucketName(start: string, unit: Unit) {
  const time = new Date(start);
  if (unit === "hour") return `${hour.format(time)} to ${hour.format(new Date(time.getTime() + 60 * 60_000))}`;
  if (unit === "day") return weekday.format(time);
  return unit === "week" ? `Week from ${fullDay.format(time)}` : monthAndYear.format(time);
}

export function comparedWith({ range, days, isRunning }: Dashboard["period"]) {
  if (range === "today") return "yesterday up to this time";
  if (days === 1) return isRunning ? "the day before, up to this time" : "the day before";
  return `the ${days} days before`;
}
