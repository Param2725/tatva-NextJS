import "server-only";
import { connectDb } from "@/lib/db";
import { RateLimitModel } from "@/models/RateLimit";

type Limit = { name: string; max: number; minutes: number };

/** True once there were more than `max` requests within the period. Each `key` is counted on its own. */
export async function isRateLimited({ name, max, minutes }: Limit, key = "all") {
  const length = minutes * 60_000;
  const period = Math.floor(Date.now() / length);

  try {
    await connectDb();
    const { count } = await RateLimitModel.findOneAndUpdate(
      { _id: `${name}:${key}:${period}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((period + 1) * length) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
    return count > max;
  } catch (error) {
    // A fault in the counter must not turn away a real visitor.
    console.error("Rate limit check failed:", error);
    return false;
  }
}
