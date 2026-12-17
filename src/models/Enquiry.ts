import { Schema, model, models, type Model } from "mongoose";

export const enquiryStatuses = ["new", "contacted", "in_progress", "won", "lost"] as const;

export type Enquiry = {
  /** Made in the visitor's browser (see enquirySchema). */
  _id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  /** Kept as it was at the time, in case the service is renamed or deleted later. */
  serviceName: string;
  message: string;
  /** False if the visitor sent the short form but did not finish the contact form. */
  confirmed: boolean;
  isSpam: boolean;
  status: (typeof enquiryStatuses)[number];
  notes: string;
  /** Page the enquiry was sent from, and the site that led the visitor here. */
  page: string;
  referrer: string;
  createdAt: Date;
  updatedAt: Date;
};

const enquiryMongoSchema = new Schema<Enquiry>(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    service: { type: String, required: true },
    serviceName: { type: String, required: true },
    message: { type: String, default: "" },
    confirmed: { type: Boolean, default: false },
    isSpam: { type: Boolean, default: false },
    status: { type: String, enum: enquiryStatuses, default: "new" },
    notes: { type: String, default: "" },
    page: { type: String, default: "" },
    referrer: { type: String, default: "" },
  },
  { timestamps: true },
);

enquiryMongoSchema.index({ createdAt: -1 });
enquiryMongoSchema.index({ status: 1, createdAt: 1 });

export const EnquiryModel: Model<Enquiry> =
  (models.Enquiry as Model<Enquiry> | undefined) ?? model<Enquiry>("Enquiry", enquiryMongoSchema);
