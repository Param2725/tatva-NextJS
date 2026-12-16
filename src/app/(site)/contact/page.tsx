import type { Metadata } from "next";
import { ContactSection } from "@/components/site/ContactSection";
import { PageHero } from "@/components/site/PageHero";
import { getServices } from "@/lib/services";

export const metadata: Metadata = {
  title: "Contact Us for a Free Consultation",
  description:
    "Call, WhatsApp or write to Tatva Consultancy in Sola, Ahmedabad for help with registration, certification and government approvals.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  return (
    <>
      <PageHero
        title="Start your free consultation"
        intro="Fill out the form and our expert will reach you within 2 hours during business hours."
        crumbs={[{ label: "Contact" }]}
      />
      <ContactSection services={await getServices()} showHeading={false} />
    </>
  );
}
