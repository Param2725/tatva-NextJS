import { ChevronDown } from "lucide-react";
import { BulletList, Inline, RichText } from "@/components/site/RichText";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import type { SectionOf, ServiceSection } from "@/lib/service-schema";

function Heading({ children }: { children?: string }) {
  return children ? <h2 className="text-section text-navy">{children}</h2> : null;
}

function Intro({ heading, intro }: { heading: string; intro?: string }) {
  return (
    <>
      <Heading>{heading}</Heading>
      {intro ? <RichText text={intro} className="mt-3 max-w-[65ch] text-slate" /> : null}
    </>
  );
}

function Text({ section }: { section: SectionOf<"text"> }) {
  return (
    <>
      <Heading>{section.heading}</Heading>
      <RichText text={section.body} className={`max-w-[65ch] ${section.heading ? "mt-4" : ""}`} />
    </>
  );
}

function Cards({ section }: { section: SectionOf<"cards"> }) {
  // Short items with only a title read better as a compact list.
  const titlesOnly = section.items.every((item) => !item.text && !item.points && !item.facts && !item.subtitle);

  return (
    <>
      <Intro heading={section.heading} intro={section.intro} />
      <ul className={`mt-7 grid gap-x-10 sm:grid-cols-2 ${titlesOnly ? "gap-y-4" : "gap-y-8"}`}>
        {section.items.map((item) => (
          <li key={item.title} className="grid grid-cols-[2rem_1fr] gap-x-3">
            {item.mark ? (
              <span className="text-xl leading-7 font-bold text-blue">{item.mark}</span>
            ) : (
              <ServiceIcon name={item.icon ?? "circle-check"} className="mt-0.5 text-blue" />
            )}
            <div>
              {titlesOnly ? (
                <p className="font-medium">{item.title}</p>
              ) : (
                <h3 className="text-xl leading-7 font-semibold text-navy">{item.title}</h3>
              )}
              {item.subtitle ? <p className="font-semibold">{item.subtitle}</p> : null}
              {item.text ? (
                <p className="mt-1 text-slate">
                  <Inline>{item.text}</Inline>
                </p>
              ) : null}
              {item.facts ? (
                <dl className="mt-2 grid gap-1">
                  {item.facts.map((fact) => (
                    <div key={fact.label} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-1">
                      <dt className="text-slate">{fact.label}</dt>
                      <dd className="font-semibold tabular-nums">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {item.pointsLabel ? <p className="mt-3 font-semibold">{item.pointsLabel}</p> : null}
              {item.points ? <BulletList items={item.points} className="mt-2 text-slate" /> : null}
            </div>
          </li>
        ))}
      </ul>
      {section.note ? (
        <p className="mt-7 max-w-[65ch] text-slate">
          <Inline>{section.note}</Inline>
        </p>
      ) : null}
    </>
  );
}

function Steps({ section }: { section: SectionOf<"steps"> }) {
  return (
    <>
      <Intro heading={section.heading} intro={section.intro} />
      <ol className="mt-7">
        {section.items.map((item, index) => (
          <li key={item.title} className="relative grid grid-cols-[2.5rem_1fr] gap-x-5 pb-7 last:pb-0">
            {index < section.items.length - 1 ? (
              <span className="absolute top-10 bottom-0 left-5 w-px bg-blue/35" aria-hidden />
            ) : null}
            <span
              className="flex size-10 items-center justify-center rounded-full bg-navy text-lg font-semibold text-white"
              aria-hidden
            >
              {index + 1}
            </span>
            <div className="pt-1.5">
              <h3 className="text-xl leading-7 font-semibold text-navy">{item.title}</h3>
              {item.text ? (
                <p className="mt-1 max-w-[60ch] text-slate">
                  <Inline>{item.text}</Inline>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {section.note ? (
        <p className="mt-7 max-w-[65ch] text-slate">
          <Inline>{section.note}</Inline>
        </p>
      ) : null}
    </>
  );
}

function Table({ section }: { section: SectionOf<"table"> }) {
  return (
    <>
      <Intro heading={section.heading} intro={section.intro} />
      <div className="mt-7 overflow-x-auto" role="region" aria-label={section.heading} tabIndex={0}>
        <table className="w-full min-w-[32rem] text-left">
          <thead>
            <tr className="border-b-2 border-navy">
              {section.columns.map((column) => (
                <th key={column} scope="col" className="py-3 pr-6 font-semibold text-navy">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-line align-top">
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={index} scope="row" className="py-3 pr-6 font-semibold">
                      {cell}
                    </th>
                  ) : (
                    <td key={index} className="py-3 pr-6 text-slate">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Split({ section }: { section: SectionOf<"split"> }) {
  return (
    <>
      <Heading>{section.heading}</Heading>
      <RichText text={section.body} className="mt-4 max-w-[65ch]" />
      <div className="mt-7 border-l-4 border-orange bg-mist px-6 py-5">
        <h3 className="text-xl text-navy">{section.asideHeading}</h3>
        {section.asideBody ? <RichText text={section.asideBody} className="mt-2" /> : null}
        {section.asidePoints ? <BulletList items={section.asidePoints} className="mt-3" /> : null}
      </div>
    </>
  );
}

function Faq({ section }: { section: SectionOf<"faq"> }) {
  return (
    <>
      <Intro heading={section.heading} intro={section.intro} />
      <div className="mt-6 border-t border-line">
        {section.items.map((item) => (
          <details key={item.question} className="group border-b border-line">
            <summary className="flex items-center justify-between gap-5 py-4">
              <h3 className="text-lg font-semibold text-navy">{item.question}</h3>
              <ChevronDown
                size={22}
                className="shrink-0 text-blue transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <RichText text={item.answer} className="max-w-[65ch] pb-5 text-slate" />
          </details>
        ))}
      </div>
    </>
  );
}

function renderSection(section: ServiceSection) {
  switch (section.type) {
    case "text":
      return <Text section={section} />;
    case "cards":
      return <Cards section={section} />;
    case "steps":
      return <Steps section={section} />;
    case "table":
      return <Table section={section} />;
    case "split":
      return <Split section={section} />;
    case "faq":
      return <Faq section={section} />;
  }
}

export function ServiceSections({ sections }: { sections: ServiceSection[] }) {
  return (
    <div className="grid gap-14 lg:gap-18">
      {sections.map((section, index) => (
        <section key={index} className="min-w-0">
          {renderSection(section)}
        </section>
      ))}
    </div>
  );
}
