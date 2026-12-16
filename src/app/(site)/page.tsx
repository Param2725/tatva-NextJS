import type { Metadata } from "next";
import Image from "next/image";
import { BulletList } from "@/components/site/RichText";
import { ButtonLink } from "@/components/site/Button";
import { ContactSection } from "@/components/site/ContactSection";
import { GoogleRating } from "@/components/site/GoogleRating";
import { Rosette } from "@/components/site/Rosette";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ServiceRegister } from "@/components/site/ServiceRegister";
import { Testimonials } from "@/components/site/Testimonials";
import clients from "@/content/clients.json";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const credentials = [
  { title: "ISO 9001 certified", text: "Quality management" },
  { title: "Same-day response", text: "On all enquiries" },
  { title: "Zero rejection rate", text: "On all filings" },
];

const aboutPoints = [
  "Dedicated relationship manager for every client",
  "Transparent pricing with no hidden charges",
  "Regular updates at every step of the process",
  "Post-registration compliance support included",
  "Secure digital document handling",
];

const reasons = [
  {
    title: "Expert consultants",
    text: "Our team includes Chartered Accountants, Company Secretaries, and trademark attorneys experienced in Indian compliance law.",
  },
  {
    title: "Fast processing",
    text: "We work with urgency. Most registrations are initiated within 24 hours of document receipt.",
  },
  {
    title: "Affordable pricing",
    text: "Transparent, all-inclusive pricing with zero hidden costs. Our packages are designed for startup budgets without compromising quality or compliance.",
  },
  {
    title: "End-to-end support",
    text: "From initial consultation to final certificate, we handle everything. Your dedicated manager keeps you informed at every milestone.",
  },
  {
    title: "100% legal compliance",
    text: "Every filing is reviewed by a qualified professional before submission. We guarantee government-compliant documentation with zero rejection risk.",
  },
  {
    title: "Digital-first process",
    text: "Completely paperless. Upload documents online, sign digitally, and receive your certificates via secure email. No office visits required.",
  },
];

const steps = [
  {
    title: "Free consultation",
    text: "Share your business idea and requirements with our expert. We'll suggest the ideal structure, registration type, and pricing plan.",
    details: ["Business type advisory", "Structure recommendation", "Cost estimate", "Timeline planning"],
  },
  {
    title: "Documentation",
    text: "We provide a simple checklist. You upload documents securely online, with no physical paperwork needed. Our team verifies everything.",
    details: ["Simple document checklist", "Secure online upload", "Expert verification", "Digital signature support"],
  },
  {
    title: "Filing & submission",
    text: "Our professionals prepare and file all applications with the relevant authorities: MCA, Trade Marks Registry, and more.",
    details: ["Government portal filing", "Application tracking", "Query resolution", "Regular status updates"],
  },
  {
    title: "Approval & delivery",
    text: "Once approved, we deliver your certificates, registration numbers, and all documents digitally. Post-registration support included.",
    details: ["Digital certificate delivery", "Physical copy dispatch", "Compliance calendar", "Ongoing support"],
  },
];

