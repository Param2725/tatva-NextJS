import { activitySchema, recordActivity } from "@/lib/analytics/record";

const done = (status: number) => new Response(null, { status });

/** Counts a page view or a WhatsApp click for the dashboard. */
export async function POST(request: Request) {
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return done(403);
  if (Number(request.headers.get("content-length")) > 10_000) return done(413);

  const activity = activitySchema.safeParse(await request.json().catch(() => null));
  if (!activity.success) return done(400);

  try {
    await recordActivity(request, activity.data);
    return done(204);
  } catch (error) {
    console.error("Visit not counted:", error);
    return done(500);
  }
}
