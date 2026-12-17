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
        title="Contact Us"
        intro="Call, write, or send us your details. We reply to every enquiry the same day."
        crumb="Contact Us"
      />
      <ContactSection services={await getServices()} />
    </>
  );
}
