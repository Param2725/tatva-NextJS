"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site/Logo";
import { site } from "@/lib/site";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Services", href: "/#services" },
  { label: "Process", href: "/#process" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/#contact" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setIsOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        isScrolled ? "bg-navy/97 shadow-[0_2px_20px_rgba(0,0,0,0.25)] backdrop-blur-md" : "bg-navy"
      }`}
    >
      <div className="shell flex h-16 items-center justify-between lg:h-18">
        <Link href="/" onClick={close} aria-label="Tatva Consultancy Services, home" className="shrink-0">
          <Logo className="text-[clamp(1.5rem,4vw,2.2rem)]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md border-b-2 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-white/85 transition-colors duration-200 hover:border-orange hover:bg-white/8 hover:text-aqua xl:px-4"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={site.phone.href}
            aria-label={`Call ${site.phone.display}`}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-[13px] whitespace-nowrap font-semibold text-aqua transition-colors duration-200 hover:bg-aqua/10"
          >
            <Phone size={14} aria-hidden />
            {/* The menu needs this space on small laptops. */}
            <span className="hidden xl:inline">{site.phone.display}</span>
          </a>
          <Link
            href="/#contact"
            className="rounded-lg bg-orange px-5 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-[0_2px_8px_rgba(247,127,0,0.4)] transition duration-200 hover:-translate-y-px hover:bg-orange-deep"
          >
            Get Free Consultation
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="-mr-2 rounded-md p-2.5 text-white lg:hidden"
        >
          {isOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>

      {isOpen ? (
        <div
          id="mobile-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-navy lg:hidden"
        >
          <nav aria-label="Main" className="flex flex-col gap-1 px-4 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className="rounded-lg px-4 py-3 text-sm font-medium text-white/90 hover:bg-white/8"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-3 border-t border-white/10 pt-3">
              <a
                href={site.phone.href}
                className="flex items-center gap-2 rounded-lg bg-aqua/10 px-4 py-3 font-semibold text-aqua"
              >
                <Phone size={16} aria-hidden />
                {site.phone.display}
              </a>
              <Link
                href="/#contact"
                onClick={close}
                className="rounded-lg bg-orange px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Get Free Consultation
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
