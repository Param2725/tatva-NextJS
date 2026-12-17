import Link from "next/link";
import { Fragment, type ReactNode } from "react";

type Props = {
  title: ReactNode;
  intro?: string;
  /** Pages between Home and this one. */
  trail?: { name: string; href: string }[];
  /** Name of this page. Left out where it would only repeat a long title. */
  crumb?: string;
  children?: ReactNode;
};

/** The navy banner at the top of every page except the homepage. */
export function PageHero({ title, intro, trail = [], crumb, children }: Props) {
  return (
    <section className="relative mt-16 overflow-hidden bg-linear-135 from-navy to-blue-deep py-16 text-white lg:mt-18 lg:py-24">
      <div
        className="absolute inset-0 bg-[radial-gradient(#48cae4_1px,transparent_1px)] bg-size-[30px_30px] opacity-10"
        aria-hidden
      />
      <div className="shell relative text-center">
        <h1 className="mb-4 text-3xl leading-tight font-bold md:text-4xl lg:text-5xl lg:leading-tight">
          {title}
        </h1>
        {intro ? <p className="mx-auto max-w-2xl text-lg text-white/80 md:text-xl">{intro}</p> : null}
        <nav aria-label="Breadcrumb" className={intro ? "mt-4" : undefined}>
          <ol className="flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-white/80 md:text-base">
            {[{ name: "Home", href: "/" }, ...trail].map(({ name, href }, index) => (
              <Fragment key={href}>
                {index ? <li aria-hidden>›</li> : null}
                <li>
                  <Link href={href} className="transition-colors hover:text-white">
                    {name}
                  </Link>
                </li>
              </Fragment>
            ))}
            {crumb ? (
              <>
                <li aria-hidden>›</li>
                <li aria-current="page" className="text-white">
                  {crumb}
                </li>
              </>
            ) : null}
          </ol>
        </nav>
        {children}
      </div>
    </section>
  );
}
