import "server-only";
import { randomUUID } from "node:crypto";
import { isbot } from "isbot";
import { cookies } from "next/headers";
import { after, userAgent } from "next/server";
import { z } from "zod";
import { isTeamBrowser } from "@/lib/admin/auth";
import { cleanPage, serviceOf } from "@/lib/analytics/page";
import { lookUpPlace, placeFromHeaders } from "@/lib/analytics/place";
import { cleanReferrer, sourceOf } from "@/lib/analytics/source";
import { connectDb } from "@/lib/db";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { VisitModel, visitLength, type Device } from "@/models/Visit";

const visitorCookie = "tatva_visitor";
// Mobile networks put many visitors behind one address, so this is far above what one person does.
const limit = { name: "activity", max: 1000, minutes: 10 };
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const activitySchema = z.object({
  event: z.enum(["view", "whatsapp"]),
  page: z.string().startsWith("/").max(500),
  referrer: z.string().max(4000).default(""),
  search: z.string().max(4000).default(""),
  service: z.string().max(100).optional(),
  /** True for iPads, which otherwise say they are Macs. */
  isTouch: z.boolean().default(false),
  /** True for browsers driven by a program. */
  isAutomated: z.boolean().default(false),
});

export type Activity = z.input<typeof activitySchema>;

function deviceOf(type: string | undefined, osName: string | undefined, isTouch: boolean): Device {
  if (type === "mobile") return "mobile";
  return type === "tablet" || (isTouch && osName === "Mac OS") ? "tablet" : "desktop";
}

/**
 * Stores one page view or WhatsApp click. The time always comes from the server.
 * Browsers that have signed in to the admin are not counted.
 */
export async function recordActivity(request: Request, input: Activity) {
  const activity = activitySchema.parse(input);
  const page = cleanPage(activity.page);
  if (!page || (await isTeamBrowser()) || (await isRateLimited(request.headers, limit))) return;

  const { headers } = request;
  const agent = userAgent({ headers });
  const isBot = !agent.ua || activity.isAutomated || isbot(agent.ua);
  const timestamp = new Date();
  const store = await cookies();
  const saved = store.get(visitorCookie)?.value ?? "";
  const visitorId = uuid.test(saved) ? saved : randomUUID();

  await connectDb();
  const last =
    visitorId === saved ? await VisitModel.findOne({ visitorId, isBot: false }).sort({ timestamp: -1 }).lean() : null;
  const isSameVisit = last !== null && timestamp.getTime() - last.timestamp.getTime() < visitLength;
  const source = sourceOf({ ...activity, host: headers.get("host") ?? "", userAgent: agent.ua });

  const visit = {
    // After a long pause on a page, the visitor still came from the same place.
    ...(isSameVisit
      ? { sessionId: last.sessionId, source: last.source }
      : { sessionId: randomUUID(), source: source ?? last?.source ?? "Direct" }),
    ...(isSameVisit ? { city: last.city, region: last.region, country: last.country } : placeFromHeaders(headers)),
  };

  await VisitModel.create({
    ...visit,
    event: activity.event,
    visitorId,
    page,
    service: activity.event === "whatsapp" ? activity.service || "other" : serviceOf(page),
    referrer: cleanReferrer(activity.referrer),
    device: deviceOf(agent.device.type, agent.os.name, activity.isTouch),
    browser: agent.browser.name ?? "Unknown",
    isBot,
    timestamp,
  });

  store.set(visitorCookie, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: site.url.startsWith("https:"),
    path: "/",
    // The longest that browsers allow.
    maxAge: 400 * 24 * 60 * 60,
  });

  if (!isSameVisit && !isBot && visit.city === "Unknown") {
    const { sessionId } = visit;
    after(async () => {
      const place = await lookUpPlace(clientIp(headers));
      if (place) await VisitModel.updateMany({ sessionId, city: "Unknown" }, { $set: place });
    });
  }
}
