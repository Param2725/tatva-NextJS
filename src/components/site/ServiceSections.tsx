import { BookOpen, ChevronDown, CircleAlert, CircleCheck, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Inline, parseBlocks, RichText } from "@/components/site/RichText";
import { isNarrowSection, ServiceCards } from "@/components/site/ServiceCards";
import type { SectionOf, ServiceSection } from "@/lib/service-schema";

const headingClass = "text-3xl font-bold text-navy lg:text-4xl";

type HeadingProps = { heading: string; intro?: string; className?: string; children?: ReactNode };

/** `children` goes above the heading. */
function Heading({ heading, intro, className = "mb-16", children }: HeadingProps) {
  return (
    <div className={`mx-auto max-w-3xl text-center ${className}`}>
      {children}
      <h2 className={headingClass}>{heading}</h2>
      {intro ? <RichText text={intro} className="mt-6 space-y-4 text-lg text-gray-600" /> : null}
    </div>
  );
}

/** The text column beside the enquiry form at the top of the page. */
export function IntroText({ sections }: { sections: SectionOf<"text">[] }) {
  return sections.map((section, index) => (
    <div key={index}>
      {section.heading ? (
        <h2 className="mt-12 mb-6 text-left text-2xl font-bold text-navy lg:text-3xl">{section.heading}</h2>
      ) : null}
      <RichText text={section.body} className="space-y-6" />
    </div>
  ));
}

