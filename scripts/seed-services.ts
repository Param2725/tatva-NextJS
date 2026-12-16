/**
 * Loads the starter services into the database.
 * Services that already exist are left alone, so this is safe to run twice.
 * Pass --overwrite to replace existing services with the starter content.
 */
import mongoose from "mongoose";
import starterContent from "@/content/services.json";
import { connectDb } from "@/lib/db";
import { serviceSchema } from "@/lib/service-schema";
import { ServiceModel } from "@/models/Service";

async function main() {
  const overwrite = process.argv.includes("--overwrite");
  const services = serviceSchema.array().parse(starterContent);
  await connectDb();
  await ServiceModel.init();

  let written = 0;
  for (const service of services) {
    const result = await ServiceModel.updateOne(
      { slug: service.slug },
      overwrite ? { $set: service } : { $setOnInsert: service },
      { upsert: true },
    );
    if (result.upsertedCount || (overwrite && result.modifiedCount)) written += 1;
  }
  console.log(`${written} of ${services.length} services written, ${services.length - written} left unchanged.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
