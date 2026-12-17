import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { ServiceCard, serviceGridClass } from "@/components/site/ServiceCard";
import { pageMetadata } from "@/lib/seo";
import { getServices } from "@/lib/services";
import { breadcrumbData } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Registration, Certification & Approval Services",
  description:
    "All services from Tatva Consultancy: company registration, MSME, trademark, GeM, ISO, NSIC, R&B, IEM, factory licence, GPCB, loans and subsidy.",
  path: "/services",
  image: "services",
});

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <JsonLd data={breadcrumbData({ name: "Services", path: "/services" })} />
      <PageHero
        title="Our Services"
        intro="Registration, certification and government approvals for startups and industries."
        crumb="Services"
      />
      <section aria-label="All services" className="bg-ice py-16 lg:py-20">
        <div className={`shell ${serviceGridClass}`}>
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} headingLevel="h2" />
          ))}
        </div>
      </section>
    </>
  );
}
