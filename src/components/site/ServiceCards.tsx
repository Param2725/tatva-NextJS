import { CircleCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Inline, RichText } from "@/components/site/RichText";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import type { CardLayout, SectionOf } from "@/lib/service-schema";

type CardsSection = SectionOf<"cards">;
type Item = CardsSection["items"][number] & { color: string; hasColor: boolean };
type CardProps = { item: Item; index: number; surface: string };

const lift = "transition duration-300 hover:-translate-y-1";
const tint = (color: string) => ({ backgroundColor: `${color}15` });

/** Three to a row. Rows that are not full stay centred. */
const thirds = "w-[calc(33.333%-22px)] min-w-[280px]";
const centredRow = "flex flex-wrap justify-center gap-8";

function IconBox({ item, className = "", iconSize = 28 }: { item: Item; className?: string; iconSize?: number }) {
  return (
    <div
      className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${className}`}
      style={item.hasColor ? { ...tint(item.color), color: item.color } : undefined}
    >
      <ServiceIcon name={item.icon ?? "circle-check"} size={iconSize} />
    </div>
  );
}

const plainIcon = "bg-aqua/10 text-navy";

function Title({ children, className = "mb-3 text-xl" }: { children: string; className?: string }) {
  return <h3 className={`font-bold text-navy ${className}`}>{children}</h3>;
}

function Text({ children, className }: { children?: string; className: string }) {
  return children ? (
    <p className={className}>
      <Inline>{children}</Inline>
    </p>
  ) : null;
}

const bodyText = "text-sm leading-relaxed text-gray-600 text-justify";

function Ticks({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="space-y-2.5">
      {items.map((point, index) => (
        <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-600">
          <CircleCheck size={16} className="mt-0.5 shrink-0" style={{ color }} aria-hidden />
          <span>
            <Inline>{point}</Inline>
          </span>
        </li>
      ))}
    </ul>
  );
}

type Layout = {
  /** Classes for the list. Receives the number of cards. */
  list: (count: number) => string;
  card: (props: CardProps) => ReactNode;
  /** Narrower page width, for layouts with few cards. */
  isNarrow?: (count: number) => boolean;
};

const fourAcross = (count: number) =>
  count % 4 === 0 ? "grid gap-8 md:grid-cols-2 lg:grid-cols-4" : count === 3 ? "grid gap-8 md:grid-cols-3" : centredRow;

const layouts: Record<Exclude<CardLayout, "beside">, Layout> = {
  feature: {
    list: fourAcross,
    card: ({ item }) => (
      <div
        className={`h-full rounded-2xl border border-b-4 border-gray-100 border-b-transparent bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-[5px] hover:border-b-orange hover:shadow-xl`}
      >
        <IconBox item={item} className={`mb-6 ${plainIcon}`} />
        <Title className={`text-xl ${item.subtitle ? "mb-1" : "mb-3"}`}>{item.title}</Title>
        <Text className="mb-3 text-sm font-semibold text-orange">{item.subtitle}</Text>
        <Text className={bodyText}>{item.text}</Text>
      </div>
    ),
  },

  accent: {
    list: (count) => (count % 3 === 0 ? "grid gap-8 sm:grid-cols-2 lg:grid-cols-3" : centredRow),
    card: ({ item, surface }) => (
      <div className={`flex h-full flex-col gap-4 rounded-2xl border border-gray-100 p-7 hover:shadow-lg ${lift} ${surface}`}>
        <div className="flex size-12 items-center justify-center rounded-xl" style={tint(item.color)}>
          <ServiceIcon name={item.icon ?? "circle-check"} size={24} style={{ color: item.color }} />
        </div>
        <Title className="text-lg">{item.title}</Title>
        <Text className={bodyText}>{item.text}</Text>
      </div>
    ),
  },

  points: {
    list: () => centredRow,
    card: ({ item, surface }) => (
      <div className={`h-full rounded-2xl border border-gray-100 p-8 transition-shadow duration-300 hover:shadow-lg ${surface}`}>
        {item.hasColor ? (
          <div
            className="mb-5 flex size-12 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${item.color}1a`, color: item.color }}
          >
            <ServiceIcon name={item.icon ?? "circle-check"} size={24} />
          </div>
        ) : (
          <IconBox item={item} className={`mb-5 ${plainIcon}`} />
        )}
        <Title className="mb-4 text-xl">{item.title}</Title>
        <Text className={`mb-4 ${bodyText}`}>{item.text}</Text>
        {item.points ? <Ticks items={item.points} color="#48cae4" /> : null}
      </div>
    ),
  },

  compact: {
    list: (count) => (count % 4 === 0 ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-4" : "flex flex-wrap justify-center gap-6"),
    card: ({ item }) => (
      <div className="flex h-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <ServiceIcon
          name={item.icon ?? "circle-check"}
          size={24}
          style={{ color: item.hasColor ? item.color : "#f77f00" }}
        />
        <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
        <Text className="text-sm text-gray-500 text-justify">{item.text}</Text>
      </div>
    ),
  },

  tiles: {
    list: () => "mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3",
    card: ({ item }) => (
      <div className="flex h-full items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-md">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e0f2fe] text-blue">
          <ServiceIcon name={item.icon ?? "circle-check"} size={20} />
        </div>
        <p className="text-sm font-medium text-gray-700">{item.title}</p>
      </div>
    ),
  },

  labels: {
    list: () => "flex flex-wrap justify-center gap-6",
    card: ({ item, surface }) => (
      <div className={`flex h-full items-center gap-4 rounded-xl border border-gray-100 p-6 hover:shadow-md ${lift} ${surface}`}>
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-aqua/10 text-navy">
          <ServiceIcon name={item.icon ?? "circle-check"} size={24} />
        </div>
        <p className="text-lg font-bold text-navy">{item.title}</p>
      </div>
    ),
  },

  checklist: {
    list: () => "mx-auto grid max-w-3xl gap-6 sm:grid-cols-2",
    card: ({ item }) => (
      <div className="flex h-full items-start gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <CircleCheck size={22} className="mt-0.5 shrink-0 text-blue" aria-hidden />
        <div>
          <Title className="mb-1">{item.title}</Title>
          <Text className="text-sm text-gray-600">{item.text}</Text>
        </div>
      </div>
    ),
  },

  numbered: {
    list: () => "mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4",
    card: ({ item, index }) => (
      <div className={`h-full rounded-xl border border-gray-100 bg-white p-6 text-center shadow-sm hover:shadow-md ${lift}`}>
        <span className="mx-auto mb-4 flex size-10 items-center justify-center rounded-full bg-orange/8 text-lg font-bold text-orange">
          {index + 1}
        </span>
        <Title className="mb-1">{item.title}</Title>
        <Text className="text-sm text-gray-500">{item.text}</Text>
      </div>
    ),
  },

  levels: {
    isNarrow: (count) => count <= 3,
    list: fourAcross,
    card: ({ item }) => (
      <div className={`relative h-full overflow-hidden rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-xl ${lift}`}>
        <span className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: item.color }} aria-hidden />
        <div className="mb-5 flex size-14 items-center justify-center rounded-xl" style={tint(item.color)}>
          {item.mark ? (
            <span className="text-xl font-extrabold" style={{ color: item.color }}>
              {item.mark}
            </span>
          ) : (
            <ServiceIcon name={item.icon ?? "circle-check"} size={28} style={{ color: item.color }} />
          )}
        </div>
        <Title className={`text-xl ${item.subtitle ? "mb-1" : "mb-3"}`}>{item.title}</Title>
        {item.subtitle ? (
          <p className="mb-3 text-sm font-semibold" style={{ color: item.color }}>
            {item.subtitle}
          </p>
        ) : null}
        <Text className={bodyText}>{item.text}</Text>
      </div>
    ),
  },

  limits: {
    list: fourAcross,
    card: ({ item }) => (
      <div
        className="h-full rounded-2xl border border-t-4 border-gray-100 bg-white p-8 text-center shadow-sm transition-shadow duration-300 hover:shadow-xl"
        style={{ borderTopColor: item.color }}
      >
        <div
          className="mx-auto mb-6 flex size-16 items-center justify-center rounded-xl"
          style={{ ...tint(item.color), color: item.color }}
        >
          <ServiceIcon name={item.icon ?? "circle-check"} size={32} />
        </div>
        <Title className="mb-6 text-xl">{item.title}</Title>
        <dl className="space-y-4">
          {item.facts?.map((fact, index) => (
            <div key={index} className="rounded-lg bg-ice p-3">
              <dt className="mb-1 text-xs font-semibold text-gray-500">{fact.label}</dt>
              <dd className="text-xl font-bold" style={{ color: item.color }}>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  },

  thresholds: {
    list: () => "mx-auto grid max-w-3xl gap-8 md:grid-cols-2",
    card: ({ item }) => (
      <div
        className={`h-full rounded-2xl border border-b-4 border-gray-100 bg-white p-8 text-center shadow-sm hover:shadow-xl ${lift}`}
        style={{ borderBottomColor: item.color }}
      >
        <div
          className="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${item.color}1a`, color: item.color }}
        >
          <ServiceIcon name={item.icon ?? "circle-check"} size={28} />
        </div>
        <Title className="mb-2 text-xl">{item.title}</Title>
        <p className="mb-2 text-3xl font-extrabold" style={{ color: item.color }}>
          {item.subtitle}
        </p>
        <Text className="text-sm text-gray-500">{item.text}</Text>
      </div>
    ),
  },

  figures: {
    list: () => "mx-auto grid max-w-4xl gap-6 text-center sm:grid-cols-2",
    card: ({ item, surface }) => (
      <div className={`h-full rounded-2xl border border-gray-100 p-6 ${surface}`}>
        <h3 className="mb-2 text-4xl font-bold" style={{ color: item.color }}>
          {item.title}
        </h3>
        <Text className="text-sm font-medium text-gray-600">{item.text}</Text>
      </div>
    ),
  },

  marks: {
    isNarrow: () => true,
    list: () => "grid gap-8 md:grid-cols-2",
    card: ({ item }) => (
      <div className={`flex h-full items-center gap-6 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-lg ${lift}`}>
        <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-linear-135 from-navy to-blue text-2xl font-extrabold text-white">
          {item.mark}
        </span>
        <div>
          <Title className="mb-1 text-xl">{item.title}</Title>
          <Text className="text-sm leading-relaxed text-gray-600">{item.text}</Text>
        </div>
      </div>
    ),
  },

  stages: {
    isNarrow: () => true,
    list: () => "grid gap-8 md:grid-cols-2",
    card: ({ item, surface }) => (
      <div className={`relative h-full overflow-hidden rounded-2xl border border-gray-100 p-8 shadow-sm ${surface}`}>
        <span
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundImage: `linear-gradient(90deg, ${item.color}, ${item.color}99)` }}
          aria-hidden
        />
        <div
          className="mb-5 flex size-12 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${item.color}1a`, color: item.color }}
        >
          <ServiceIcon name={item.icon ?? "circle-check"} size={24} />
        </div>
        <Title className="mb-4 text-2xl">{item.title}</Title>
        <Text className="leading-relaxed text-gray-600 text-justify">{item.text}</Text>
        {item.subtitle ? (
          <p
            className="mt-4 inline-block rounded-lg px-4 py-2 text-sm font-semibold"
            style={{ ...tint(item.color), color: item.color }}
          >
            {item.subtitle}
          </p>
        ) : null}
      </div>
    ),
  },

  rows: {
    list: () => "space-y-12",
    card: ({ item }) => (
      <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg lg:flex-row">
        <span className="h-2 w-full shrink-0 lg:h-auto lg:w-2" style={{ backgroundColor: item.color }} aria-hidden />
        <div className="flex flex-1 items-start gap-5 p-8 lg:p-10">
          <IconBox item={item} />
          <div className="min-w-0 flex-1">
            <Title className="mb-3 text-xl lg:text-2xl">{item.title}</Title>
            <Text className="mb-5 leading-relaxed text-gray-600 text-justify">{item.text}</Text>
            {item.pointsLabel ? (
              <p className="mb-3 text-sm font-bold" style={{ color: item.color }}>
                {item.pointsLabel}
              </p>
            ) : null}
            <ul className="space-y-2">
              {item.points?.map((point, index) => (
                <li key={index} className="flex items-center gap-3 text-sm text-gray-700">
                  <CircleCheck size={16} className="shrink-0" style={{ color: item.color }} aria-hidden />
                  <span>
                    <Inline>{point}</Inline>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    ),
  },
};

/** Sections with few cards sit in a narrower column. */
export function isNarrowSection(section: CardsSection) {
  return section.layout !== "beside" && Boolean(layouts[section.layout].isNarrow?.(section.items.length));
}

const fallbackColors = ["#0077b6", "#f77f00", "#023e8a", "#00b4d8"];

function withColors(items: CardsSection["items"]): Item[] {
  return items.map((item, index) => ({
    ...item,
    color: item.color ?? fallbackColors[index % fallbackColors.length] ?? "#0077b6",
    hasColor: Boolean(item.color),
  }));
}

/** Text on the left, small cards on the right. This layout has its own heading. */
function Beside({ section, surface }: { section: CardsSection; surface: string }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <div className="mb-6 inline-flex size-16 items-center justify-center rounded-full bg-orange/8">
          <TriangleAlert size={32} className="text-orange" aria-hidden />
        </div>
        <h2 className="mb-6 text-3xl font-bold text-navy lg:text-4xl">{section.heading}</h2>
        {section.intro ? (
          <RichText text={section.intro} className="space-y-4 text-lg leading-relaxed text-gray-600 text-justify" />
        ) : null}
      </div>
      <ul className="grid gap-6 sm:grid-cols-2">
        {withColors(section.items).map((item, index) => (
          <li
            key={index}
            className={`rounded-2xl border border-gray-100 p-6 hover:shadow-md ${lift} ${surface}`}
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl" style={tint(item.color)}>
              <ServiceIcon name={item.icon ?? "circle-check"} size={24} style={{ color: item.color }} />
            </div>
            <Title className="mb-2 text-lg">{item.title}</Title>
            <Text className="text-sm leading-relaxed text-gray-500">{item.text}</Text>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `surface` is the card colour that stands out from the band behind it. */
export function ServiceCards({ section, surface, heading }: { section: CardsSection; surface: string; heading: ReactNode }) {
  if (section.layout === "beside") return <Beside section={section} surface={surface} />;

  const layout = layouts[section.layout];
  const items = withColors(section.items);
  const listClass = layout.list(items.length);
  const itemClass = listClass.includes("flex-wrap")
    ? section.layout === "compact" || section.layout === "labels"
      ? "w-[calc(33.333%-16px)] min-w-[260px]"
      : thirds
    : undefined;

  return (
    <div className={isNarrowSection(section) ? "mx-auto max-w-[60rem]" : undefined}>
      {heading}
      <ul className={listClass}>
        {items.map((item, index) => (
          <li key={index} className={itemClass}>
            {layout.card({ item, index, surface })}
          </li>
        ))}
      </ul>
      {section.note ? (
        <p
          className={`mt-8 ${
            section.layout === "figures"
              ? "mx-auto max-w-2xl text-lg leading-relaxed text-gray-600 text-justify"
              : "text-center text-sm text-gray-500"
          }`}
        >
          <Inline>{section.note}</Inline>
        </p>
      ) : null}
    </div>
  );
}
