import type { Metadata } from "next";
import { ButtonLink } from "@/components/site/Button";
import { PageHero } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageHero
      title="This page does not exist"
      intro="The address may be mistyped, or the page may have moved. You can find every service on the services page."
      crumbs={[{ label: "Page not found" }]}
    >
      <div className="mt-8 flex flex-wrap gap-4">
        <ButtonLink href="/services">See all services</ButtonLink>
        <ButtonLink href="/contact" variant="onDark">
          Contact us
        </ButtonLink>
      </div>
    </PageHero>
  );
}
