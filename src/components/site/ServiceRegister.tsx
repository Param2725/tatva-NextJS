import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { groupServices } from "@/lib/services";
import type { Service } from "@/lib/service-schema";

/** Every service on one screen, grouped by what the customer is trying to do. */
export function ServiceRegister({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  const GroupHeading = `h${headingLevel}` as "h2" | "h3";
  const ServiceHeading = `h${headingLevel + 1}` as "h3" | "h4";

  return (
    <div className="border-t-2 border-navy">
      {groupServices(services).map((group) => (
        <section
          key={group.id}
          aria-labelledby={`group-${group.id}`}
          className="grid gap-x-10 border-b border-navy/30 py-8 lg:grid-cols-[15rem_1fr]"
        >
          <GroupHeading id={`group-${group.id}`} className="pb-3 text-xl leading-snug text-navy lg:pt-5">
            {group.label}
          </GroupHeading>
          <ul className="divide-y divide-line">
            {group.services.map((service) => (
              <li
                key={service.slug}
                className="group relative grid grid-cols-[2rem_1fr] gap-x-4 gap-y-1 py-5 md:grid-cols-[2rem_1fr_11rem_1.5rem]"
              >
                <ServiceIcon name={service.icon} size={25} className="mt-0.5 text-blue" />
                <div>
                  <ServiceHeading className="text-xl leading-snug font-semibold text-navy">
                    <Link
                      href={`/services/${service.slug}`}
                      className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
                    >
                      {service.name}
                    </Link>
                  </ServiceHeading>
                  <p className="mt-1 max-w-[62ch] text-slate">{service.summary}</p>
                </div>
                <p className="col-start-2 text-ink md:col-start-3 md:pt-0.5">
                  <span className="text-slate md:block">Usual time </span>
                  <span className="font-semibold">{service.timeline}</span>
                </p>
                <ArrowRight size={20} className="mt-1 hidden text-blue transition-transform group-hover:translate-x-1 md:block" aria-hidden />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
