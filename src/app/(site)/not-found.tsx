import type { Metadata } from "next";
import Link from "next/link";
import { bannerButton } from "@/components/site/button-classes";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHero
      title="This Page Does Not Exist"
      intro="The address may be mistyped, or the page may have moved. You can find every service on the services page."
      crumb="Page not found"
    >
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/services" className={bannerButton.primary}>
          See All Services
        </Link>
        <Link href="/contact" className={bannerButton.secondary}>
          Contact Us
        </Link>
      </div>
    </PageHero>
  );
}
