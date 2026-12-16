import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Rosette } from "@/components/site/Rosette";

type Crumb = { label: string; href?: string };

export function PageHero({
  title,
  intro,
  crumbs,
  children,
}: {
  title: string;
  intro?: string;
  crumbs: Crumb[];
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-navy text-white">
      <Rosette className="pointer-events-none absolute -top-28 -right-40 size-[34rem] text-sky/20" />
      <div className="shell relative pt-8 pb-12 lg:pt-10 lg:pb-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 text-base text-white/75">
            {[{ label: "Home", href: "/" }, ...crumbs].map((crumb, index) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {index > 0 ? <ChevronRight size={15} aria-hidden /> : null}
                {crumb.href ? (
                  <Link href={crumb.href} className="py-1 underline-offset-4 hover:text-white hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-6 max-w-[22ch] text-title">{title}</h1>
        {intro ? <p className="mt-4 max-w-[58ch] text-lg text-white/80 lg:text-xl">{intro}</p> : null}
        {children}
      </div>
    </div>
  );
}
