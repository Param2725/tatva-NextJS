import { canOpen } from "@/lib/admin/access";
import { getAdmin } from "@/lib/admin/auth";
import { getDashboard, matching } from "@/lib/analytics/dashboard";
import { csvExport } from "@/lib/analytics/export-csv";
import { pdfExport } from "@/lib/analytics/export-pdf";
import { getFilters } from "@/lib/analytics/filters";
import { getNames } from "@/lib/analytics/names";
import { getChoice, getPeriod } from "@/lib/analytics/period";

const refuse = (status: number, message: string) => new Response(message, { status });

/** Downloads the period and filters chosen on the dashboard, as rows (CSV) or as a report (PDF). */
export async function GET(request: Request) {
  try {
    const admin = await getAdmin();
    if (!admin) return refuse(401, "You are signed out. Sign in to the admin, then try again.");
    if (!canOpen(admin, "dashboard")) return refuse(403, "Your account may not open the dashboard.");
    const params = new URL(request.url).searchParams;
    const now = new Date();
    const period = getPeriod(getChoice(params), now);
    const filters = getFilters(params);
    const isPdf = params.get("format") === "pdf";

    const name = `website-${[...new Set([period.firstDay, period.lastDay])].join("-to-")}.${isPdf ? "pdf" : "csv"}`;
    const body = isPdf
      ? new Uint8Array(await pdfExport(await getDashboard(period, filters, now)))
      : csvExport(await matching(period, filters), await getNames());
    return new Response(body, {
      headers: {
        "Content-Type": isPdf ? "application/pdf" : "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Dashboard export failed:", error);
    return refuse(500, "The file could not be made because of a fault on the server. Try again in a moment.");
  }
}
