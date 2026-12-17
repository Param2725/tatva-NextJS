import { Award, CircleCheck, Clock, Heart, Mail, MapPin, Phone, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { bannerButton } from "@/components/site/button-classes";
import { InfoBadge } from "@/components/site/InfoBadge";
import { NavyCard } from "@/components/site/NavyCard";
import { PageHero } from "@/components/site/PageHero";
import { pageMetadata } from "@/lib/seo";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";
import { breadcrumbData, businessData } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "About Us: Business Registration & Certification",
  description: `${site.name}, founded in Ahmedabad in ${site.foundedYear} by ${site.founder}. Registration, certification and compliance support across India.`,
  path: "/about-us",
  image: "about-us",
});

const strengths = [
  {
    icon: Target,
    title: "Committed to Quality",
    text: "We have established ourselves as leading enterprises actively committed towards offering best quality services. Our team is hired based on experience, qualification, and domain knowledge.",
    color: "#0077b6",
  },
  {
    icon: Award,
    title: "Best-in-Class Service",
    text: "Our services are highly demanded in the market for their timely execution, reliability, and cost-effectiveness. We plan and deliver services as per your specific requirements.",
    color: "#00b4d8",
  },
  {
    icon: Heart,
    title: "Client Satisfaction",
    text: "We are able to attain complete satisfaction of our clients through close interaction, understanding their specific requirements, and delivering services accordingly.",
    color: "#023e8a",
  },
];

const values = [
  "Ethical business policies and transparent dealings",
  "Client-centric approach with personalized solutions",
  "Easy payment modes and flexible packages",
  "Timely execution and on-time delivery",
  "Dedicated relationship manager for every client",
  "Post-registration compliance support included",
  "Secure digital document handling",
];

function OfficeDetail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e0f2fe]">
        <Icon size={18} className="text-blue" aria-hidden />
      </span>
      <div className="min-w-0 text-sm leading-relaxed text-gray-600">
        <p className="mb-1 font-bold text-navy">{label}</p>
        {children}
      </div>
    </li>
  );
}

const officeLink = "block w-fit transition-colors hover:text-blue-600";

