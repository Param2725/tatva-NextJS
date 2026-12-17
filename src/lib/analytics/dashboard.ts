import "server-only";
import type { PipelineStage, QueryFilter } from "mongoose";
import { filterNames, type Filters } from "@/lib/analytics/filters";
import { getNames, type Names } from "@/lib/analytics/names";
import { bucketsIn, timeZone, unitFor, type Period, type Span, type Unit } from "@/lib/analytics/period";
import { connectDb } from "@/lib/db";
import { VisitModel, type Visit } from "@/models/Visit";

/*
 * Every figure on the dashboard. What each one means:
 * - Visitors: different browsers that did something in the period.
 * - Visits: one visitor's activity without a pause of 30 minutes or more.
 * - WhatsApp clicks: times a form opened WhatsApp.
 * - Click rate: share of visitors who opened WhatsApp at least once. Visitors
 *   from the old website are left out, because it did not count those clicks.
 */

export type Totals = {
  visitors: number;
  visits: number;
  views: number;
  clicks: number;
  /** For the click rate: visitors whose clicks were counted, and those of them who clicked. */
  measured: number;
  clickers: number;
};
export type Point = { visitors: number; clicks: number };
export type TrendPoint = Point & { start: string; previous: Point | null };

export type Row = { key: string; name: string; visitors: number; views: number; clicks: number };
export type ServiceRow = {
  key: string;
  name: string;
  views: number;
  clicks: number;
  /** For the click rate: visitors who saw the service's page, and those of them who asked about it. */
  measured: number;
  clickers: number;
};

export type RecentRow = {
  id: string;
  time: string;
  event: Visit["event"];
  page: string;
  /** Service chosen in the form, for a WhatsApp click. */
  service: string;
  source: string;
  city: string;
  device: string;
};

export type Dashboard = {
  updatedAt: string;
  period: { range: string; firstDay: string; lastDay: string; days: number; isRunning: boolean };
  unit: Unit;
  filters: Filters;
  /** Names of the chosen filters, for showing them. */
  filterLabels: Filters;
  totals: Totals;
  /** Null unless both periods were counted in the same way from start to end. */
  previous: Totals | null;
  trend: TrendPoint[];
  services: ServiceRow[];
  sources: Row[];
  pages: Row[];
  cities: Row[];
  devices: Row[];
  recent: RecentRow[];
  /** Visitors active in the last five minutes, whatever the filters. */
  live: number;
  /** Page views by bots in the period, which are left out of every figure. */
  bots: number;
  /** When the first visit was recorded. */
  countedSince: string | null;
  /** When visitors began to be counted by browser. Set only if the figures include older visits. */
  exactSince: string | null;
};

const liveMinutes = 5;
const maxRows = 200;

const during = ({ from, to }: Span) => ({ $gte: from, $lt: to });

/**
 * Filters pick whole visits. Choosing a page keeps everything done in visits
 * that included it, so the dashboard can show what those visitors did next.
 */
export async function matching(span: Span, filters: Filters): Promise<QueryFilter<Visit>> {
  const match: QueryFilter<Visit> = { isBot: false, timestamp: during(span) };
  const { service, page, ...sameAllVisit } = filters;
  Object.assign(match, sameAllVisit);
  for (const part of [service && { service }, page && { page }]) {
    if (part) match.sessionId = { $in: await VisitModel.distinct("sessionId", { ...match, ...part }) };
  }
  return match;
}

const countIf = (event: Visit["event"]) => ({ $sum: { $cond: [{ $eq: ["$event", event] }, 1, 0] } });
/** 1 for visits since launch, and 0 for those of the old website. */
const isMeasured = { $cond: [{ $eq: ["$isOld", true] }, 0, 1] };
const both = { views: countIf("view"), clicks: countIf("whatsapp") };

type Group = PipelineStage.FacetPipelineStage[];

/** Visitors, page views and clicks for each value of a field. */
const countBy = (field: string): Group => [
  { $group: { _id: { key: field, visitor: "$visitorId" }, ...both } },
  { $group: { _id: "$_id.key", visitors: { $sum: 1 }, views: { $sum: "$views" }, clicks: { $sum: "$clicks" } } },
  { $sort: { visitors: -1, views: -1, _id: 1 } },
  { $limit: maxRows },
];

