import "server-only";
import { notFound, permanentRedirect } from "next/navigation";
import { connectDb } from "@/lib/db";
import { RedirectModel } from "@/models/Redirect";

/** For an address with no page: goes to its new address if it has one, else shows the 404 page. */
export async function redirectOrNotFound(path: string): Promise<never> {
  if (process.env.MONGODB_URI) {
    await connectDb();
    const redirect = await RedirectModel.findOne({ from: path }).lean();
    if (redirect) permanentRedirect(redirect.to);
  }
  notFound();
}
