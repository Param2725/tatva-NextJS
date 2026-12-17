import { after } from "next/server";
import { saveEnquiry } from "@/lib/enquiries";
import { sendEnquiryAlert } from "@/lib/enquiry-alert";
import { newEnquiryId } from "@/lib/enquiry-draft";
import { spamTrapName } from "@/lib/enquiry-fields";
import { enquirySchema } from "@/lib/enquiry-schema";
import { isRateLimited } from "@/lib/rate-limit";

const maxBytes = 50_000;
// Generous, because mobile networks and offices put many people behind one address.
const limit = { name: "enquiry", max: 30, minutes: 10 };

async function readBody(request: Request, isPlainForm: boolean): Promise<unknown> {
  if (!isPlainForm) return request.json();
  const fields = Object.fromEntries(await request.formData());
  return { id: newEnquiryId(), ...fields, confirmed: fields.confirmed === "true" };
}

async function handleEnquiry(request: Request, isPlainForm: boolean) {
  if (Number(request.headers.get("content-length")) > maxBytes) return 413;

  const body = await readBody(request, isPlainForm).catch(() => undefined);
  const input = enquirySchema.safeParse(body);
  if (!input.success) return 400;
  if (await isRateLimited(request.headers, limit)) return 429;

  try {
    const { result, details } = await saveEnquiry(input.data);
    // Runs after the visitor has their answer, so a slow mail server does not hold them up.
    if (result !== "unchanged" && !input.data[spamTrapName]) after(() => sendEnquiryAlert(result, details));
    return 200;
  } catch (error) {
    console.error("Saving an enquiry failed:", error);
    return 503;
  }
}

/**
 * Saves an enquiry. The forms send JSON. If the page's JavaScript has not
 * loaded, the browser posts the form itself and is sent on to a result page.
 */
export async function POST(request: Request) {
  const isPlainForm = !request.headers.get("content-type")?.includes("application/json");
  const status = await handleEnquiry(request, isPlainForm);

  if (isPlainForm) {
    const location = status === 200 ? "/contact/sent" : "/contact/not-sent";
    return new Response(null, { status: 303, headers: { Location: location } });
  }
  return Response.json({ saved: status === 200 }, { status });
}
