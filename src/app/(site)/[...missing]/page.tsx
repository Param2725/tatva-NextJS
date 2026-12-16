import { notFound } from "next/navigation";

/** Sends unknown addresses to the site's own 404 page, with its header and footer. */
export default function MissingPage() {
  notFound();
}
