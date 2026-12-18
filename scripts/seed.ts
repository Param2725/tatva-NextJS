/**
 * Loads the starter services, the client reviews, and the starter blog posts as drafts.
 * What already exists is left alone, so this is safe to run twice. Reviews are added
 * only when there are none, so one that was deleted in the admin does not come back.
 * Pass --overwrite to replace existing services with the starter content. Nothing else is replaced.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import mongoose from "mongoose";
import starterContent from "@/content/services.json";
import starterReviews from "@/content/testimonials.json";
import { connectDb } from "@/lib/db";
import { postDraftSchema } from "@/lib/post-schema";
import { reviewSchema } from "@/lib/review-schema";
import { serviceSchema } from "@/lib/service-schema";
import { site } from "@/lib/site";
import { PostModel } from "@/models/Post";
import { ReviewModel } from "@/models/Review";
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
    const exists = await ServiceModel.exists({ slug: service.slug });
    if (exists && !overwrite) continue;
    if (exists) await ServiceModel.updateOne({ slug: service.slug }, { $set: service });
    else await ServiceModel.create(service);
    written += 1;
  }
  console.log(`${written} of ${services.length} services written, ${services.length - written} left unchanged.`);

  if (await ReviewModel.exists({})) {
    console.log("Reviews left unchanged, because the database already has some.");
  } else {
    const reviews = await ReviewModel.create(reviewSchema.array().parse(starterReviews));
    console.log(`${reviews.length} client reviews added.`);
  }

  const posts = await starterPosts();
  await PostModel.init();
  let added = 0;
  for (const post of posts) {
    if (await PostModel.exists({ slug: post.slug })) continue;
    await PostModel.create(post);
    added += 1;
  }
  console.log(`${added} of ${posts.length} starter blog posts added as drafts, ${posts.length - added} already there.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
