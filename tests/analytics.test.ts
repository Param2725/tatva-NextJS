/**
 * Checks every dashboard figure against visits that are counted here by hand
 * or one at a time. Uses its own temporary database: npm test
 */
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { getDashboard } from "@/lib/analytics/dashboard";
import type { Filters } from "@/lib/analytics/filters";
import { bucketsIn, dayOf, getPeriod, type Span } from "@/lib/analytics/period";
import { cleanReferrer, sourceOf } from "@/lib/analytics/source";
import { upgradeVisits } from "@/lib/analytics/upgrade";
import { connectDb } from "@/lib/db";
import { ServiceModel } from "@/models/Service";
import { VisitModel, type Visit } from "@/models/Visit";

let server: MongoMemoryServer;

before(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri("analytics-test");
  await connectDb();
  await ServiceModel.create([
    { slug: "msme", name: "MSME Registration", order: 1, status: "published" },
    { slug: "iso", name: "ISO Certification", order: 2, status: "published" },
    { slug: "quiet", name: "No Visits Yet", order: 3, status: "published" },
  ]);
});

after(async () => {
  await mongoose.disconnect();
  await server.stop();
});

beforeEach(() => VisitModel.deleteMany({}));

/** A time in India, such as india("2026-12-17 09:30"). */
const india = (text: string) => new Date(`${text.replace(" ", "T")}:00+05:30`);

const visit = (time: Date, fields: Partial<Visit> = {}): Visit => ({
  event: "view",
  visitorId: "a",
  sessionId: "a1",
  page: "/",
  source: "Direct",
  referrer: "",
  city: "Ahmedabad",
  region: "Gujarat",
  country: "India",
  device: "mobile",
  browser: "Chrome",
  isBot: false,
  timestamp: time,
  ...fields,
});

const iso = ({ from, to }: Span) => [from.toISOString(), to.toISOString()];

test("days start at midnight in India", () => {
  assert.equal(dayOf(new Date("2026-12-16T18:29:59Z")), "2026-12-16");
  assert.equal(dayOf(new Date("2026-12-16T18:30:00Z")), "2026-12-17");
});

test("today is compared with yesterday up to the same time", () => {
  const period = getPeriod({ range: "today" }, india("2026-12-17 14:20"));
  assert.deepEqual(iso(period), iso({ from: india("2026-12-17 00:00"), to: india("2026-12-17 14:20") }));
  assert.deepEqual(iso(period.previous), iso({ from: india("2026-12-16 00:00"), to: india("2026-12-16 14:20") }));
});

test("a range is compared with the same number of days before it", () => {
  const week = getPeriod({ range: "7" }, india("2026-12-17 14:20"));
  assert.equal(week.firstDay, "2026-12-11");
  assert.deepEqual(iso(week.previous), iso({ from: india("2026-12-04 00:00"), to: india("2026-12-10 14:20") }));

  const past = getPeriod({ range: "custom", from: "2026-11-30", to: "2026-11-21" }, india("2026-12-17 14:20"));
  assert.deepEqual([past.firstDay, past.lastDay, past.days, past.isRunning], ["2026-11-21", "2026-11-30", 10, false]);
  assert.deepEqual(iso(past), iso({ from: india("2026-11-21 00:00"), to: india("2026-12-01 00:00") }));
  assert.deepEqual(iso(past.previous), iso({ from: india("2026-11-11 00:00"), to: india("2026-11-21 00:00") }));
});

test("dates that make no sense give the last 30 days", () => {
  const now = india("2026-12-17 14:20");
  for (const choice of [
    {},
    { range: "8" },
    { range: "custom" },
    { range: "custom", from: "2026-02-31", to: "2026-03-01" },
    { range: "custom", from: "2027-01-01", to: "2027-01-02" },
  ]) {
    const period = getPeriod(choice, now);
    assert.deepEqual([period.range, period.firstDay, period.lastDay], ["30", "2026-11-18", "2026-12-17"]);
  }
  assert.equal(getPeriod({ range: "custom", from: "2026-12-10", to: "2027-05-01" }, now).lastDay, "2026-12-17");
});

