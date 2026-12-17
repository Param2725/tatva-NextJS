import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

/*
 * Descriptions of the business and its pages that search engines read
 * (schema.org). The Google rating is left out on purpose: Google ignores
 * ratings that a business publishes about itself.
 */

const context = "https://schema.org";
const businessId = `${site.url}/#business`;

export function businessData() {
  return {
    "@context": context,
    "@type": "ProfessionalService",
    "@id": businessId,
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    logo: `${site.url}/icon.png`,
    image: `${site.url}/social/home`,
    telephone: site.phone.href.replace("tel:", ""),
    email: site.email,
    foundingDate: String(site.foundedYear),
    founder: { "@type": "Person", name: site.founder },
    address: {
      "@type": "PostalAddress",
      streetAddress: site.addressParts.street,
      addressLocality: site.addressParts.city,
      addressRegion: site.addressParts.state,
      postalCode: site.addressParts.postalCode,
      addressCountry: "IN",
    },
    hasMap: site.mapUrl,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: site.openingTimes.days,
      opens: site.openingTimes.opens,
      closes: site.openingTimes.closes,
    },
    areaServed: { "@type": "Country", name: "India" },
    sameAs: Object.values(site.social),
  };
}

export function websiteData() {
  return {
    "@context": context,
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    inLanguage: "en-IN",
    publisher: { "@id": businessId },
  };
}

export function serviceData(service: Service) {
  return {
    "@context": context,
    "@type": "Service",
    name: service.title,
    serviceType: service.name,
    description: service.seoDescription || service.summary,
    url: `${site.url}/services/${service.slug}`,
    areaServed: { "@type": "Country", name: "India" },
    provider: { "@type": "ProfessionalService", "@id": businessId, name: site.name, url: site.url },
  };
}

/** Matches the "Home > Page" links shown in the page banner. */
export function breadcrumbData(name: string, path: string) {
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name, item: `${site.url}${path}` },
    ],
  };
}
