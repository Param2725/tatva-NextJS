import { enquiryUrl } from "@/lib/enquiry-message";
import { getServices } from "@/lib/services";

/**
 * Sends the visitor on to WhatsApp when a form is submitted before the page's
 * JavaScript has loaded. Nothing is stored.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => new FormData());
  return new Response(null, { status: 303, headers: { Location: enquiryUrl(form, await getServices()) } });
}
