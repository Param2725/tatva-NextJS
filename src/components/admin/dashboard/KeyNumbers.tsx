import { ArrowDown, ArrowUp } from "lucide-react";
import { comparedWith, number, percent } from "@/lib/analytics/format";
import type { Dashboard, Totals } from "@/lib/analytics/dashboard";

type Change = { direction: -1 | 0 | 1; text: string };

function changeInCount(now: number, before: number): Change {
  const direction = Math.sign(now - before) as Change["direction"];
  if (!direction) return { direction, text: `Same as ${number(before)} before` };
  if (!before) return { direction, text: "Up from 0" };
  const size = Math.round((Math.abs(now - before) / before) * 100);
  return { direction, text: `${size < 1 ? "Under 1" : number(size)}% ${direction > 0 ? "up" : "down"} from ${number(before)}` };
}

function changeInRate(now: Totals, before: Totals): Change {
  if (!now.measured || !before.measured) return { direction: 0, text: "Nothing to compare" };
  const text = percent(before.clickers, before.measured);
  if (text === percent(now.clickers, now.measured)) return { direction: 0, text: `Same as ${text} before` };
  const direction = now.clickers / now.measured > before.clickers / before.measured ? 1 : -1;
  return { direction, text: `${direction > 0 ? "Up" : "Down"} from ${text}` };
}

const looks = {
  [-1]: { className: "text-red-700", icon: ArrowDown },
  0: { className: "text-gray-700", icon: null },
  1: { className: "text-green-700", icon: ArrowUp },
};

/** The four figures an owner looks at first, against the period before. */
export function KeyNumbers({ data }: { data: Dashboard }) {
  const { totals, previous } = data;
  const compare = (key: "visitors" | "visits" | "clicks") => previous && changeInCount(totals[key], previous[key]);

  const figures = [
    { label: "Visitors", meaning: "Different browsers that opened the website", value: number(totals.visitors), change: compare("visitors") },
    { label: "Visits", meaning: "Times they came, with a new visit after 30 quiet minutes", value: number(totals.visits), change: compare("visits") },
    { label: "WhatsApp clicks", meaning: "Times a form opened WhatsApp", value: number(totals.clicks), change: compare("clicks") },
    {
      label: "Click rate",
      meaning: "Share of visitors who opened WhatsApp",
      value: percent(totals.clickers, totals.measured),
      change: previous && changeInRate(totals, previous),
    },
  ];

  return (
    <section aria-labelledby="key-numbers">
      <h2 id="key-numbers" className="sr-only">
        Key numbers
      </h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 lg:grid-cols-4">
        {figures.map(({ label, meaning, value, change }) => {
          const { className, icon: Icon } = looks[change?.direction ?? 0];
          return (
            <div key={label} className="flex flex-col bg-white p-4 sm:p-5">
              <dt className="text-sm font-semibold text-gray-800">{label}</dt>
              <dd className="mt-1 text-3xl font-bold text-navy sm:text-4xl">{value}</dd>
              {change ? (
                <dd className={`mt-1.5 flex items-start gap-1 text-sm font-medium ${className}`}>
                  {Icon ? <Icon size={15} className="mt-0.5 shrink-0" aria-hidden /> : null}
                  {change.text}
                </dd>
              ) : null}
              <dd className="mt-1.5 text-[13px] leading-snug text-gray-600">{meaning}</dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-2 text-sm text-gray-600">
        {previous
          ? `Compared with ${comparedWith(data.period)}.`
          : "No comparison yet, because the whole period before this one was not counted in the same way."}
      </p>
    </section>
  );
}