function Steps({ section, surface }: { section: SectionOf<"steps">; surface: string }) {
  const count = section.items.length;
  const isGrid = count % 3 === 0 || count === 4;
  const listClass = isGrid
    ? `grid gap-8 md:grid-cols-2 ${count === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`
    : "flex flex-wrap justify-center gap-8";
  const color = section.color ?? "#f77f00";

  return (
    <>
      <Heading heading={section.heading} intro={section.intro} />
      <ol className={listClass}>
        {section.items.map((item, index) => (
          <li
            key={index}
            className={`relative rounded-2xl border border-gray-100 p-6 shadow-sm ${surface} ${
              isGrid ? "" : "w-[calc(33.333%-22px)] min-w-[280px]"
            }`}
          >
            <span
              className="absolute -top-4 -left-4 flex size-10 items-center justify-center rounded-full text-lg font-bold text-white"
              style={{ backgroundColor: color, boxShadow: `0 4px 10px ${color}4d` }}
              aria-hidden
            >
              {index + 1}
            </span>
            <h3 className="mt-2 mb-3 text-xl font-bold text-navy">{item.title}</h3>
            {item.text ? (
              <p className="text-sm leading-relaxed text-gray-600 text-justify">
                <Inline>{item.text}</Inline>
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      {section.note ? (
        <p className="mt-8 text-center text-sm text-gray-500">
          <Inline>{section.note}</Inline>
        </p>
      ) : null}
    </>
  );
}

function Table({ section }: { section: SectionOf<"table"> }) {
  return (
    <div className="mx-auto max-w-[60rem]">
      <Heading heading={section.heading} intro={section.intro} className="mb-12" />
      <div
        role="region"
        aria-label={section.heading}
        tabIndex={0}
        className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm"
      >
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="bg-linear-135 from-navy to-blue-deep">
              {section.columns.map((column, index) => (
                <th key={index} scope="col" className="px-6 py-4 font-bold text-white">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map(([first, ...cells], rowIndex) => (
              <tr key={rowIndex} className="odd:bg-white even:bg-gray-50">
                <th scope="row" className="px-6 py-4 font-semibold text-navy">
                  {first}
                </th>
                {cells.map((cell, index) => (
                  <td key={index} className="px-6 py-4 text-gray-600">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** "**Class 9** Electronics" becomes a labelled tile. Other points get a tick. */
function AsidePoint({ point }: { point: string }) {
  const [, label, text] = point.match(/^\*\*(.+?)\*\*\s+(.+)$/) ?? [];

  return label && text ? (
    <li className="flex items-center gap-3 rounded-lg border border-blue-100 bg-white p-3">
      <span className="shrink-0 rounded-md bg-blue px-2.5 py-1 text-xs font-bold text-white">{label}</span>
      <span className="text-sm font-medium text-gray-700">{text}</span>
    </li>
  ) : (
    <li className="flex items-start gap-3 text-lg text-gray-700">
      <CircleCheck size={20} className="mt-1 shrink-0 text-blue" aria-hidden />
      <span>
        <Inline>{point}</Inline>
      </span>
    </li>
  );
}

function Split({ section, surface }: { section: SectionOf<"split">; surface: string }) {
  const blocks = parseBlocks(section.body);
  const hasList = blocks.some((block) => block.type === "list");

  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        {hasList ? null : (
          <div className="mb-6 inline-flex size-16 items-center justify-center rounded-full bg-navy/5">
            <ShieldCheck size={32} className="text-navy" aria-hidden />
          </div>
        )}
        <h2 className={`mb-6 ${headingClass}`}>{section.heading}</h2>
        <div className="space-y-6">
          {blocks.map((block, index) =>
            block.type === "text" ? (
              <p key={index} className="text-lg leading-relaxed text-gray-600 text-justify">
                <Inline>{block.text}</Inline>
              </p>
            ) : (
              <ul key={index} className="space-y-4">
                {block.items.map((item, index) => (
                  <li
                    key={index}
                    className={`flex items-start gap-4 rounded-xl border border-gray-100 p-4 font-medium text-gray-700 shadow-sm ${surface}`}
                  >
                    <CircleCheck size={20} className="mt-0.5 shrink-0 text-aqua" aria-hidden />
                    <span>
                      <Inline>{item}</Inline>
                    </span>
                  </li>
                ))}
              </ul>
            ),
          )}
        </div>
      </div>

      <div className="relative rounded-2xl border border-blue-100 bg-blue-50 p-8 shadow-lg lg:p-10">
        <span className="absolute -top-4 -left-4 size-20 rounded-full bg-aqua opacity-30 blur-[20px]" aria-hidden />
        <span
          className="absolute -right-4 -bottom-4 size-24 rounded-full bg-[#caf0f8] opacity-30 blur-[20px]"
          aria-hidden
        />
        <div className="relative">
          <h3 className="mb-6 text-2xl font-bold text-navy lg:text-3xl">{section.asideHeading}</h3>
          {section.asideBody ? (
            <RichText
              text={section.asideBody}
              className={`space-y-4 leading-relaxed text-gray-700 text-justify ${section.asidePoints ? "mb-6" : "text-lg"}`}
            />
          ) : null}
          {section.asidePoints ? (
            <ul className={section.asideBody ? "space-y-3" : "space-y-4"}>
              {section.asidePoints.map((point, index) => (
                <AsidePoint key={index} point={point} />
              ))}
            </ul>
          ) : null}
          {section.asideNote ? <p className="mt-4 text-sm text-gray-600">{section.asideNote}</p> : null}
        </div>
      </div>
    </div>
  );
}

function Faq({ section }: { section: SectionOf<"faq"> }) {
  return (
    <div className="mx-auto max-w-[44rem]">
      <div className="mb-12 text-center">
        <h2 className="mb-4 text-3xl font-bold text-navy">{section.heading}</h2>
        {section.intro ? <p className="text-lg text-gray-600">{section.intro}</p> : null}
      </div>
      <div className="space-y-4">
        {section.items.map((item, index) => (
          <details
            key={index}
            className="group rounded-xl border border-gray-200 bg-white transition-shadow duration-200 open:shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
          >
            <summary className="flex items-center justify-between gap-4 rounded-xl px-6 py-5">
              <h3 className="leading-normal font-semibold text-gray-900">{item.question}</h3>
              <ChevronDown
                size={20}
                className="shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <RichText text={item.answer} className="space-y-3 px-6 pb-5 text-sm leading-relaxed text-gray-600" />
          </details>
        ))}
      </div>
    </div>
  );
}

/** A short checklist that belongs to the cards above it, in one white box. */
function JoinedChecklist({ section }: { section: SectionOf<"cards"> }) {
  return (
    <div className="mx-auto mt-10 max-w-[60rem] rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
      <h3 className="mb-5 flex items-center gap-2 text-xl font-bold text-navy">
        <CircleAlert size={22} className="shrink-0 text-orange" aria-hidden />
        {section.heading}
      </h3>
      <ul className="grid gap-4 sm:grid-cols-3">
        {section.items.map((item, index) => (
          <li key={index} className="flex items-start gap-3 rounded-xl bg-ice p-4">
            <CircleCheck size={18} className="mt-0.5 shrink-0 text-blue" aria-hidden />
            <div>
              <p className="mb-1 text-sm font-semibold text-navy">{item.title}</p>
              {item.text ? <p className="text-xs text-gray-500">{item.text}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cards({ section, surface }: { section: SectionOf<"cards">; surface: string }) {
  if (!section.joined) {
    const isFigures = section.layout === "figures";
    const heading = (
      <Heading
        heading={section.heading}
        intro={section.intro}
        className={isFigures ? "mb-10" : isNarrowSection(section) ? "mb-12" : "mb-16"}
      >
        {isFigures ? (
          <span className="mb-6 inline-flex size-16 items-center justify-center rounded-full bg-aqua/10">
            <BookOpen size={32} className="text-navy" aria-hidden />
          </span>
        ) : null}
      </Heading>
    );
    return <ServiceCards section={section} surface={surface} heading={heading} />;
  }
  if (section.layout === "checklist") return <JoinedChecklist section={section} />;

  const heading = section.intro ? (
    <Heading heading={section.heading} intro={section.intro} className="mb-12" />
  ) : (
    <h3 className="mb-8 text-center text-2xl font-bold text-navy lg:text-3xl">{section.heading}</h3>
  );
  return (
    <div className="mt-16">
      <ServiceCards section={section} surface={surface} heading={heading} />
    </div>
  );
}

function Section({ section, surface }: { section: ServiceSection; surface: string }) {
  switch (section.type) {
    case "text":
      return (
        <div className="mx-auto max-w-3xl text-lg leading-relaxed text-gray-700">
          <IntroText sections={[section]} />
        </div>
      );
    case "cards":
      return <Cards section={section} surface={surface} />;
    case "steps":
      return <Steps section={section} surface={surface} />;
    case "table":
      return <Table section={section} />;
    case "split":
      return <Split section={section} surface={surface} />;
    case "faq":
      return <Faq section={section} />;
  }
}

/** Full-width bands that alternate between grey and white. */
export function ServiceSections({ sections }: { sections: ServiceSection[] }) {
  const bands: ServiceSection[][] = [];
  for (const section of sections) {
    const band = bands.at(-1);
    if (band && section.type === "cards" && section.joined) band.push(section);
    else bands.push([section]);
  }

  return bands.map((band, bandIndex) => {
    const isGrey = bandIndex % 2 === 0;
    return (
      <section key={bandIndex} className={`py-16 lg:py-24 ${isGrey ? "bg-gray-50" : "bg-white"}`}>
        <div className="shell">
          {band.map((section, index) => (
            <Section key={index} section={section} surface={isGrey ? "bg-white" : "bg-gray-50"} />
          ))}
        </div>
      </section>
    );
  });
}
