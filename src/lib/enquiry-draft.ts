/**
 * Carries what a visitor typed on a service page over to the contact form.
 * Session storage keeps personal details out of the address bar and history.
 */
export type EnquiryDraft = {
  /** Lets the contact form update this enquiry instead of adding a second one. */
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  page: string;
};

const key = "tatva-enquiry-draft";

/** Long and random, so nobody can guess another visitor's enquiry. */
export function newEnquiryId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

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
