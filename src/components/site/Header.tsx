"use client";

import { Menu, Phone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import logo from "@/assets/logo-white.png";
import { ButtonLink } from "@/components/site/Button";
import { site } from "@/lib/site";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About us", href: "/about-us" },
  { label: "Process", href: "/#process" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className="shell flex h-20 items-center justify-between gap-6">
        <Link href="/" className="shrink-0" onClick={() => setOpen(false)}>
          <Image src={logo} alt="Tatva Consultancy Services, home" priority className="h-11 w-auto lg:h-12" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className="border-b-2 border-transparent py-1 font-medium text-white/85 transition-colors hover:text-white aria-[current=page]:border-orange aria-[current=page]:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <a href={site.phone.href} className="flex items-center gap-2 font-semibold whitespace-nowrap hover:text-sky">
            <Phone size={17} aria-hidden />
            {site.phone.display}
          </a>
          <ButtonLink href="/contact" className="min-h-11 px-5 py-2 whitespace-nowrap">
            Free consultation
          </ButtonLink>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 flex size-12 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-white/15 lg:hidden">
        <nav aria-label="Main, mobile" className="shell flex flex-col py-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="border-b border-white/10 py-3.5 text-lg font-medium aria-[current=page]:text-orange-light"
            >
              {link.label}
            </Link>
          ))}
          <div className="grid gap-3 py-5 sm:grid-cols-2">
            <ButtonLink href="/contact" onClick={() => setOpen(false)}>
              Free consultation
            </ButtonLink>
            <ButtonLink href={site.phone.href} variant="onDark">
              <Phone size={17} aria-hidden />
              {site.phone.display}
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
