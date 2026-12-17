/**
 * Prepares the visits recorded by the old website for the dashboard:
 * npm run visits:upgrade. Safe to run twice.
 */
import mongoose from "mongoose";
import { upgradeVisits } from "@/lib/analytics/upgrade";
import { connectDb } from "@/lib/db";
import { VisitModel } from "@/models/Visit";

async function main() {
  await connectDb();
  await VisitModel.init();
  const { written, skipped } = await upgradeVisits();
  console.log(`${written} old visits are ready for the dashboard.`);
  if (skipped) console.log(`${skipped} were left out, because they have no page or a time in the future.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
