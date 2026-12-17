import { ArrowRight, Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Services", href: "/services" },
  { label: "Our Process", href: "/#process" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contact" },
];

const contacts = [
  { icon: Phone, text: site.phone.display, href: site.phone.href },
  { icon: Mail, text: site.email, href: `mailto:${site.email}` },
  { icon: Mail, text: site.supportEmail, href: `mailto:${site.supportEmail}` },
  { icon: MapPin, text: site.address, href: site.mapUrl },
];

const socialIcons = { YouTube: Youtube, Twitter, Facebook, Instagram };

function LinkList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-4 text-[13px] font-bold tracking-[0.5px] text-white uppercase">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="relative flex items-center gap-1.5 text-[13.5px] font-medium text-white/60 transition-colors duration-200 after:absolute after:inset-x-0 after:-inset-y-[5px] hover:text-aqua"
            >
              <ArrowRight size={11} className="shrink-0" aria-hidden />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({ services }: { services: Service[] }) {
  return (
    <footer className="bg-navy">
      <div className="shell grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo className="mb-5 text-[clamp(1.75rem,5vw,2.8rem)]" />
          <p className="mb-6 max-w-[300px] text-[13.5px] leading-[1.7] text-white/60">
            India&rsquo;s trusted business registration and compliance partner for startup founders and SMEs. Fast,
            affordable, and 100% online.
          </p>
          <ul className="mb-6 space-y-3">
            {contacts.map(({ icon: Icon, text, href }) => (
              <li key={href}>
                <a
                  href={href}
                  {...(href === site.mapUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="relative flex items-start gap-2.5 text-[13.5px] text-white/75 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 hover:text-white"
                >
                  <Icon size={14} className="mt-[3px] shrink-0 text-aqua" aria-hidden />
                  {text}
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex items-center gap-2.5">
            {Object.entries(site.social).map(([name, href]) => {
              const Icon = socialIcons[name as keyof typeof site.social];
              return (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/8 text-white/60 transition-colors duration-200 hover:border-blue hover:bg-blue hover:text-white"
                  >
                    <Icon size={15} aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <LinkList title="Quick Links" links={quickLinks} />
        <LinkList
          title="Services"
          links={services.map(({ name, slug }) => ({ label: name, href: `/services/${slug}` }))}
        />

        <div>
          <div className="rounded-xl border border-cyan/30 bg-blue/20 p-4">
            <p className="mb-2 text-[13px] font-bold text-white">Need Help?</p>
            <p className="mb-3 text-[12px] text-white/60">Get a free 30-min consultation with our expert.</p>
            <Link
              href="/#contact"
              className="flex items-center justify-center gap-1.5 rounded-lg bg-orange py-2 text-xs font-bold text-white transition-colors hover:bg-orange-deep"
            >
              Book Free Call
              <ArrowRight size={13} aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/8">
        <p className="shell py-5 text-center text-[12.5px] text-white/60 sm:text-left">
          © {new Date().getFullYear()} Tatva Consultancy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
