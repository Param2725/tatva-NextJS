import type { Metadata } from "next";
import { bannerButton } from "@/components/site/button-classes";
import { PageHero } from "@/components/site/PageHero";
import { site, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Enquiry not sent", robots: { index: false } };

/** Shown only when a form is sent before the page's JavaScript has loaded. */
export default function EnquiryNotSentPage() {
  return (
    <PageHero title="Your Enquiry Was Not Sent" intro="Please go back and try again. You can also call us or write to us on WhatsApp." crumb="Contact Us">
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a href={site.phone.href} className={bannerButton.primary}>
          Call {site.phone.display}
        </a>
        <a href={whatsappUrl()} className={bannerButton.secondary}>
          Open WhatsApp
        </a>
      </div>
    </PageHero>
  );
}