export default async function HomePage() {
  const services = await getServices();

  return (
    <>
      <section id="home" className="relative overflow-hidden bg-navy text-white">
        <div className="shell grid items-center gap-12 pt-14 pb-16 lg:grid-cols-[1.35fr_1fr] lg:pt-20 lg:pb-24">
          <div className="relative z-10">
            <h1 className="text-title">Simplifying business registration for startups &amp; industries</h1>
            <p className="mt-6 max-w-[56ch] text-lg text-white/80 lg:text-xl lg:leading-relaxed">
              Fast, compliant, and affordable registration, certification and government approvals for Indian startups
              and small businesses, with complete end-to-end support.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <ButtonLink href="#contact">Get free consultation</ButtonLink>
              <ButtonLink href="#services" variant="onDark">
                View services
              </ButtonLink>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-36 -bottom-36 size-[26rem] text-sky/20 lg:pointer-events-auto lg:relative lg:right-auto lg:bottom-auto lg:mx-auto lg:size-[25rem] lg:text-sky/65">
            <Rosette className="size-full" />
            <p className="absolute inset-0 hidden flex-col items-center justify-center text-center text-white lg:flex">
              <span className="text-lg leading-tight">Since</span>
              <span className="text-5xl leading-none font-bold">{site.foundedYear}</span>
              <span className="mt-1 text-lg leading-tight">Ahmedabad</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 border-t border-white/15 bg-navy-deep/60">
          <div className="shell grid gap-x-8 gap-y-6 py-7 sm:grid-cols-2 lg:grid-cols-4">
            <GoogleRating />
            {credentials.map((item) => (
              <p key={item.title}>
                <span className="block text-lg font-semibold">{item.title}</span>
                <span className="block text-base text-white/75">{item.text}</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="shell band">
        <SectionHeading
          title="Complete business registration services"
          intro="From company incorporation to compliance, we handle all legal formalities so you can focus on building your business."
        />
        <div className="mt-10">
          <ServiceRegister services={services} />
        </div>
      </section>

      <section aria-labelledby="clients-heading" className="bg-mist py-14">
        <div className="shell">
          <h2 id="clients-heading" className="text-2xl text-navy">
            Trusted by startups &amp; businesses
          </h2>
          <ul className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-4 lg:grid-cols-6">
            {clients.map((client) => (
              <li key={client.name} className="flex items-center justify-center bg-white p-4 sm:p-5">
                <Image
                  src={client.logo}
                  alt={client.name}
                  width={160}
                  height={80}
                  className="h-12 w-full object-contain sm:h-16"
                />
              </li>
            ))}
            <li className="flex items-center justify-center bg-white p-4 text-center text-base leading-snug text-slate">
              and many more
            </li>
          </ul>
        </div>
      </section>

      <section id="about" className="shell band grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <SectionHeading title="Your trusted legal partner for business growth" />
          <div className="mt-6 grid max-w-[65ch] gap-4 text-slate">
            <p>
              Tatva Consultancy is a leading business registration and compliance firm based in India, serving startup
              founders and SMEs since {site.foundedYear}. Our team of Chartered Accountants, Company Secretaries, and
              legal professionals brings combined expertise to every engagement.
            </p>
            <p>
              We believe that every entrepreneur deserves access to professional legal support without paying
              enterprise prices. That&rsquo;s why we&rsquo;ve built transparent, affordable packages that cover
              everything from registration to ongoing compliance.
            </p>
          </div>
          <BulletList items={aboutPoints} className="mt-6" />
          <ButtonLink href="#contact" variant="onLight" className="mt-8">
            Talk to an expert
          </ButtonLink>
        </div>
        <div className="self-start rounded-lg bg-navy p-8 text-white lg:p-10">
          <h3 className="text-lg font-medium text-sky">Our mission</h3>
          <p className="mt-2 text-2xl leading-snug font-semibold lg:text-3xl lg:leading-snug">
            Making legal compliance accessible and affordable for every Indian entrepreneur.
          </p>
          <dl className="mt-8 grid gap-4 border-t border-white/20 pt-6">
            <div>
              <dt className="font-semibold">MCA authorized</dt>
              <dd className="text-white/75">Registered with Ministry of Corporate Affairs</dd>
            </div>
            <div>
              <dt className="font-semibold">Legal experts</dt>
              <dd className="text-white/75">CA, CS &amp; legal professionals on team</dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="why-us" className="border-t border-line">
        <div className="shell band">
          <SectionHeading
            title="Why founders trust us"
            intro="We combine legal expertise with startup-friendly service to deliver results that matter."
          />
          <dl className="mt-12 grid gap-x-14 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason) => (
              <div key={reason.title}>
                <dt className="text-xl font-semibold text-navy">{reason.title}</dt>
                <dd className="mt-2 text-slate">{reason.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="process" className="bg-navy text-white">
        <div className="shell band">
          <div className="max-w-[44rem]">
            <h2 className="text-section">Simple 4-step registration process</h2>
            <p className="mt-4 text-lg text-white/80">
              We&rsquo;ve designed our process to be fast, simple, and completely online. No office visits, no
              confusing paperwork.
            </p>
          </div>
          <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t-2 border-orange pt-5">
                <h3 className="text-xl">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-2 text-white/80">{step.text}</p>
                <ul className="mt-4 grid gap-1.5 text-white/80">
                  {step.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-white/20 pt-8">
            <p className="text-xl font-semibold">Ready to register your business?</p>
            <div className="flex flex-wrap gap-4">
              <ButtonLink href="#contact">Start free consultation</ButtonLink>
              <ButtonLink href={site.phone.href} variant="onDark">
                Call {site.phone.display}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />
      <ContactSection services={services} />
    </>
  );
}