test("long periods are drawn by week and month", () => {
  const starts = (firstDay: string, lastDay: string, days: number) => bucketsIn({ firstDay, lastDay, days }).map(dayOf);
  assert.equal(starts("2026-12-17", "2026-12-17", 1).length, 24);
  assert.deepEqual(starts("2026-12-15", "2026-12-17", 3), ["2026-12-15", "2026-12-16", "2026-12-17"]);
  // 2 September 2026 is a Wednesday, so its week starts on 31 August.
  assert.deepEqual(starts("2026-09-02", "2026-12-17", 107).slice(0, 2), ["2026-08-31", "2026-09-07"]);
  assert.deepEqual(starts("2025-11-20", "2027-01-05", 412).slice(0, 3), ["2025-11-01", "2025-12-01", "2026-01-01"]);
  assert.equal(starts("2025-11-20", "2027-01-05", 412).at(-1), "2027-01-01");
});

test("sources get plain names", () => {
  const from = (referrer: string, search = "", userAgent = "") =>
    sourceOf({ referrer, search, host: "localhost:3000", userAgent });

  assert.equal(from("https://www.google.com/"), "Google");
  assert.equal(from("https://www.google.co.in/"), "Google");
  assert.equal(from("android-app://com.google.android.googlequicksearchbox/"), "Google");
  assert.equal(from("android-app://com.google.android.gm/"), "Gmail");
  assert.equal(from("https://mail.google.com/mail/u/0/"), "Gmail");
  assert.equal(from("https://notgoogle.com/"), "notgoogle.com");
  assert.equal(from("https://google.com.example.net/"), "google.com.example.net");
  assert.equal(from("https://l.instagram.com/?u=x"), "Instagram");
  assert.equal(from("https://t.co/abc"), "X");
  assert.equal(from("https://netflix.com/"), "netflix.com");
  assert.equal(from("https://www.google.com/", "?gclid=1"), "Google Ads");
  assert.equal(from("", "?utm_source=fb&utm_medium=paid_social"), "Facebook Ads");
  assert.equal(from("", "?utm_source=justdial"), "Justdial");
  assert.equal(from("", "?utm_source=Diwali%20flyer"), "diwali flyer");
  assert.equal(from("", "?utm_source=%3Cscript%3E"), "script");
  assert.equal(from("", "", "Mozilla/5.0 (iPhone) Instagram 300.0"), "Instagram");
  assert.equal(from(""), "Direct");
  assert.equal(from("not an address"), "Direct");
  // Links within this website are not a source.
  assert.equal(from("http://localhost:3000/contact"), null);
  assert.equal(from("https://www.tatvaconsultancy.in/contact"), null);
  assert.equal(cleanReferrer("https://example.com/a?email=x@y.z#b"), "https://example.com/a");
});

