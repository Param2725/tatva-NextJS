import { FloatingCta } from "@/components/site/FloatingCta";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { VisitCounter } from "@/components/site/VisitCounter";
import { getServices } from "@/lib/services";

// Pages are pre-rendered and refreshed at most once an hour.
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const services = await getServices();

  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 bg-orange px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer services={services} />
      <FloatingCta />
      <VisitCounter />
    </>
  );
}
