import { Schema, model, models, type Model } from "mongoose";

export const devices = ["mobile", "desktop", "tablet"] as const;
export type Device = (typeof devices)[number];

/** A visit ends after this long without activity, in milliseconds. */
export const visitLength = 30 * 60_000;

/**
 * One thing a visitor did: opened a page, or opened WhatsApp from a form.
 * It holds no name, phone number, email, IP address or place.
 */
export type Visit = {
  event: "view" | "whatsapp";
  /** Random ID from a cookie. It tells browsers apart, not people. */
  visitorId: string;
  /** One visit. A new one starts after 30 minutes without activity. */
  sessionId: string;
  page: string;
  /** Service that the page is about, or that was chosen in the form. */
  service?: string;
  /** Where the visit came from, such as "Google". The same for the whole visit. */
  source: string;
  /** Page that linked here, without its query string. */
  referrer: string;
  device: Device;
  browser: string;
  isBot: boolean;
  timestamp: Date;
};

const visitMongoSchema = new Schema<Visit>({
  event: { type: String, enum: ["view", "whatsapp"], required: true },
  visitorId: { type: String, required: true },
  sessionId: { type: String, required: true },
  page: { type: String, required: true },
  service: String,
  source: { type: String, required: true },
  referrer: { type: String, default: "" },
  device: { type: String, enum: devices, required: true },
  browser: { type: String, default: "Unknown" },
  isBot: { type: Boolean, required: true },
  timestamp: { type: Date, required: true },
});

visitMongoSchema.index({ timestamp: -1 });
visitMongoSchema.index({ visitorId: 1, timestamp: -1 });
visitMongoSchema.index({ sessionId: 1 });

export const VisitModel: Model<Visit> =
  (models.Visit as Model<Visit> | undefined) ?? model<Visit>("Visit", visitMongoSchema);