test("a small example, counted by hand", async () => {
  const now = india("2026-12-17 12:00");
  await VisitModel.insertMany([
    // Yesterday: one visitor before noon, and one after it that must not be compared.
    visit(india("2026-12-15 23:59")),
    visit(india("2026-12-16 10:00")),
    visit(india("2026-12-16 15:00"), { visitorId: "late", sessionId: "late1" }),
    // Today, from one minute past midnight: visitor a reads about MSME, then opens WhatsApp twice.
    visit(india("2026-12-17 00:01"), { sessionId: "a2", page: "/services/msme", service: "msme", source: "Google" }),
    visit(india("2026-12-17 00:05"), { sessionId: "a2", page: "/contact", source: "Google" }),
    visit(india("2026-12-17 00:06"), { sessionId: "a2", page: "/contact", source: "Google", event: "whatsapp", service: "msme" }),
    visit(india("2026-12-17 00:07"), { sessionId: "a2", page: "/contact", source: "Google", event: "whatsapp", service: "msme" }),
    // Visitor b comes twice, and the second visit is a few minutes ago.
    visit(india("2026-12-17 09:00"), { visitorId: "b", sessionId: "b1", page: "/services/msme", service: "msme", device: "desktop" }),
    visit(india("2026-12-17 11:57"), { visitorId: "b", sessionId: "b2", device: "desktop", city: "Surat" }),
    // Visitor c asks about ISO without opening its page.
    visit(india("2026-12-17 11:00"), { visitorId: "c", sessionId: "c1", city: "Surat" }),
    visit(india("2026-12-17 11:01"), { visitorId: "c", sessionId: "c1", city: "Surat", event: "whatsapp", service: "iso" }),
    // Not counted.
    visit(india("2026-12-17 11:59"), { visitorId: "bot", sessionId: "bot1", isBot: true }),
  ]);

  const data = await getDashboard(getPeriod({ range: "today" }, now), {}, now);
  assert.deepEqual(data.totals, { visitors: 3, visits: 4, views: 5, clicks: 3, measured: 3, clickers: 2 });
  assert.deepEqual(data.previous, { visitors: 1, visits: 1, views: 1, clicks: 0, measured: 1, clickers: 0 });
  assert.equal(data.live, 1);
  assert.equal(data.bots, 1);
  assert.equal(data.exactSince, null);

  assert.equal(data.trend.length, 13);
  assert.deepEqual(data.trend[0], {
    start: india("2026-12-17 00:00").toISOString(),
    visitors: 1,
    clicks: 2,
    previous: { visitors: 0, clicks: 0 },
  });
  assert.deepEqual(data.trend[10]?.previous, { visitors: 1, clicks: 0 });

  assert.deepEqual(data.services, [
    { key: "msme", name: "MSME Registration", views: 2, clicks: 2, measured: 2, clickers: 1 },
    { key: "iso", name: "ISO Certification", views: 0, clicks: 1, measured: 0, clickers: 0 },
    { key: "quiet", name: "No Visits Yet", views: 0, clicks: 0, measured: 0, clickers: 0 },
  ]);
  assert.deepEqual(
    data.cities.map(({ key, visitors }) => [key, visitors]),
    [["Ahmedabad", 2], ["Surat", 2]],
  );
  assert.deepEqual(
    data.recent.slice(0, 2).map(({ event, page, service }) => [event, page, service]),
    [["view", "Home", ""], ["whatsapp", "Home", "ISO Certification"]],
  );

  // Visits that included the MSME page, with everything else done in them.
  const onPage = await getDashboard(getPeriod({ range: "today" }, now), { page: "/services/msme" }, now);
  assert.deepEqual(onPage.totals, { visitors: 2, visits: 2, views: 3, clicks: 2, measured: 2, clickers: 1 });
  assert.equal(onPage.filterLabels.page, "MSME Registration");

  // No comparison when counting began during the previous period.
  assert.equal((await getDashboard(getPeriod({ range: "7" }, now), {}, now)).previous, null);
});

