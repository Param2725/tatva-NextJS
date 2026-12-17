import "server-only";
import { createHash } from "node:crypto";
import type { AnyBulkWriteOperation, Types } from "mongoose";
import { cleanPage, serviceOf } from "@/lib/analytics/page";
import { sourceOf } from "@/lib/analytics/source";
import { VisitModel, visitLength, type Visit } from "@/models/Visit";

type OldVisit = {
  _id: Types.ObjectId;
  ip?: string;
  page?: string;
  referrer?: string;
  browser?: string;
  timestamp?: Date;
};

const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 24);

/**
 * Fills in the fields that visits from the old website lack, and leaves the
 * rest as they are. Safe to run twice. The old records tell visitors apart
 * only by IP address.
 */
export async function upgradeVisits() {
  const cursor = VisitModel.collection.find<OldVisit>({ isBot: { $exists: false } }).sort({ ip: 1, timestamp: 1 });
  let changes: AnyBulkWriteOperation<Visit>[] = [];
  let current = { ip: "", sessionId: "", source: "", lastTime: 0 };
  let written = 0;
  let skipped = 0;

  async function save() {
    if (changes.length) await VisitModel.bulkWrite(changes);
    written += changes.length;
    changes = [];
  }

  for await (const { _id, ip = "unknown", page, referrer = "", browser = "", timestamp } of cursor) {
    const path = page && cleanPage(page);
    // The old site took the time from the visitor's device, which can be wrong.
    if (!path || !timestamp || timestamp.getTime() > Date.now()) {
      skipped += 1;
      continue;
    }

    const time = timestamp.getTime();
    if (ip !== current.ip || time - current.lastTime >= visitLength) {
      const source = sourceOf({ referrer, search: "" }) ?? "Direct";
      current = { ip, sessionId: `old-${hash(`${ip} ${time}`)}`, source, lastTime: time };
    }
    current.lastTime = time;

    const service = serviceOf(path);
    const fields = {
      event: "view" as const,
      visitorId: `old-${hash(ip)}`,
      sessionId: current.sessionId,
      page: path,
      ...(service ? { service } : {}),
      source: current.source,
      isBot: /bot|headless|crawl|spider/i.test(browser),
      isOld: true,
    };
    changes.push({ updateOne: { filter: { _id }, update: { $set: fields } } });
    if (changes.length === 1000) await save();
  }
  await save();
  return { written, skipped };
}