export default async function AboutPage() {
  const services = await getServices();

  return (
    <>
      <JsonLd data={[businessData(), breadcrumbData({ name: "About Us", path: "/about-us" })]} />
      <PageHero
        title={
          <>
            About
            <br />
            <span className="text-white/90">Tatva Consultancy Services</span>
          </>
        }
        intro={`Simplifying business registrations and certifications across India since ${site.foundedYear}.`}
        crumb="About Us"
      />

      <section className="bg-white py-16 lg:py-24">
        <div className="shell grid items-center gap-14 lg:grid-cols-2">
          <div>
            <NavyCard
              label="ABOUT THE FIRM"
              statement={site.legalName}
              figures={[
                { value: String(site.foundedYear), label: "Established" },
                { value: `${site.google.rating}/5`, label: "Google Rating" },
                { value: String(services.length), label: "Services" },
              ]}
            />
            <ul className="mt-6 flex flex-wrap gap-4">
              <InfoBadge
                icon={ShieldCheck}
                title="MCA Authorized"
                text="Registered with Ministry of Corporate Affairs"
              />
              <InfoBadge icon={Award} title="ISO 9001 Certified" text="Quality management" />
            </ul>
          </div>

          <div>
            <h2 className="mb-5 text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.2] font-extrabold tracking-[-0.3px] text-navy">
              Your Trusted Partner for Business Compliance
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-gray-600 text-justify">
              <p>
                Established in <strong className="text-navy">{site.foundedYear} in Ahmedabad</strong>,{" "}
                <strong className="text-navy">{site.legalName}</strong> is a leading{" "}
                <strong className="text-navy">business compliance consultancy</strong> delivering end-to-end regulatory
                solutions across India.
              </p>
              <p>
                We exclusively provide{" "}
                <strong className="text-blue">
                  Company Registration, Startup India, MSME (Udyam), Trademark &amp; Logo, GeM, ISO/CE/GMP, NSIC-CSPO,
                  IEM, R&amp;B Approvals, Project Loans, Factory Act Licence, and GPCB/BIS/IBR Certification
                </strong>
                . We navigate complex frameworks so you stay 100% compliant.
              </p>
              <p>
                Beyond compliance, we conduct <strong className="text-navy">industrial seminars</strong> to educate SMEs
                on corporate governance, intellectual property, and government subsidies.
              </p>
              <p>
                Led by <strong className="text-navy">Founder {site.founder}</strong>, our expert team ensures reliable,
                affordable support for startups and established enterprises alike.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 lg:py-24">
        <div className="shell">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <h2 className="mb-6 text-3xl font-bold text-navy lg:text-4xl">Why Choose Tatva Consultancy?</h2>
            <p className="text-lg text-gray-600">
              Our ethical business policies, client-centric approach, and transparent dealings have helped us achieve a
              reputed name in the industry.
            </p>
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {strengths.map(({ icon: Icon, title, text, color }) => (
              <li
                key={title}
                style={{ borderTopColor: color }}
                className="rounded-2xl border border-t-4 border-gray-100 bg-white p-8 text-center shadow-sm transition-shadow duration-300 hover:shadow-xl"
              >
                <span
                  style={{ backgroundColor: `${color}15`, color }}
                  className="mx-auto mb-6 flex size-16 items-center justify-center rounded-xl"
                >
                  <Icon size={32} aria-hidden />
                </span>
                <h3 className="mb-4 text-xl font-bold text-navy">{title}</h3>
                <p className="text-sm leading-relaxed text-gray-600 text-justify">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="mb-6 text-3xl font-bold text-navy lg:text-4xl">What Sets Us Apart</h2>
            <ul className="space-y-4">
              {values.map((value) => (
                <li key={value} className="flex items-start gap-3 text-base font-medium text-gray-700">
                  <CircleCheck size={18} className="mt-0.5 shrink-0 text-orange" aria-hidden />
                  {value}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative rounded-2xl border border-blue-100 bg-blue-50 p-8 shadow-lg lg:p-10">
            <span className="absolute -top-4 -left-4 size-20 rounded-full bg-aqua opacity-30 blur-[20px]" aria-hidden />
            <span
              className="absolute -right-4 -bottom-4 size-24 rounded-full bg-[#caf0f8] opacity-30 blur-[20px]"
              aria-hidden
            />
            <h2 className="relative mb-8 text-2xl font-bold text-navy lg:text-3xl">Our Office</h2>
            <ul className="relative space-y-5">
              <OfficeDetail icon={MapPin} label="Address">
                <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className={officeLink}>
                  {site.address}
                </a>
              </OfficeDetail>
              <OfficeDetail icon={Phone} label="Phone">
                <a href={site.phone.href} className={officeLink}>
                  {site.phone.display}
                </a>
              </OfficeDetail>
              <OfficeDetail icon={Mail} label="Email">
                {[site.email, site.supportEmail].map((email) => (
                  <a key={email} href={`mailto:${email}`} className={`${officeLink} mb-1`}>
                    {email}
                  </a>
                ))}
              </OfficeDetail>
              <OfficeDetail icon={Clock} label="Working Hours">
                <p>{site.hours}</p>
              </OfficeDetail>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-linear-135 from-navy to-blue-deep py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-bold text-white lg:text-4xl">Ready to Get Started?</h2>
          <p className="mb-8 text-lg text-white/80">
            Let our experienced team help you with business registration, certification, and compliance services. Contact
            us today for a free consultation.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/#contact" className={bannerButton.primary}>
              Get Free Consultation
            </Link>
            <a href={site.phone.href} className={bannerButton.secondary}>
              <Phone size={18} aria-hidden />
              Call: {site.phone.display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
