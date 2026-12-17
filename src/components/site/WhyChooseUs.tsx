import { Clock, FileCheck, Headphones, IndianRupee, ShieldCheck, Star, Users, Zap } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { site } from "@/lib/site";

const reasons = [
  {
    icon: Users,
    title: "Expert Consultants",
    text: "Our team includes Chartered Accountants, Company Secretaries, and trademark attorneys experienced in Indian compliance law.",
  },
  {
    icon: Zap,
    title: "Fast Processing",
    text: "We work with urgency. Most registrations are initiated within 24 hours of document receipt.",
  },
  {
    icon: IndianRupee,
    title: "Affordable Pricing",
    text: "Transparent, all-inclusive pricing with zero hidden costs. Our packages are designed for startup budgets without compromising quality or compliance.",
  },
  {
    icon: Headphones,
    title: "End-to-End Support",
    text: "From initial consultation to final certificate, we handle everything. Your dedicated manager keeps you informed at every milestone.",
  },
  {
    icon: ShieldCheck,
    title: "100% Legal Compliance",
    text: "Every filing is reviewed by a qualified professional before submission. We guarantee government-compliant documentation with zero rejection risk.",
  },
  {
    icon: FileCheck,
    title: "Digital-First Process",
    text: "Completely paperless. Upload documents online, sign digitally, and receive your certificates via secure email. No office visits required.",
  },
];

const badges = [
  {
    icon: Star,
    title: `${site.google.rating}/5 Google Rating`,
    text: `Based on ${site.google.reviewCount} reviews`,
    href: site.mapUrl,
  },
  { icon: ShieldCheck, title: "ISO 9001 Certified", text: "Quality management" },
  { icon: Clock, title: "Same-Day Response", text: "On all enquiries" },
  { icon: FileCheck, title: "Zero Rejection Rate", text: "On all filings" },
];

export function WhyChooseUs() {
  return (
    <section id="why-us" className="bg-linear-to-b from-white to-ice py-20">
      <div className="shell">
        <SectionHeading
          title={
            <>
              Why <span className="text-orange">Founders</span> Trust Us
            </>
          }
          intro="We combine legal expertise with startup-friendly service to deliver results that matter."
        />
        <ul className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-[3px] hover:border-orange hover:shadow-[0_12px_40px_rgba(0,119,182,0.12)]"
            >
              <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#fff3e0]">
                <Icon size={22} className="text-orange" aria-hidden />
              </span>
              <h3 className="mb-2 text-[16px] font-bold text-navy">{title}</h3>
              <p className="text-[13.5px] leading-[1.65] text-gray-600">{text}</p>
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {badges.map(({ icon: Icon, title, text, href }) => (
            <li
              key={title}
              className="relative flex flex-col items-center rounded-2xl border border-white/10 bg-linear-135 from-navy to-blue-deep p-5 text-center"
            >
              <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-aqua/20">
                <Icon size={20} className="text-aqua" aria-hidden />
              </span>
              <p className="mb-0.5 text-[14px] font-bold text-white">
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="after:absolute after:inset-0 after:rounded-2xl hover:underline"
                  >
                    {title}
                  </a>
                ) : (
                  title
                )}
              </p>
              <p className="text-[11.5px] text-white/60">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
