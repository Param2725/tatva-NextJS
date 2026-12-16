import type { Metadata } from "next";
import { BulletList } from "@/components/site/RichText";
import { ButtonLink } from "@/components/site/Button";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us: Business Registration & Certification",
  description: `${site.legalName}, founded in Ahmedabad in ${site.foundedYear} by ${site.founder}. Registration, certification and compliance support across India.`,
  alternates: { canonical: "/about-us" },
};

const strengths = [
  {
    title: "Committed to quality",
    text: "We have established ourselves as leading enterprises actively committed towards offering best quality services. Our team is hired based on experience, qualification, and domain knowledge.",
  },
  {
    title: "Best-in-class service",
    text: "Our services are highly demanded in the market for their timely execution, reliability, and cost-effectiveness. We plan and deliver services as per your specific requirements.",
  },
  {
    title: "Client satisfaction",
    text: "We are able to attain complete satisfaction of our clients through close interaction, understanding their specific requirements, and delivering services accordingly.",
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

const linkClass = "text-blue underline underline-offset-4 hover:text-navy";

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Tatva Consultancy Services"
        intro={`Simplifying business registrations and certifications across India since ${site.foundedYear}.`}
        crumbs={[{ label: "About us" }]}
      />

      <section className="shell band grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div>
          <SectionHeading title="Your trusted partner for business compliance" />
          <div className="mt-6 grid max-w-[65ch] gap-4 text-slate">
            <p>
              Established in {site.foundedYear} in Ahmedabad, <strong className="text-navy">{site.legalName}</strong>{" "}
              is a leading business compliance consultancy delivering end-to-end regulatory solutions across India.
            </p>
            <p>
              We exclusively provide Company Registration, Startup India, MSME (Udyam), Trademark &amp; Logo, GeM,
              ISO/CE/GMP, NSIC-CSPO, IEM, R&amp;B Approvals, Project Loans, Factory Act Licence, and GPCB/BIS/IBR
              Certification. We navigate complex frameworks so you stay 100% compliant.
            </p>
            <p>
              Beyond compliance, we conduct industrial seminars to educate SMEs on corporate governance, intellectual
              property, and government subsidies.
            </p>
            <p>
              Led by <strong className="text-navy">Founder {site.founder}</strong>, our expert team ensures reliable,
              affordable support for startups and established enterprises alike.
            </p>
          </div>
        </div>
        <dl className="grid content-start gap-5 self-start rounded-lg bg-navy p-8 text-white lg:p-10">
          {[
            ["Founded", `${site.foundedYear}, Ahmedabad`],
            ["Founder", site.founder],
            ["MCA authorized", "Registered with Ministry of Corporate Affairs"],
            ["ISO 9001 certified", "Quality management"],
          ].map(([term, detail]) => (
            <div key={term} className="border-b border-white/20 pb-5 last:border-0 last:pb-0">
              <dt className="text-white/75">{term}</dt>
              <dd className="mt-0.5 text-xl leading-snug font-semibold">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-line">
        <div className="shell band">
          <SectionHeading
            title="Why choose Tatva Consultancy?"
            intro="Our ethical business policies, client-centric approach, and transparent dealings have helped us achieve a reputed name in the industry."
          />
          <dl className="mt-12 grid gap-x-14 gap-y-9 md:grid-cols-3">
            {strengths.map((item) => (
              <div key={item.title}>
                <dt className="text-xl font-semibold text-navy">{item.title}</dt>
                <dd className="mt-2 text-slate">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-mist">
        <div className="shell band grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading title="What sets us apart" />
            <BulletList items={values} className="mt-6 text-lg" />
          </div>
          <div>
            <SectionHeading title="Our office" />
            <dl className="mt-6 grid gap-5">
              <div>
                <dt className="font-semibold text-navy">Address</dt>
                <dd>
                  <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {site.address}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-navy">Phone</dt>
                <dd>
                  <a href={site.phone.href} className={linkClass}>
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-navy">Email</dt>
                {[site.email, site.supportEmail].map((email) => (
                  <dd key={email}>
                    <a href={`mailto:${email}`} className={linkClass}>
                      {email}
                    </a>
                  </dd>
                ))}
              </div>
              <div>
                <dt className="font-semibold text-navy">Working hours</dt>
                <dd>{site.hours}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="shell band flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-[40rem]">
            <h2 className="text-section">Ready to get started?</h2>
            <p className="mt-3 text-lg text-white/80">
              Let our experienced team help you with business registration, certification, and compliance services.
              Contact us today for a free consultation.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/contact">Get free consultation</ButtonLink>
            <ButtonLink href={site.phone.href} variant="onDark">
              Call {site.phone.display}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
