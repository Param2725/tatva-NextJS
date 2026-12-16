import { Schema, model, models, type Model } from "mongoose";
import { serviceGroups, type Service } from "@/lib/service-schema";

const serviceMongoSchema = new Schema<Service>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    group: { type: String, enum: Object.keys(serviceGroups), required: true },
    icon: { type: String, default: "file-text" },
    summary: { type: String, required: true },
    features: { type: [String], default: [] },
    timeline: { type: String, default: "" },
    priceLabel: { type: String, default: "" },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    // Section shapes vary by type and are validated by serviceSchema before saving.
    sections: { type: [Schema.Types.Mixed], default: [] } as never,
  },
  { timestamps: true },
);

serviceMongoSchema.index({ status: 1, order: 1 });

export const ServiceModel: Model<Service> =
  (models.Service as Model<Service> | undefined) ?? model<Service>("Service", serviceMongoSchema);
