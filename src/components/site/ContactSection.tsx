import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

const details = [
  { icon: Phone, label: "Call / WhatsApp", value: site.phone.display, href: site.phone.href },
  { icon: Mail, label: "Email Us", value: site.email, href: `mailto:${site.email}` },
  { icon: Mail, label: "Support Email", value: site.supportEmail, href: `mailto:${site.supportEmail}` },
  { icon: MapPin, label: "Office", value: site.address, href: site.mapUrl },
  { icon: Clock, label: "Working Hours", value: site.hours },
];

const nextSteps = [
  "An expert reviews your requirements",
  "We call you within 2 business hours",
  "Receive a custom quote instantly",
  "Begin registration the same day",
];

export function ContactSection({ services }: { services: Service[] }) {
  return (
    <section id="contact" className="bg-white py-20">
      <div className="shell">
        <SectionHeading
          title="Start Your Free Consultation"
          intro="Fill out the form and our expert will reach you within 2 hours during business hours."
          width={520}
        />
        <div className="grid items-start gap-10 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl bg-linear-135 from-navy to-blue-deep p-7">
              <h3 className="mb-2 text-[18px] font-bold text-white">Contact Information</h3>
              <p className="mb-6 text-[13.5px] text-white/60">Reach out via call, email, or fill the form.</p>
              <ul className="space-y-5">
                {details.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-aqua/20">
                      <Icon size={16} className="text-aqua" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-[0.3px] text-white/60">{label}</p>
                      <p className="mt-0.5 text-[14px] font-semibold break-words text-white">
                        {href ? (
                          <a
                            href={href}
                            {...(href === site.mapUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="hover:underline"
                          >
                            {value}
                          </a>
                        ) : (
                          value
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border-[1.5px] border-[#e0f2fe] bg-ice p-6">
              <h3 className="mb-3.5 text-[14px] font-bold text-navy">What Happens After You Submit?</h3>
              <ol className="space-y-3">
                {nextSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-[13px] font-medium text-gray-700">
                    <span
                      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-blue text-[10px] font-extrabold text-white"
                      aria-hidden
                    >
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)] lg:col-span-3 lg:p-9">
            <ContactForm services={services.map(({ slug, name }) => ({ slug, name }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
