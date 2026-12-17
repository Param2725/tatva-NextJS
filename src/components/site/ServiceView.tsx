import { PageHero } from "@/components/site/PageHero";
import { ServiceEnquiry } from "@/components/site/ServiceEnquiry";
import { IntroText, ServiceSections } from "@/components/site/ServiceSections";
import type { Service, ServiceSection } from "@/lib/service-schema";

/** Text at the start of the page sits beside the enquiry form. Returns where that ends. */
export function introLength(sections: ServiceSection[]) {
  const firstBand = sections.findIndex((section) => section.type !== "text");
  return firstBand === -1 ? sections.length : firstBand;
}

/** The banner, opening text and enquiry form of a service page. */
export function ServiceTop({ service }: { service: Service }) {
  const intro = service.sections.slice(0, introLength(service.sections)).filter((section) => section.type === "text");

  return (
    <>
      <PageHero title={service.title} intro={service.tagline} crumb={service.name} />
      <section className="bg-white py-16 lg:py-20">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="text-base leading-relaxed text-gray-700 text-justify md:text-lg md:leading-relaxed lg:col-span-7">
            <IntroText sections={intro} />
          </div>
          <div className="relative mt-6 lg:col-span-5 lg:mt-0">
            <ServiceEnquiry slug={service.slug} />
          </div>
        </div>
      </section>
    </>
  );
}

export function ServiceBody({ service }: { service: Service }) {
  return <ServiceSections sections={service.sections.slice(introLength(service.sections))} />;
}
