import type { Metadata } from "next";
import Link from "next/link";
import { bannerButton } from "@/components/site/button-classes";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Enquiry received", robots: { index: false } };

/** Shown only when a form is sent before the page's JavaScript has loaded. */
export default function EnquirySentPage() {
  return (
    <PageHero title="Thank You!" intro="Your enquiry has been received. Our expert will contact you within 2 business hours." crumb="Contact Us">
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/services" className={bannerButton.primary}>
          See All Services
        </Link>
        <Link href="/" className={bannerButton.secondary}>
          Go to Homepage
        </Link>
      </div>
    </PageHero>
  );
}
