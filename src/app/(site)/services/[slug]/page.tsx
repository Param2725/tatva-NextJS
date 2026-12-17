import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServiceBody, ServiceTop } from "@/components/site/ServiceView";
import { redirectOrNotFound } from "@/lib/redirects";
import { missingPage, serviceMetadata } from "@/lib/seo";
import { getService, getServices } from "@/lib/services";
import { breadcrumbData, serviceData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).slug);
  return service ? serviceMetadata(service) : missingPage;
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return redirectOrNotFound(`/services/${slug}`);

  return (
    <>
      <JsonLd data={[serviceData(service), breadcrumbData({ name: service.name, path: `/services/${service.slug}` })]} />
      <ServiceTop service={service} />
      <ServiceBody service={service} />
    </>
  );
}
