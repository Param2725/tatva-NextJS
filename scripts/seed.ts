/**
 * Loads the starter services, and the starter blog posts as drafts.
 * Services and posts that already exist are left alone, so this is safe to run twice.
 * Pass --overwrite to replace existing services with the starter content. Posts are never replaced.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import mongoose from "mongoose";
import starterContent from "@/content/services.json";
import { connectDb } from "@/lib/db";
import { postDraftSchema } from "@/lib/post-schema";
import { serviceSchema } from "@/lib/service-schema";
import { site } from "@/lib/site";
import { PostModel } from "@/models/Post";
import { ServiceModel } from "@/models/Service";
import { readMarkdownPost } from "./markdown-post";

const postFolder = join(process.cwd(), "src/content/posts");

async function starterPosts() {
  const files = (await readdir(postFolder)).filter((name) => name.endsWith(".md")).sort();
  return Promise.all(
    files.map(async (name) => {
      const post = readMarkdownPost(await readFile(join(postFolder, name), "utf8"));
      return postDraftSchema.parse({ author: site.name, ...post, status: "draft" });
    }),
  );
}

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

  const posts = await starterPosts();
  await PostModel.init();
  let added = 0;
  for (const post of posts) {
    const result = await PostModel.updateOne({ slug: post.slug }, { $setOnInsert: post }, { upsert: true });
    added += result.upsertedCount;
  }
  console.log(`${added} of ${posts.length} starter blog posts added as drafts, ${posts.length - added} already there.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
