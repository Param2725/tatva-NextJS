import type { Metadata } from "next";
import { AboutSection } from "@/components/site/AboutSection";
import { ClientTicker } from "@/components/site/ClientTicker";
import { ContactSection } from "@/components/site/ContactSection";
import { Hero } from "@/components/site/Hero";
import { PremiumCarousel } from "@/components/site/PremiumCarousel";
import { Process } from "@/components/site/Process";
import { ServicesSection } from "@/components/site/ServicesSection";
import { Testimonials } from "@/components/site/Testimonials";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { getServices } from "@/lib/services";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const services = await getServices();

  return (
    <>
      <Hero serviceCount={services.length} />
      <PremiumCarousel />
      <ClientTicker />
      <ServicesSection services={services} />
      <AboutSection serviceCount={services.length} />
      <WhyChooseUs />
      <Process />
      <Testimonials />
      <ContactSection services={services} />
    </>
  );
}
