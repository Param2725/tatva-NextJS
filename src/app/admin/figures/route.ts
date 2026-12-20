import { canOpen } from "@/lib/admin/access";
import { getAdmin } from "@/lib/admin/auth";
import { getDashboard } from "@/lib/analytics/dashboard";
import { getFilters } from "@/lib/analytics/filters";
import { getChoice, getPeriod } from "@/lib/analytics/period";

/** Fresh figures for the open dashboard. Takes the same address parameters as the page. */
export async function GET(request: Request) {
  try {
    const admin = await getAdmin();
    if (!admin) return new Response(null, { status: 401 });
    if (!canOpen(admin, "dashboard")) return new Response(null, { status: 403 });
    const params = new URL(request.url).searchParams;
    const now = new Date();
    const data = await getDashboard(getPeriod(getChoice(params), now), getFilters(params), now);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Dashboard figures failed:", error);
    return new Response(null, { status: 500 });
  }
}
