import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { ServiceEnquiry } from "@/components/site/ServiceEnquiry";
import { IntroText, ServiceSections } from "@/components/site/ServiceSections";
import { redirectOrNotFound } from "@/lib/redirects";
import { serviceMetadata } from "@/lib/seo";
import { getService, getServices } from "@/lib/services";
import { breadcrumbData, serviceData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).slug);
  return service ? serviceMetadata(service) : {};
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return redirectOrNotFound(`/services/${slug}`);

  // Text at the start of the page sits beside the enquiry form.
  const firstBand = service.sections.findIndex((section) => section.type !== "text");
  const introEnd = firstBand === -1 ? service.sections.length : firstBand;
  const intro = service.sections.slice(0, introEnd).filter((section) => section.type === "text");

  return (
    <>
      <JsonLd data={[serviceData(service), breadcrumbData(service.name, `/services/${service.slug}`)]} />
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
      <ServiceSections sections={service.sections.slice(introEnd)} />
    </>
  );
}
