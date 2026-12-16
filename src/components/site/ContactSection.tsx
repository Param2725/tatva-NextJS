import { ContactForm } from "@/components/site/ContactForm";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

const nextSteps = [
  "An expert reviews your requirements",
  "We call you within 2 business hours",
  "Receive a custom quote instantly",
  "Begin registration the same day",
];

const linkClass = "text-blue underline underline-offset-4 hover:text-navy";

/** Used at the foot of the homepage, and as the body of /contact without its heading. */
export function ContactSection({ services, showHeading = true }: { services: Service[]; showHeading?: boolean }) {
  return (
    <section id="contact" className="shell band">
      {showHeading ? (
        <SectionHeading
          title="Start your free consultation"
          intro="Fill out the form and our expert will reach you within 2 hours during business hours."
        />
      ) : null}
      <div className={`grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20 ${showHeading ? "mt-10" : ""}`}>
        <ContactForm services={services.map(({ slug, name }) => ({ slug, name }))} />

        <div className="grid content-start gap-10">
          <div>
            <h3 className="text-xl text-navy">Contact information</h3>
            <dl className="mt-4 grid gap-4">
              <div>
                <dt className="text-slate">Call or WhatsApp</dt>
                <dd>
                  <a href={site.phone.href} className={linkClass}>
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-slate">Email</dt>
                {[site.email, site.supportEmail].map((email) => (
                  <dd key={email}>
                    <a href={`mailto:${email}`} className={linkClass}>
                      {email}
                    </a>
                  </dd>
                ))}
              </div>
              <div>
                <dt className="text-slate">Office</dt>
                <dd>
                  <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {site.address}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-slate">Working hours</dt>
                <dd>{site.hours}</dd>
              </div>
            </dl>
          </div>
          <div>
            <h3 className="text-xl text-navy">What happens after you submit?</h3>
            <ol className="mt-4 grid list-decimal gap-2 pl-5 marker:font-semibold marker:text-blue">
              {nextSteps.map((step) => (
                <li key={step} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
