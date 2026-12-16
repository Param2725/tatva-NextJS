import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { ServiceRegister } from "@/components/site/ServiceRegister";
import { getServices } from "@/lib/services";

export const metadata: Metadata = {
  title: "Registration, Certification & Approval Services",
  description:
    "All services from Tatva Consultancy: company registration, MSME, trademark, GeM, ISO, NSIC, R&B, IEM, factory licence, GPCB, loans and subsidy.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  return (
    <>
      <PageHero
        title="Registration, certification and approval services"
        intro="Find what you need by what you want to do. Each page explains who it is for, the steps, and common questions."
        crumbs={[{ label: "Services" }]}
      />
      <div className="shell band">
        <ServiceRegister services={await getServices()} headingLevel={2} />
      </div>
    </>
  );
}
