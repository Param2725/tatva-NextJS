import "server-only";
import { connectDb } from "@/lib/db";
import { otherService, spamTrapName } from "@/lib/enquiry-fields";
import type { EnquiryInput } from "@/lib/enquiry-schema";
import { getService } from "@/lib/services";
import { EnquiryModel } from "@/models/Enquiry";

const isDuplicate = (error: unknown) => (error as { code?: unknown } | null)?.code === 11000;

/**
 * Saves an enquiry, or updates it if the same one was sent before.
 * Reports what happened, so alerts go out only when there is something new.
 */
export async function saveEnquiry(input: EnquiryInput) {
  await connectDb();
  const service = (await getService(input.service)) ?? otherService;

  const details = {
    name: input.name,
    phone: input.phone,
    email: input.email,
    service: service.slug,
    serviceName: service.name,
    message: input.message,
  };
  const update = {
    $set: { ...details, confirmed: input.confirmed, isSpam: input[spamTrapName] !== "" },
    $setOnInsert: { page: input.page, referrer: input.referrer },
  };
  // The short form may arrive after the finished one. It must not replace it.
  const filter = input.confirmed ? { _id: input.id } : { _id: input.id, confirmed: false };

  const save = () => EnquiryModel.findOneAndUpdate(filter, update, { upsert: true, returnDocument: "before" }).lean();
  let before;
  try {
    before = await save();
  } catch (error) {
    if (!isDuplicate(error)) throw error;
    // Already saved a moment ago. Only the finished form has anything to add.
    if (!input.confirmed) return { result: "unchanged" as const, details };
    before = await save();
  }

  if (!before) return { result: "created" as const, details };
  const isChanged = Object.entries(details).some(([key, value]) => before[key as keyof typeof details] !== value);
  return { result: isChanged ? ("updated" as const) : ("unchanged" as const), details };
}

export type EnquiryDetails = Awaited<ReturnType<typeof saveEnquiry>>["details"];
