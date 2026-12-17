import { ArrowRight, CircleCheck, FileStack, MessageSquare, Phone, Send } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { site } from "@/lib/site";

const steps = [
  {
    icon: MessageSquare,
    title: "Free Consultation",
    text: "Share your business idea and requirements with our expert. We'll suggest the ideal structure, registration type, and pricing plan.",
    details: ["Business type advisory", "Structure recommendation", "Cost estimate", "Timeline planning"],
    color: "#0077b6",
    border: "#e0f2fe",
  },
  {
    icon: FileStack,
    title: "Documentation",
    text: "We provide a simple checklist. You upload documents securely online, with no physical paperwork needed. Our team verifies everything.",
    details: ["Simple document checklist", "Secure online upload", "Expert verification", "Digital signature support"],
    color: "#0096c7",
    border: "#e0f9ff",
  },
  {
    icon: Send,
    title: "Filing & Submission",
    text: "Our professionals prepare and file all applications with the relevant authorities: MCA, Trade Marks Registry, and more.",
    details: ["Government portal filing", "Application tracking", "Query resolution", "Regular status updates"],
    color: "#00b4d8",
    border: "#e0faf9",
  },
  {
    icon: CircleCheck,
    title: "Approval & Delivery",
    text: "Once approved, we deliver your certificates, registration numbers, and all documents digitally. Post-registration support included.",
    details: ["Digital certificate delivery", "Physical copy dispatch", "Compliance calendar", "Ongoing support"],
    color: "#023e8a",
    border: "#eff6ff",
  },
];

export function Process() {
  return (
    <section id="process" className="bg-white py-20">
      <div className="shell">
        <SectionHeading
          title="Simple 4-Step Registration Process"
          intro="We've designed our process to be fast, simple, and completely online. No office visits, no confusing paperwork."
        />

        {/* One list: stacked cards on small screens, a connected row on large ones. */}
        <ol className="relative mb-12 grid gap-4 before:absolute before:inset-x-[15%] before:top-10 before:hidden before:h-0.5 before:bg-linear-to-r before:from-orange before:to-orange-deep lg:grid-cols-4 lg:gap-0 lg:before:block">
          {steps.map(({ icon: Icon, ...step }, index) => (
            <li
              key={step.title}
              style={{ borderColor: step.border }}
              className="relative flex gap-4 rounded-2xl border-[1.5px] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.05)] lg:flex-col lg:items-center lg:gap-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-4 lg:py-0 lg:text-center lg:shadow-none"
            >
              <div
                style={{ backgroundImage: `linear-gradient(135deg, ${step.color}, #00b4d8)` }}
                className="relative flex size-14 shrink-0 items-center justify-center rounded-xl text-white lg:mb-5 lg:size-20 lg:rounded-2xl lg:shadow-[0_8px_24px_rgba(0,119,182,0.3)]"
              >
                <Icon className="size-[22px] lg:size-7" aria-hidden />
                <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border-[1.5px] border-white bg-orange text-[9px] font-extrabold lg:-top-2 lg:-right-2 lg:size-7 lg:border-2 lg:text-[10px]">
                  0{index + 1}
                </span>
              </div>
              <div className="flex-1 lg:w-full">
                <h3 className="mb-1 text-[15px] font-bold text-navy lg:mb-2 lg:text-[16px]">{step.title}</h3>
                <p className="text-[13px] leading-[1.6] text-gray-600 lg:mb-4">{step.text}</p>
                <ul className="hidden space-y-1.5 text-left lg:block">
                  {step.details.map((detail) => (
                    <li key={detail} className="flex items-center gap-2 text-[12px] font-medium text-gray-700">
                      <span
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: step.color }}
                        aria-hidden
                      />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
              {index < steps.length - 1 ? (
                <span
                  className="absolute top-8 right-0 z-10 hidden size-8 translate-x-1/2 items-center justify-center rounded-full border-[1.5px] border-[#e0f2fe] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] lg:flex"
                  aria-hidden
                >
                  <ArrowRight size={14} className="text-blue" />
                </span>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="rounded-2xl bg-linear-135 from-navy to-blue p-8 text-center shadow-[0_16px_48px_rgba(3,4,94,0.25)] lg:p-10">
          <h3 className="mb-3 text-[clamp(1.25rem,2.5vw,1.75rem)] font-extrabold text-white">
            Ready to Register Your Business?
          </h3>
          <p className="mx-auto mb-6 max-w-[500px] text-[15px] text-white/75">
            Join the founders who&rsquo;ve trusted us to set up their businesses correctly from day one.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#contact"
              className="flex items-center gap-2 rounded-xl bg-orange px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(247,127,0,0.4)] transition-colors duration-200 hover:bg-orange-deep"
            >
              Start Free Consultation
              <ArrowRight size={16} aria-hidden />
            </a>
            <a
              href={site.phone.href}
              className="flex items-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/12 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/20"
            >
              <Phone size={16} aria-hidden />
              Call Now: {site.phone.display}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