const totalsGroups = {
  visitors: [
    { $group: { _id: "$visitorId", ...both, measured: { $max: isMeasured } } },
    {
      $group: {
        _id: null,
        visitors: { $sum: 1 },
        views: { $sum: "$views" },
        clicks: { $sum: "$clicks" },
        measured: { $sum: "$measured" },
        clickers: { $sum: { $cond: [{ $gt: ["$clicks", 0] }, 1, 0] } },
      },
    },
  ] satisfies Group,
  visits: [{ $group: { _id: "$sessionId" } }, { $count: "visits" }] satisfies Group,
};

const trendGroup = (unit: Unit): Group => [
  {
    $group: {
      _id: {
        start: { $dateTrunc: { date: "$timestamp", unit, timezone: timeZone, startOfWeek: "monday" } },
        visitor: "$visitorId",
      },
      clicks: both.clicks,
    },
  },
  { $group: { _id: "$_id.start", visitors: { $sum: 1 }, clicks: { $sum: "$clicks" } } },
];

const servicesGroup: Group = [
  { $match: { service: { $type: "string" } } },
  { $group: { _id: { key: "$service", visitor: "$visitorId" }, ...both, measured: { $max: isMeasured } } },
  {
    $group: {
      _id: "$_id.key",
      measured: { $sum: { $cond: [{ $gt: ["$views", 0] }, "$measured", 0] } },
      clickers: { $sum: { $cond: [{ $and: [{ $gt: ["$views", 0] }, { $gt: ["$clicks", 0] }] }, 1, 0] } },
      views: { $sum: "$views" },
      clicks: { $sum: "$clicks" },
    },
  },
];

type Counted<T> = T & { _id: string };
type TotalsResult = { visitors: Omit<Totals, "visits">[]; visits: { visits: number }[]; trend: (Point & { _id: Date })[] };
type BreakdownResult = {
  services: Counted<Omit<ServiceRow, "key" | "name">>[];
} & Record<"sources" | "pages" | "cities" | "devices", Counted<Omit<Row, "key" | "name">>[]>;

function readTotals({ visitors, visits }: TotalsResult): Totals {
  const none = { visitors: 0, views: 0, clicks: 0, measured: 0, clickers: 0 };
  const { visitors: count, views, clicks, measured, clickers } = visitors[0] ?? none;
  return { visitors: count, visits: visits[0]?.visits ?? 0, views, clicks, measured, clickers };
}

/** Counts one period in a single query, so its figures always agree with each other. */
async function count<T>(match: QueryFilter<Visit>, facets: Record<string, Group>) {
  const [result] = await VisitModel.aggregate<T>([{ $match: match }, { $facet: facets }]);
  if (!result) throw new Error("The database returned no figures.");
  return result;
}

/** Joins the two periods. Buckets line up because both periods have the same length. */
function buildTrend(period: Period, now: Date, current: TotalsResult, previous: TotalsResult | null): TrendPoint[] {
  const unit = unitFor(period.days);
  const find = (result: TotalsResult, time: number) => {
    const point = result.trend.find(({ _id }) => _id.getTime() === time);
    return { visitors: point?.visitors ?? 0, clicks: point?.clicks ?? 0 };
  };
  const shift = period.from.getTime() - period.previous.from.getTime();
  // Weeks and months of the two periods start on different days.
  const canCompare = previous && (unit === "hour" || unit === "day");

  return bucketsIn(period)
    .filter((start) => start <= now)
    .map((start) => ({
      start: start.toISOString(),
      ...find(current, start.getTime()),
      previous: canCompare ? find(previous, start.getTime() - shift) : null,
    }));
}

