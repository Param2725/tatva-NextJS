/**
 * Carries what a visitor typed on a service page over to the contact form.
 * Session storage keeps personal details out of the address bar and history.
 */
export type EnquiryDraft = { name: string; email: string; phone: string; service: string };

const key = "tatva-enquiry-draft";

export function saveEnquiryDraft(draft: EnquiryDraft) {
  try {
    sessionStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // Storage can be blocked. The contact page still opens with the service chosen.
  }
}

export function readEnquiryDraft(): Partial<EnquiryDraft> {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "{}") as Partial<EnquiryDraft>;
  } catch {
    return {};
  }
}

export function clearEnquiryDraft() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Nothing was stored.
  }
}
