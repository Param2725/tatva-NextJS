"use client";

import { ChartColumn, ExternalLink, LayoutGrid, LogOut, Menu, MessageSquareQuote, Newspaper, X, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/admin/login/actions";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { Logo } from "@/components/site/Logo";

const links: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", icon: ChartColumn },
  { href: "/admin/services", label: "Services", icon: LayoutGrid },
  { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
];

const itemClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white aria-[current]:bg-white/15 aria-[current]:text-white";

/** A column on wide screens, and a bar with a menu button on narrow ones. */
export function AdminNav({ username }: { username: string }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="bg-navy lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6 lg:pt-7 lg:pb-6">
        <AdminLink href="/admin" aria-label="Tatva Consultancy Services, dashboard">
          <Logo className="text-2xl lg:text-[1.75rem]" />
        </AdminLink>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="admin-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="flex size-11 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
        >
          {isOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>

      <div id="admin-menu" className={`${isOpen ? "flex" : "hidden"} flex-1 flex-col px-3 pb-4 lg:flex`}>
        <nav aria-label="Admin">
          <ul className="space-y-1">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <AdminLink
                  href={href}
                  onClick={() => setIsOpen(false)}
                  aria-current={(href === "/admin" ? pathname === href : pathname.startsWith(href)) ? "page" : undefined}
                  className={itemClass}
                >
                  <Icon size={18} aria-hidden />
                  {label}
                </AdminLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-4 space-y-1 border-t border-white/15 pt-4 lg:mt-auto">
          <a href="/" target="_blank" rel="noopener" className={itemClass}>
            <ExternalLink size={18} aria-hidden />
            View Website
          </a>
          <form action={logout}>
            <button type="submit" className={itemClass}>
              <LogOut size={18} aria-hidden />
              Sign Out
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-xs text-white/60">Signed in as {username}</p>
        </div>
      </div>
    </header>
  );
}