/** Services on the website, with or without activity, then any others that had some. */
function buildServices(rows: BreakdownResult["services"], names: Names): ServiceRow[] {
  const bySlug = new Map(rows.map(({ _id, ...row }) => [_id, row]));
  const slugs = new Set([...names.published, ...bySlug.keys()]);
  return [...slugs]
    .map((key) => ({
      key,
      name: names.service(key),
      ...(bySlug.get(key) ?? { views: 0, clicks: 0, measured: 0, clickers: 0 }),
    }))
    .sort((a, b) => b.views - a.views || b.clicks - a.clicks);
}

export async function getRecent(match: QueryFilter<Visit>, names: Names, limit: number): Promise<RecentRow[]> {
  const docs = await VisitModel.find(match).sort({ timestamp: -1, _id: -1 }).limit(limit).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    time: doc.timestamp.toISOString(),
    event: doc.event,
    page: names.page(doc.page),
    service: doc.event === "whatsapp" ? names.service(doc.service ?? "") : "",
    source: doc.source,
    city: doc.city,
    device: doc.device,
  }));
}

const timeOfFirst = async (match: QueryFilter<Visit>) =>
  (await VisitModel.findOne(match, "timestamp").sort({ timestamp: 1 }).lean())?.timestamp;

/** Every figure for one period. `now` is when the period is read, so all parts stop at the same moment. */
export async function getDashboard(period: Period, filters: Filters, now: Date): Promise<Dashboard> {
  await connectDb();
  const unit = unitFor(period.days);
  const totals = { ...totalsGroups, trend: trendGroup(unit) };

  const [names, first, firstExact] = await Promise.all([
    getNames(),
    timeOfFirst({ isBot: false }),
    timeOfFirst({ isBot: false, isOld: { $ne: true } }),
  ]);
  const begins = period.previous.from;
  // The old website told visitors apart in another way, so its figures only compare with each other.
  const hasPrevious = firstExact && firstExact < period.to ? firstExact <= begins : first !== undefined && first <= begins;
  const match = await matching(period, filters);

  const [current, previous, recent, liveVisitors, bots, hasOld] = await Promise.all([
    count<TotalsResult & BreakdownResult>(match, {
      ...totals,
      services: servicesGroup,
      sources: countBy("$source"),
      pages: countBy("$page"),
      cities: countBy("$city"),
      devices: countBy("$device"),
    }),
    hasPrevious ? matching(period.previous, filters).then((earlier) => count<TotalsResult>(earlier, totals)) : null,
    getRecent(match, names, 20),
    VisitModel.distinct("visitorId", {
      isBot: false,
      timestamp: { $gt: new Date(now.getTime() - liveMinutes * 60_000) },
    }),
    VisitModel.countDocuments({ isBot: true, timestamp: during(period) }),
    VisitModel.exists({ isBot: false, isOld: true, timestamp: during(period) }),
  ]);

  const same = (key: string) => key;
  const labels = { service: names.service, page: names.page, device: deviceName, source: same, city: same };
  const toRows = (rows: BreakdownResult["sources"], name = same): Row[] =>
    rows.map(({ _id, ...row }) => ({ key: _id, name: name(_id), ...row }));

  return {
    updatedAt: now.toISOString(),
    period: {
      range: period.range,
      firstDay: period.firstDay,
      lastDay: period.lastDay,
      days: period.days,
      isRunning: period.isRunning,
    },
    unit,
    filters,
    filterLabels: Object.fromEntries(
      filterNames.flatMap((name) => {
        const value = filters[name];
        return value ? [[name, labels[name](value)]] : [];
      }),
    ),
    totals: readTotals(current),
    previous: previous && readTotals(previous),
    trend: buildTrend(period, now, current, previous),
    services: buildServices(current.services, names),
    sources: toRows(current.sources),
    pages: toRows(current.pages, names.page),
    cities: toRows(current.cities),
    devices: toRows(current.devices, deviceName),
    recent: recent.map((row) => ({ ...row, device: deviceName(row.device) })),
    live: liveVisitors.length,
    bots,
    countedSince: first?.toISOString() ?? null,
    exactSince: hasOld ? (firstExact?.toISOString() ?? now.toISOString()) : null,
  };
}

const deviceNames: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };
const deviceName = (key: string) => deviceNames[key] ?? key;
