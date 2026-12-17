import { redirectOrNotFound } from "@/lib/redirects";

/** Every address without a page ends up here. */
export default async function MissingPage({ params }: { params: Promise<{ missing: string[] }> }) {
  const { missing } = await params;
  await redirectOrNotFound(`/${missing.join("/")}`);
}
