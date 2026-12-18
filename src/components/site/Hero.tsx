import { ArrowRight, CircleCheck } from "lucide-react";
import Image from "next/image";
import { site } from "@/lib/site";

const highlights = [
  "Company Registration",
  "Startup India Registration",
  "ISO Certifications",
  "Trademark Registration",
];

export function Hero({ serviceCount }: { serviceCount: number }) {
  const stats = [
    { value: `${site.google.rating}/5`, label: `Google Rating (${site.google.reviewCount} reviews)` },
    { value: String(site.foundedYear), label: "Established in Ahmedabad" },
    { value: String(serviceCount), label: "Registration Services" },
    { value: "24 hrs", label: "To Start Most Registrations" },
  ];

  return (
    <section
      id="home"
      data-dark
      className="relative overflow-hidden bg-[linear-gradient(135deg,#03045e_0%,#023e8a_50%,#0077b6_100%)] pt-20 lg:pt-32"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-40 -right-40 size-96 rounded-full bg-[radial-gradient(circle,#00b4d8,transparent)] opacity-10" />
        <div className="absolute bottom-0 -left-20 size-80 rounded-full bg-[radial-gradient(circle,#48cae4,transparent)] opacity-8" />
        <svg className="absolute inset-0 size-full opacity-5">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="shell relative pb-16 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="mb-5 text-[clamp(2rem,4vw,3.25rem)] leading-[1.15] font-extrabold tracking-[-0.5px] text-white">
              Simplifying{" "}
              <span className="bg-linear-to-r from-orange to-orange-deep bg-clip-text text-transparent">
                Business Registration
              </span>{" "}
              for Startups &amp; Industries.
            </h1>

            <p className="mb-8 max-w-[520px] text-[clamp(1rem,1.8vw,1.15rem)] leading-[1.7] text-white/75">
              Fast, compliant, and affordable company registration services tailored for Indian startups and small
              businesses. We start most registrations within <strong className="text-aqua">24 hours</strong> of
              receiving your documents, with complete end-to-end support.
            </p>

            <ul className="mb-10 grid grid-cols-2 gap-2.5">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[13.5px] font-medium text-white/80">
                  <CircleCheck size={15} className="shrink-0 text-aqua" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-4">
              <a
                href="#contact"
                className="flex items-center gap-2 rounded-lg bg-orange px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(247,127,0,0.5)] transition duration-200 hover:-translate-y-0.5 hover:bg-orange-deep hover:shadow-[0_8px_30px_rgba(247,127,0,0.6)]"
              >
                Get Free Consultation
                <ArrowRight size={16} aria-hidden />
              </a>
              <a
                href="#services"
                className="flex items-center gap-2 rounded-lg border-[1.5px] border-white/25 bg-white/8 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white/45 hover:bg-white/15"
              >
                View Services
              </a>
            </div>
          </div>

          <div className="group relative hidden overflow-hidden rounded-2xl shadow-2xl lg:block">
            <Image
              src="/hero.png"
              alt="Registration, certification and government approval, handled under one roof"
              width={737}
              height={572}
              quality={90}
              sizes="(min-width: 1024px) 600px, 1px"
              loading="eager"
              className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end bg-navy/40 px-6 py-5 text-center">
              <dt className="mt-1 text-[12.5px] font-medium text-white/60">{stat.label}</dt>
              <dd className="text-[clamp(1.5rem,3vw,2rem)] leading-none font-extrabold tracking-[-0.5px] text-aqua">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 block h-[60px] w-full"
        aria-hidden
      >
        <path d="M0,60 C360,0 1080,60 1440,20 L1440,60 Z" fill="#f0f9ff" />
      </svg>
    </section>
  );
}
