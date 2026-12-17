/*
 * Rules shared by the enquiry forms and the server, so the server never turns
 * away something the form accepted.
 */

/** 10 to 15 digits, with spaces, brackets, plus signs and hyphens allowed. */
export const phonePattern = "[+\\(\\)\\- ]*(?:[0-9][+\\(\\)\\- ]*){10,15}";
export const emailPattern = "[^@\\s]+@[^@\\s]+\\.[^@\\s]+";

export const phoneInputProps = {
  name: "phone",
  type: "tel",
  autoComplete: "tel",
  required: true,
  maxLength: 30,
  pattern: phonePattern,
  title: "Enter at least 10 digits",
} as const;

export const emailInputProps = {
  name: "email",
  type: "email",
  autoComplete: "email",
  spellCheck: false,
  required: true,
  maxLength: 200,
  pattern: emailPattern,
  title: "Enter a full email address, such as name@example.com",
} as const;

/** Chosen when no listed service fits. */
export const otherService = { slug: "other", name: "Other / Not Sure" };

/** A field that people never see. Anything typed in it marks the enquiry as spam. */
export const spamTrapName = "extra_details";
