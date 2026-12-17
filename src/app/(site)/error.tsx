"use client";

import { bannerButton } from "@/components/site/button-classes";
import { PageHero } from "@/components/site/PageHero";
import { site } from "@/lib/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageHero
      title="This Page Could Not Load"
      intro={`Try again in a moment. If you need help now, call us on ${site.phone.display}.`}
      crumb="Error"
    >
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={reset} className={bannerButton.primary}>
          Try Again
        </button>
        <a href={site.phone.href} className={bannerButton.secondary}>
          Call Us
        </a>
      </div>
    </PageHero>
  );
}
