"use client";

import {
  ChartColumn,
  CircleUserRound,
  ExternalLink,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/admin/login/actions";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { Logo } from "@/components/site/Logo";
import { canOpen, homeOf, sections, type Area, type SignedIn } from "@/lib/admin/access";

const icons: Record<Area, LucideIcon> = {
  dashboard: ChartColumn,
  services: LayoutGrid,
  blogs: Newspaper,
  reviews: MessageSquareQuote,
  users: Users,
};

const links: { key: Area; href: string; label: string }[] = [
  ...sections,
  { key: "users", href: "/admin/users", label: "Users" },
];

const itemClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white aria-[current]:bg-white/15 aria-[current]:text-white";

/** A column on wide screens, and a bar with a menu button on narrow ones. */
export function AdminNav({ admin }: { admin: SignedIn }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="bg-navy lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6 lg:pt-7 lg:pb-6">
        <AdminLink href={homeOf(admin)} aria-label="Tatva Consultancy Services, start page">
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
            {links
              .filter(({ key }) => canOpen(admin, key))
              .map(({ key, href, label }) => {
                const Icon = icons[key];
                const isCurrent = href === "/admin" ? pathname === href : pathname.startsWith(href);
                return (
                  <li key={key}>
                    <AdminLink
                      href={href}
                      onClick={() => setIsOpen(false)}
                      aria-current={isCurrent ? "page" : undefined}
                      className={itemClass}
                    >
                      <Icon size={18} aria-hidden />
                      {label}
                    </AdminLink>
                  </li>
                );
              })}
          </ul>
        </nav>

        <div className="mt-4 space-y-1 border-t border-white/15 pt-4 lg:mt-auto">
          <a href="/" target="_blank" rel="noopener" className={itemClass}>
            <ExternalLink size={18} aria-hidden />
            View Website
          </a>
          <AdminLink
            href="/admin/account"
            onClick={() => setIsOpen(false)}
            aria-current={pathname === "/admin/account" ? "page" : undefined}
            className={itemClass}
          >
            <CircleUserRound size={18} aria-hidden />
            My Account
          </AdminLink>
          <form action={logout}>
            <button type="submit" className={itemClass}>
              <LogOut size={18} aria-hidden />
              Sign Out
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-xs text-white/60">Signed in as {admin.username}</p>
        </div>
      </div>
    </header>
  );
}
