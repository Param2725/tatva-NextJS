import { Schema, model, models, type Model } from "mongoose";
import type { Post } from "@/lib/post-schema";

const postMongoSchema = new Schema<Post>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, default: "" },
    category: { type: String, default: "" },
    author: { type: String, default: "" },
    // Validated by postSchema before saving.
    cover: { type: Schema.Types.Mixed, default: null } as never,
    body: { type: Schema.Types.Mixed, required: true } as never,
    service: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    publishedAt: Date,
  },
  { timestamps: true, minimize: false },
);

postMongoSchema.index({ status: 1, publishedAt: -1 });

export const PostModel: Model<Post> = (models.Post as Model<Post> | undefined) ?? model<Post>("Post", postMongoSchema);
