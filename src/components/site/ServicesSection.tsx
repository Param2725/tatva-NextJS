import { SectionHeading } from "@/components/site/SectionHeading";
import { ServiceCard, serviceGridClass } from "@/components/site/ServiceCard";
import { ServicePager } from "@/components/site/ServicePager";
import type { Service } from "@/lib/service-schema";

const perPage = 6;

export function ServicesSection({ services }: { services: Service[] }) {
  const pages = Array.from({ length: Math.ceil(services.length / perPage) }, (_, index) =>
    services.slice(index * perPage, (index + 1) * perPage),
  );

  return (
    <section id="services" className="bg-ice py-20">
      <div className="shell">
        <SectionHeading
          title="Complete Business Registration Services"
          intro="From company incorporation to compliance, we handle all legal formalities so you can focus on building your business."
          width={580}
        />
        <ServicePager
          pages={pages.map((page, index) => (
            <div key={index} className={serviceGridClass}>
              {page.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
          ))}
        />
        <p className="mt-12 text-center text-[14.5px] font-medium text-navy/70">
          Didn&rsquo;t find the service you&rsquo;re looking for?{" "}
          <a href="#contact" className="font-bold text-orange hover:underline">
            Contact Us
          </a>{" "}
          for a custom solution.
        </p>
      </div>
    </section>
  );
}
