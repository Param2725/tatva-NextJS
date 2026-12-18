import { connectDb } from "@/lib/db";

/**
 * For the host's health check and uptime monitors: 200 when the site can
 * reach its database, 503 when it cannot. It says nothing else about the setup.
 */
export async function GET() {
  try {
    const { connection } = await connectDb();
    await connection.db?.admin().ping();
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json({ status: "database unreachable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
