import type { Metadata } from "next";
import { Dashboard } from "@/components/admin/dashboard/Dashboard";
import { requireAccess } from "@/lib/admin/auth";
import { getDashboard } from "@/lib/analytics/dashboard";
import { getFilters } from "@/lib/analytics/filters";
import { getChoice, getPeriod } from "@/lib/analytics/period";

export const metadata: Metadata = { title: "Dashboard" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function DashboardPage({ searchParams }: Props) {
  await requireAccess("dashboard");
  const params = new URLSearchParams(
    Object.entries(await searchParams).flatMap(([name, value]) => (typeof value === "string" ? [[name, value]] : [])),
  );
  const now = new Date();

  return <Dashboard initial={await getDashboard(getPeriod(getChoice(params), now), getFilters(params), now)} />;
}
