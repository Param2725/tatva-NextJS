import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContactSection } from "@/components/site/ContactSection";
import { PageHero } from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";
import { getServices } from "@/lib/services";
import { breadcrumbData, businessData } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us for a Free Consultation",
  description:
    "Call, WhatsApp or write to Tatva Consultancy in Sola, Ahmedabad for help with registration, certification and government approvals.",
  path: "/contact",
  image: "contact",
});

export default async function ContactPage() {
  return (
    <>
      <JsonLd data={[businessData(), breadcrumbData({ name: "Contact Us", path: "/contact" })]} />
      <PageHero
        title="Contact Us"
        intro="Call, write, or send us your details. We reply to every enquiry the same day."
        crumb="Contact Us"
      />
      <ContactSection services={await getServices()} />
    </>
  );
}
