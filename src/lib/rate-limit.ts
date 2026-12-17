import "server-only";
import { connectDb } from "@/lib/db";
import { RateLimitModel } from "@/models/RateLimit";

/** The visitor's IP address, from the header that the host or proxy sets. */
export function clientIp(headers: Headers) {
  const value = headers.get(process.env.CLIENT_IP_HEADER || "x-forwarded-for");
  return value?.split(",")[0]?.trim() || "unknown";
}

type Limit = { name: string; max: number; minutes: number };

/** True once a visitor has made more than `max` requests within the period. */
export async function isRateLimited(headers: Headers, { name, max, minutes }: Limit) {
  const length = minutes * 60_000;
  const period = Math.floor(Date.now() / length);

  try {
    await connectDb();
    const { count } = await RateLimitModel.findOneAndUpdate(
      { _id: `${name}:${clientIp(headers)}:${period}` },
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
