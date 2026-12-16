import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo-white.png";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

const pages = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about-us" },
  { label: "Services", href: "/services" },
  { label: "Our process", href: "/#process" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Contact us", href: "/contact" },
];

const socialIcons = { YouTube: Youtube, Twitter, Facebook, Instagram };

const linkClass = "text-white/75 underline-offset-4 hover:text-white hover:underline";

export function Footer({ services }: { services: Service[] }) {
  return (
    <footer className="bg-navy-deep text-white">
      <div className="shell grid gap-12 pt-16 pb-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.6fr_1.4fr]">
        <div>
          <Image src={logo} alt="Tatva Consultancy Services" className="h-14 w-auto" />
          <p className="mt-5 max-w-sm text-white/75">
            India&rsquo;s trusted business registration and compliance partner for startup founders and SMEs. Fast,
            affordable, and 100% online.
          </p>
          <address className="mt-6 grid gap-2 not-italic">
            <a href={site.phone.href} className={linkClass}>
              {site.phone.display}
            </a>
            <a href={`mailto:${site.email}`} className={linkClass}>
              {site.email}
            </a>
            <a href={`mailto:${site.supportEmail}`} className={linkClass}>
              {site.supportEmail}
            </a>
            <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className={`max-w-sm ${linkClass}`}>
              {site.address}
            </a>
          </address>
          <ul className="mt-6 -ml-3 flex">
            {Object.entries(site.social).map(([name, href]) => {
              const Icon = socialIcons[name as keyof typeof site.social];
              return (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-11 items-center justify-center text-white/75 hover:text-white"
                  >
                    <Icon size={20} aria-hidden />
                    <span className="sr-only">{name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-labelledby="footer-pages">
          <h2 id="footer-pages" className="text-lg">
            Pages
          </h2>
          <ul className="mt-4 grid gap-2.5">
            {pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className={linkClass}>
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-services" className="md:col-span-2 lg:col-span-1">
          <h2 id="footer-services" className="text-lg">
            Services
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}`} className={linkClass}>
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/15">
        <p className="shell py-6 pr-24 text-base text-white/70">
          © {new Date().getFullYear()} Tatva Consultancy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
