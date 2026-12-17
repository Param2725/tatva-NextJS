import type { EnquiryInput } from "@/lib/enquiry-schema";

/** Sends an enquiry to the server. Resolves to true only once it has been saved. */
export async function sendEnquiry(enquiry: Omit<EnquiryInput, "referrer">): Promise<boolean> {
  const isOwnPage = document.referrer.startsWith(window.location.origin);
  try {
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, referrer: isOwnPage ? "" : document.referrer }),
      // Finishes even if the visitor leaves the page.
      keepalive: true,
      signal: AbortSignal.timeout(20_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
