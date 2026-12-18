import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutSection } from "@/components/site/AboutSection";
import { ClientTicker } from "@/components/site/ClientTicker";
import { ContactSection } from "@/components/site/ContactSection";
import { Hero } from "@/components/site/Hero";
import { PremiumCarousel } from "@/components/site/PremiumCarousel";
import { Process } from "@/components/site/Process";
import { ServicesSection } from "@/components/site/ServicesSection";
import { Testimonials } from "@/components/site/Testimonials";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { getReviews } from "@/lib/reviews";
import { pageMetadata } from "@/lib/seo";
import { getServices } from "@/lib/services";
import { businessData, websiteData } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  description:
    "Company registration, MSME, trademark, GeM, ISO and industrial approvals handled by Tatva Consultancy, Ahmedabad. Helping Indian businesses since 2016.",
  path: "/",
  image: "home",
});

export default async function HomePage() {
  const [services, reviews] = await Promise.all([getServices(), getReviews()]);

  return (
    <>
      <JsonLd data={[businessData(), websiteData()]} />
      <Hero serviceCount={services.length} />
      <PremiumCarousel />
      <ClientTicker />
      <ServicesSection services={services} />
      <AboutSection serviceCount={services.length} />
      <WhyChooseUs />
      <Process />
      {reviews.length ? <Testimonials reviews={reviews} /> : null}
      <ContactSection services={services} />
    </>
  );
}
