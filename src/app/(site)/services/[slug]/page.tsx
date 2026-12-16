import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/site/Button";
import { PageHero } from "@/components/site/PageHero";
import { ServiceEnquiry } from "@/components/site/ServiceEnquiry";
import { ServiceSections } from "@/components/site/ServiceSections";
import { getService, getServices } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};

  const title = service.seoTitle || service.title;
  return {
    // Some saved titles already end with the company name.
    title: title.includes("Tatva") ? { absolute: title } : title,
    description: service.seoDescription || service.summary,
    alternates: { canonical: `/services/${slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();

  const related = services.filter((item) => item.group === service.group && item.slug !== slug);

  return (
    <>
      <PageHero
        title={service.title}
        intro={service.tagline}
        crumbs={[{ label: "Services", href: "/services" }, { label: service.name }]}
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5">
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            {service.timeline ? (
              <div>
                <dt className="text-white/75">Usual time</dt>
                <dd className="text-lg font-semibold">{service.timeline}</dd>
              </div>
            ) : null}
            {service.priceLabel ? (
              <div>
                <dt className="text-white/75">Price</dt>
                <dd className="text-lg font-semibold">{service.priceLabel}</dd>
              </div>
            ) : null}
          </dl>
          <ButtonLink href="#enquiry" className="lg:hidden">
            Enquire now
          </ButtonLink>
        </div>
      </PageHero>

      <div className="shell band grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="min-w-0">
          <ServiceSections sections={service.sections} />
          {service.features.length ? (
            <section className="mt-14">
              <h2 className="text-section text-navy">What we help with</h2>
              <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="border-b border-line py-2.5 font-medium">
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside id="enquiry" aria-label="Enquiry" className="lg:sticky lg:top-28 lg:self-start">
          <ServiceEnquiry slug={service.slug} serviceName={service.name} />
        </aside>
      </div>

      {related.length ? (
        <nav aria-labelledby="related-heading" className="border-t border-line bg-mist">
          <div className="shell py-12">
            <h2 id="related-heading" className="text-2xl text-navy">
              Related services
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-1">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}`}
                    className="inline-block py-2 text-lg font-medium text-blue underline underline-offset-4 hover:text-navy"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </>
  );
}
