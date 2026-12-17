/** Shared by every phone field, so they all accept the same numbers. */
export const phoneInputProps = {
  name: "phone",
  type: "tel",
  autoComplete: "tel",
  required: true,
  pattern: "[+0-9 \\(\\)\\-]{10,18}",
  title: "Enter at least 10 digits",
} as const;
