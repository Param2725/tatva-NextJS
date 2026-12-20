import { z } from "zod";

/** The parts of the admin that a person can be given. Used by the menu, the checks and the user forms. */
export const sections = [
  { key: "dashboard", label: "Dashboard", href: "/admin", about: "Visits, WhatsApp clicks and downloads" },
  { key: "services", label: "Services", href: "/admin/services", about: "Service pages on the website" },
  { key: "blogs", label: "Blogs", href: "/admin/blogs", about: "Write, publish and delete blog posts" },
  { key: "reviews", label: "Reviews", href: "/admin/reviews", about: "Client letters on the homepage" },
] as const;

export type Section = (typeof sections)[number]["key"];
export const sectionKeys = sections.map(({ key }) => key);

/** Managing users is never given out. It belongs to the main admin. */
export type Area = Section | "users";

export type SignedIn = { username: string; isMain: boolean; access: Section[] };

export const canOpen = ({ isMain, access }: Pick<SignedIn, "isMain" | "access">, area: Area) =>
  isMain || (area !== "users" && access.includes(area));

/** The first page that someone may open. Everyone may open their own account. */
export const homeOf = (admin: SignedIn) => sections.find(({ key }) => canOpen(admin, key))?.href ?? "/admin/account";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._@-]{3,60}$/, "Use 3 to 60 letters, numbers, dots, hyphens, underscores or @, without spaces")
  // This would be the address of the page that adds a user.
  .refine((name) => name !== "new", "Choose a different username");

export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(200, "Use 200 characters or fewer");

export const accessSchema = z
  .array(z.enum(sectionKeys))
  .min(1, "Tick at least one")
  .transform((chosen) => sectionKeys.filter((key) => chosen.includes(key)));

/** What the main admin fills in about a person. */
export const userSchema = z.object({ username: usernameSchema, access: accessSchema });
export const newUserSchema = userSchema.extend({ password: passwordSchema });
