import { recordActivity } from "@/lib/analytics/record";
import { readUrl } from "@/lib/analytics/url";
import { enquiryUrl } from "@/lib/enquiry-message";
import { getServices } from "@/lib/services";

/**
 * Sends the visitor on to WhatsApp when a form is submitted before the page's
 * JavaScript has loaded. The click is counted, but nothing that was typed is stored.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => new FormData());
  const services = await getServices();

  try {
    const referrer = request.headers.get("referer") ?? "";
    const page = readUrl(referrer)?.pathname;
    const service = services.find(({ slug }) => slug === form.get("service"))?.slug;
    if (page) await recordActivity(request, { event: "whatsapp", page, service, referrer });
  } catch (error) {
    console.error("WhatsApp click not counted:", error);
  }
  return new Response(null, { status: 303, headers: { Location: enquiryUrl(form, services) } });
}
