import type { Metadata } from "next";
import { ServiceEditor } from "@/components/admin/ServiceEditor";
import { requireAccess } from "@/lib/admin/auth";
import { serviceDraftSchema } from "@/lib/service-schema";

export const metadata: Metadata = { title: "Add service" };

/** The sections most service pages have, ready to fill in. */
const starter = {
  title: "",
  summary: "",
  sections: [
    { type: "text", body: "" },
    { type: "cards", layout: "feature", heading: "", items: [{ title: "" }, { title: "" }, { title: "" }, { title: "" }] },
    { type: "steps", heading: "", items: [{ title: "" }, { title: "" }, { title: "" }] },
    { type: "faq", heading: "Frequently Asked Questions", items: [{ question: "", answer: "" }] },
  ],
};

export default async function NewServicePage() {
  await requireAccess("services");
  const defaults = serviceDraftSchema.omit({ name: true, slug: true }).parse(starter);

  return <ServiceEditor id={null} version="" service={{ ...defaults, name: "", slug: "" }} />;
}