/** The same figures, counted slowly in plain code. */
function countByHand(all: Visit[], { from, to }: Span, { page, service, ...same }: Filters) {
  let rows = all.filter(({ isBot, timestamp }) => !isBot && timestamp >= from && timestamp < to);
  rows = rows.filter((row) => Object.entries(same).every(([name, value]) => row[name as "city"] === value));
  for (const [name, value] of [["service", service], ["page", page]] as const) {
    if (!value) continue;
    const kept = new Set(rows.filter((row) => row[name] === value).map((row) => row.sessionId));
    rows = rows.filter((row) => kept.has(row.sessionId));
  }
  const unique = (list: Visit[], key: "visitorId" | "sessionId") => new Set(list.map((row) => row[key])).size;
  const of = (event: Visit["event"], list = rows) => list.filter((row) => row.event === event);
  const groups = (key: "source" | "page" | "city" | "device") =>
    Object.fromEntries(
      [...new Set(rows.map((row) => row[key]))].map((value) => {
        const list = rows.filter((row) => row[key] === value);
        return [value, [unique(list, "visitorId"), of("view", list).length, of("whatsapp", list).length]];
      }),
    );

  return {
    totals: {
      visitors: unique(rows, "visitorId"),
      visits: unique(rows, "sessionId"),
      views: of("view").length,
      clicks: of("whatsapp").length,
      measured: unique(rows.filter((row) => !row.isOld), "visitorId"),
      clickers: unique(of("whatsapp"), "visitorId"),
    },
    sources: groups("source"),
    pages: groups("page"),
    cities: groups("city"),
    devices: groups("device"),
    rows,
    unique,
  };
}

test("3,000 made-up visits agree with a slow count, for every range and filter", async () => {
  // A fixed sequence, so a failure can be repeated.
  let seed = 7;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };
  const pick = <T,>(...values: T[]) => values[random(values.length)] as T;
  const now = india("2026-12-17 16:45");

  const all = Array.from({ length: 3000 }, () => {
    const visitor = random(400);
    const time = new Date(now.getTime() - random(200 * 24 * 60) * 60_000);
    const event = random(8) ? "view" : "whatsapp";
    const page = event === "view" ? pick("/", "/contact", "/services/msme", "/services/iso", "/blogs") : "/contact";
    return visit(time, {
      visitorId: `v${visitor}`,
      sessionId: `v${visitor}-${dayOf(time)}`,
      event,
      page,
      service: event === "whatsapp" ? pick("msme", "iso", "other") : /services\/(.+)/.exec(page)?.[1],
      source: pick("Google", "Direct", "Instagram"),
      city: pick("Ahmedabad", "Surat", "Unknown"),
      device: pick("mobile", "desktop", "tablet"),
      isBot: random(20) === 0,
    });
  });
  await VisitModel.insertMany(all);

  const choices = [
    { range: "today" },
    { range: "7" },
    { range: "30" },
    { range: "90" },
    { range: "custom", from: "2026-07-01", to: "2026-12-01" },
    { range: "custom", from: "2026-12-05", to: "2026-12-05" },
  ];
  const filters: Filters[] = [
    {},
    { city: "Surat" },
    { source: "Google", device: "mobile" },
    { page: "/services/iso" },
    { service: "msme" },
    { service: "msme", page: "/blogs", city: "Ahmedabad" },
  ];

  for (const choice of choices) {
    for (const filter of filters) {
      const label = JSON.stringify({ choice, filter });
      const period = getPeriod(choice, now);
      const data = await getDashboard(period, filter, now);
      const hand = countByHand(all, period, filter);

      assert.deepEqual(data.totals, hand.totals, label);
      if (data.previous) assert.deepEqual(data.previous, countByHand(all, period.previous, filter).totals, label);
      for (const list of ["sources", "pages", "cities", "devices"] as const) {
        const rows = Object.fromEntries(data[list].map(({ key, visitors, views, clicks }) => [key, [visitors, views, clicks]]));
        assert.deepEqual(rows, hand[list], `${list} ${label}`);
      }

      for (const [index, point] of data.trend.entries()) {
        const next = data.trend[index + 1];
        const inBucket = hand.rows.filter(
          ({ timestamp }) => timestamp >= new Date(point.start) && (!next || timestamp < new Date(next.start)),
        );
        assert.equal(point.visitors, hand.unique(inBucket, "visitorId"), `trend ${label}`);
        assert.equal(point.clicks, inBucket.filter(({ event }) => event === "whatsapp").length, `trend ${label}`);
      }
      assert.equal(data.trend.reduce((sum, { clicks }) => sum + clicks, 0), data.totals.clicks, `trend ${label}`);

      for (const row of data.services) {
        const about = hand.rows.filter(({ service }) => service === row.key);
        const viewers = new Set(about.filter(({ event, isOld }) => event === "view" && !isOld).map(({ visitorId }) => visitorId));
        const clicks = about.filter(({ event }) => event === "whatsapp");
        const clickers = new Set(clicks.map(({ visitorId }) => visitorId).filter((id) => viewers.has(id)));
        assert.deepEqual(
          [row.measured, row.clickers, row.views, row.clicks],
          [viewers.size, clickers.size, about.length - clicks.length, clicks.length],
          `${row.key} ${label}`,
        );
      }
    }
  }
});

