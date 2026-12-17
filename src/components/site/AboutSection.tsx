import { ArrowRight, Award, CircleCheck, Scale, ShieldCheck } from "lucide-react";
import { InfoBadge } from "@/components/site/InfoBadge";
import { NavyCard } from "@/components/site/NavyCard";
import { site } from "@/lib/site";

const points = [
  "Dedicated relationship manager for every client",
  "Transparent pricing with no hidden charges",
  "Regular updates at every step of the process",
  "Post-registration compliance support included",
  "Secure digital document handling",
  `Based in ${site.address}`,
];

export function AboutSection({ serviceCount }: { serviceCount: number }) {
  return (
    <section id="about" className="bg-white py-20">
      <div className="shell grid items-center gap-14 lg:grid-cols-2">
        <div>
          <NavyCard
            label="OUR MISSION"
            statement="Making legal compliance accessible and affordable for every Indian entrepreneur."
            figures={[
              { value: String(site.foundedYear), label: "Established" },
              { value: String(serviceCount), label: "Services" },
              { value: `${site.google.rating}/5`, label: "Google Rating" },
            ]}
          />
          <ul className="mt-6 flex flex-wrap gap-4">
            <InfoBadge icon={ShieldCheck} title="MCA Authorized" text="Registered with Ministry of Corporate Affairs" />
            <InfoBadge icon={Award} title="ISO 9001 Certified" text="Quality management" />
            <InfoBadge icon={Scale} title="Legal Experts" text="CA, CS & Legal Professionals on team" />
          </ul>
        </div>

        <div>
          <h2 className="mb-5 text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.2] font-extrabold tracking-[-0.3px] text-navy">
            Your Trusted Legal Partner for Business Growth
          </h2>
          <div className="mb-8 space-y-6 text-[15px] leading-[1.75] text-gray-600">
            <p>
              Tatva Consultancy is a leading business registration and compliance firm based in India, serving startup
              founders and SMEs since {site.foundedYear}. Our team of Chartered Accountants, Company Secretaries, and
              legal professionals brings combined expertise to every engagement.
            </p>
            <p>
              We believe that every entrepreneur deserves access to professional legal support without paying enterprise
              prices. That&rsquo;s why we&rsquo;ve built transparent, affordable packages that cover everything from
              registration to ongoing compliance.
            </p>
          </div>
          <ul className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[13.5px] font-medium text-gray-700">
                <CircleCheck size={16} className="mt-0.5 shrink-0 text-orange" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-xl bg-orange px-6 py-3 text-[14px] font-bold text-white shadow-[0_4px_16px_rgba(247,127,0,0.3)] transition duration-200 hover:-translate-y-0.5 hover:bg-orange-deep"
          >
            Talk to an Expert
            <ArrowRight size={15} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
