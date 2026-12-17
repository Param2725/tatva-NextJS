import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import type { Service } from "@/lib/service-schema";

type Props = { service: Service; headingLevel?: "h2" | "h3" };

export function ServiceCard({ service, headingLevel: Heading = "h3" }: Props) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition duration-250 hover:-translate-y-1 hover:border-orange hover:shadow-[0_16px_48px_rgba(0,119,182,0.14),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <div className="flex-1 p-6">
        <div className="relative mb-4 flex size-12 items-center justify-center overflow-hidden rounded-xl bg-linear-135 from-[#e0f2fe] to-[#caf0f8]">
          <span
            className="absolute inset-0 bg-linear-135 from-orange to-cyan opacity-0 transition-opacity duration-250 group-hover:opacity-100"
            aria-hidden
          />
          <ServiceIcon
            name={service.icon}
            className="relative text-orange transition-colors duration-250 group-hover:text-white"
          />
        </div>
        <Heading className="mb-2 text-[17px] leading-[1.3] font-bold text-navy uppercase">{service.name}</Heading>
        <p className="mb-4 text-[13.5px] leading-[1.65] text-gray-600">{service.summary}</p>
        <ul className="mb-5 space-y-1.5">
          {service.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2 text-[12.5px] font-medium text-gray-700">
              <span className="size-1.5 shrink-0 rounded-full bg-orange" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between border-t border-ice bg-[#fafeff] px-6 py-4 transition-colors duration-250 group-hover:bg-ice">
        <div>
          {service.priceLabel ? (
            <>
              <p className="text-[11px] font-medium text-gray-500">Starting from</p>
              <p className="font-extrabold text-navy">{service.priceLabel}</p>
            </>
          ) : null}
        </div>
        <span className="flex items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition-shadow duration-250 group-hover:shadow-[0_4px_16px_rgba(247,127,0,0.35)]">
          Get Started
          <ArrowRight size={13} aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export const serviceGridClass = "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";