test("visits from the old website are grouped by address and pauses", async () => {
  const old = (time: string, fields: object) => ({ city: "Surat", device: "mobile", browser: "Chrome", timestamp: india(time), ...fields });
  await VisitModel.collection.insertMany([
    old("2026-11-01 10:00", { ip: "1.1.1.1", page: "/", referrer: "https://www.google.com/" }),
    old("2026-11-01 10:20", { ip: "1.1.1.1", page: "/services/msme/", referrer: "https://www.google.com/" }),
    old("2026-11-01 10:50", { ip: "1.1.1.1", page: "/contact", referrer: "" }),
    old("2026-11-01 10:10", { ip: "2.2.2.2", page: "/", referrer: "https://tatvaconsultancy.in/" }),
    old("2026-11-01 10:10", { ip: "3.3.3.3", page: "/", browser: "Googlebot" }),
    old("2099-01-01 10:10", { ip: "2.2.2.2", page: "/" }),
  ]);
  const now = india("2026-11-01 23:00");
  const load = () => getDashboard(getPeriod({ range: "today" }, now), {}, now);

  assert.equal((await load()).totals.views, 0, "left out until they are prepared");
  assert.deepEqual(await upgradeVisits(), { written: 5, skipped: 1 });
  assert.deepEqual(await upgradeVisits(), { written: 0, skipped: 1 });

  const data = await load();
  assert.deepEqual(data.totals, { visitors: 2, visits: 3, views: 4, clicks: 0, measured: 0, clickers: 0 });
  assert.deepEqual(data.sources.map(({ key, views }) => [key, views]), [["Direct", 2], ["Google", 2]]);
  assert.equal(data.services[0]?.views, 1);
  assert.equal(data.bots, 1);
  assert.equal(data.exactSince, now.toISOString());
});

test("the old website and the new one are never compared with each other", async () => {
  const day = (date: string, fields: Partial<Visit>) => visit(india(`${date} 10:00`), { sessionId: date, ...fields });
  await VisitModel.insertMany([
    ...["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].map((date) => day(date, { visitorId: "old", isOld: true })),
    ...["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"].map((date) => day(date, { visitorId: date })),
    day("2026-12-08", { visitorId: "2026-12-08", event: "whatsapp", service: "msme" }),
  ]);
  const now = india("2026-12-08 20:00");
  const load = (from: string, to: string) => getDashboard(getPeriod({ range: "custom", from, to }, now), {}, now);

  assert.equal((await load("2026-12-04", "2026-12-04")).previous?.visits, 1);
  // Counting began during 1 December, so that day is not a full one.
  assert.equal((await load("2026-12-03", "2026-12-04")).previous, null);
  assert.equal((await load("2026-12-05", "2026-12-06")).previous, null);
  assert.equal((await load("2026-12-04", "2026-12-05")).previous, null);
  assert.equal((await load("2026-12-07", "2026-12-07")).previous?.visitors, 1);

  const mixed = await load("2026-12-03", "2026-12-08");
  assert.deepEqual([mixed.totals.visitors, mixed.totals.measured, mixed.totals.clickers], [5, 4, 1]);
  assert.equal(mixed.exactSince, india("2026-12-05 10:00").toISOString());
});
