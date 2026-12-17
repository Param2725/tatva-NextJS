import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";

/** The overview takes this place once the dashboard is built. */
export default async function AdminHome() {
  await requireAdmin();
  redirect("/admin/services");
}
