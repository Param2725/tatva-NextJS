"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { axisLabel, bucketName, comparedWith, dateOf, number } from "@/lib/analytics/format";
import { Panel } from "@/components/admin/dashboard/Panel";
import { buttons } from "@/components/admin/styles";
import type { Dashboard, TrendPoint } from "@/lib/analytics/dashboard";

// Checked for colour-blind readers and for contrast on white.
const colours = { visitors: "var(--color-blue)", clicks: "var(--color-orange-deep)", before: "#9ca3af", grid: "#e5e7eb" };

const left = 40;
const right = 12;
const visitorsPlot = { top: 28, height: 170 };
const clicksPlot = { top: 246, height: 74 };
const axisTop = clicksPlot.top + clicksPlot.height;
const height = axisTop + 26;

/** Round steps from 0 to at least `max`. People come in whole numbers, so steps do too. */
function ticksFor(max: number, count: number) {
  const rough = Math.max(max, 1) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, ([1, 2, 5, 10].find((size) => size * power >= rough) ?? 10) * power);
  return Array.from({ length: Math.ceil(Math.max(max, 1) / step) + 1 }, (_, index) => index * step);
}

/** Draws at the real width, so text and lines keep their size on every screen. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry?.contentRect.width ?? 0)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

type PlotProps = { top: number; height: number; ticks: number[]; width: number; y: (value: number) => number };

function Grid({ ticks, width, y }: PlotProps) {
  return ticks.map((tick) => (
    <g key={tick}>
      <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke={colours.grid} />
      <text x={left - 8} y={y(tick) + 4} textAnchor="end" className="fill-gray-600 text-[12px] tabular-nums">
        {number(tick)}
      </text>
    </g>
  ));
}

const scale = (plot: { top: number; height: number }, ticks: number[]) => {
  const max = ticks.at(-1) ?? 1;
  return (value: number) => plot.top + plot.height * (1 - value / max);
};

function Chart({ data, width }: { data: Dashboard; width: number }) {
  const { trend, unit, period } = data;
  const [active, setActive] = useState<number>();

  // A day that is still running keeps room for the hours to come.
  const slots = unit === "hour" ? 24 : trend.length;
  const band = (width - left - right) / slots;
  const x = (index: number) => left + (index + 0.5) * band;

  const hasPrevious = trend.some(({ previous }) => previous);
  const visitorTicks = ticksFor(Math.max(...trend.map((point) => Math.max(point.visitors, point.previous?.visitors ?? 0))), 4);
  const clickTicks = ticksFor(Math.max(...trend.map(({ clicks }) => clicks)), 2);
  const visitorsY = scale(visitorsPlot, visitorTicks);
  const clicksY = scale(clicksPlot, clickTicks);

  const line = (value: (point: TrendPoint) => number) =>
    trend.map((point, index) => `${index ? "L" : "M"}${x(index)} ${visitorsY(value(point))}`).join("");
  const visitorsLine = line(({ visitors }) => visitors);
  const floor = visitorsPlot.top + visitorsPlot.height;

  const labelEvery = Math.ceil((unit === "month" ? 72 : 56) / band);
  const barWidth = Math.min(24, Math.max(2, band - 2));
  const point = active === undefined ? undefined : trend[active];
  const exactAt = data.exactSince ? trend.findLastIndex(({ start }) => start <= (data.exactSince ?? "")) : -1;

  function follow(event: PointerEvent<SVGSVGElement>) {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(Math.min(trend.length - 1, Math.max(0, Math.floor((offset - left) / band))));
  }

  function handleKey(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -trend.length, End: trend.length };
    const step = steps[event.key];
    if (event.key === "Escape") setActive(undefined);
    if (step === undefined) return;
    event.preventDefault();
    setActive(Math.min(trend.length - 1, Math.max(0, (active ?? trend.length - 1) + (active === undefined ? 0 : step))));
  }

  const tooltipSide = active !== undefined && x(active) > width / 2 ? { right: width - x(active) + 12 } : { left: x(active ?? 0) + 12 };

  return (
    <div className="relative">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`Visitors and WhatsApp clicks by ${unit}. Use the left and right arrow keys to read each one.`}
        tabIndex={0}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setActive(undefined)}
        onBlur={() => setActive(undefined)}
        onKeyDown={handleKey}
        className="block touch-pan-y"
      >
        <text x={0} y={12} className="fill-gray-800 text-[13px] font-semibold">
          Visitors
        </text>
        <Grid {...visitorsPlot} ticks={visitorTicks} width={width} y={visitorsY} />
        {hasPrevious ? (
          <path
            d={line(({ previous }) => previous?.visitors ?? 0)}
            fill="none"
            stroke={colours.before}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        <path d={`${visitorsLine}L${x(trend.length - 1)} ${floor}L${x(0)} ${floor}Z`} fill={colours.visitors} opacity={0.1} />
        <path d={visitorsLine} fill="none" stroke={colours.visitors} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {trend.length === 1 && active === undefined ? (
          <circle cx={x(0)} cy={visitorsY(trend[0]?.visitors ?? 0)} r={4} fill={colours.visitors} />
        ) : null}

        <text x={0} y={clicksPlot.top - 16} className="fill-gray-800 text-[13px] font-semibold">
          WhatsApp clicks
        </text>
        <Grid {...clicksPlot} ticks={clickTicks} width={width} y={clicksY} />
        {trend.map(({ start, clicks }, index) => {
          const size = axisTop - clicksY(clicks);
          const radius = Math.min(4, barWidth / 2, size);
          return clicks ? (
            <path
              key={start}
              d={`M${x(index) - barWidth / 2} ${axisTop}v${radius - size}q0 ${-radius} ${radius} ${-radius}h${barWidth - 2 * radius}q${radius} 0 ${radius} ${radius}v${size - radius}Z`}
              fill={colours.clicks}
              opacity={active === undefined || active === index ? 1 : 0.55}
            />
          ) : null;
        })}

        {Array.from({ length: slots }, (_, index) => index)
          .filter((index) => index % labelEvery === 0)
          .map((index) => {
            const start = new Date(new Date(trend[0]?.start ?? 0).getTime() + index * 60 * 60_000).toISOString();
            return (
              <text key={index} x={x(index)} y={height - 6} textAnchor="middle" className="fill-gray-600 text-[12px]">
                {axisLabel(unit === "hour" ? start : (trend[index]?.start ?? ""), unit)}
              </text>
            );
          })}

        {exactAt > 0 && data.exactSince ? (
          <g>
            <line
              x1={x(exactAt)}
              x2={x(exactAt)}
              y1={visitorsPlot.top}
              y2={axisTop}
              stroke="#4b5563"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
            <text
              x={x(exactAt) + (x(exactAt) > width / 2 ? -6 : 6)}
              y={visitorsPlot.top - 6}
              textAnchor={x(exactAt) > width / 2 ? "end" : "start"}
              className="fill-gray-700 text-[12px]"
            >
              Exact from {dateOf(data.exactSince)}
            </text>
          </g>
        ) : null}

        {active !== undefined && point ? (
          <g pointerEvents="none">
            <line x1={x(active)} x2={x(active)} y1={visitorsPlot.top} y2={axisTop} stroke="#6b7280" />
            {point.previous ? (
              <circle cx={x(active)} cy={visitorsY(point.previous.visitors)} r={4} fill={colours.before} stroke="white" strokeWidth={2} />
            ) : null}
            <circle cx={x(active)} cy={visitorsY(point.visitors)} r={5} fill={colours.visitors} stroke="white" strokeWidth={2} />
          </g>
        ) : null}
      </svg>

      <div aria-live="polite">
        {point ? (
          <div
            style={tooltipSide}
            className="pointer-events-none absolute top-9 z-10 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm whitespace-nowrap shadow-lg"
          >
            <p className="mb-1 text-gray-700">{bucketName(point.start, unit)}</p>
            <table>
              <tbody>
                {[
                  { name: "Visitors", colour: colours.visitors, value: point.visitors },
                  { name: "Visitors before", colour: colours.before, value: point.previous?.visitors },
                  { name: "WhatsApp clicks", colour: colours.clicks, value: point.clicks },
                ].map(({ name, colour, value }) =>
                  value === undefined ? null : (
                    <tr key={name}>
                      <td className="pr-2 text-right font-bold text-navy tabular-nums">{number(value)}</td>
                      <th scope="row" className="text-left font-normal text-gray-700">
                        <span className="mr-1.5 inline-block h-0.5 w-3 align-middle" style={{ background: colour }} aria-hidden />
                        {name}
                      </th>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {hasPrevious ? (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
          {[
            { name: "This period", colour: colours.visitors },
            { name: comparedWith(period).replace(/^./, (letter) => letter.toUpperCase()), colour: colours.before },
          ].map(({ name, colour }) => (
            <li key={name} className="flex items-center gap-2">
              <span className="h-0.5 w-4" style={{ background: colour }} aria-hidden />
              {name}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function TrendTable({ data: { trend, unit } }: { data: Dashboard }) {
  const hasPrevious = trend.some(({ previous }) => previous);
  const cell = "py-2 pl-4 text-right tabular-nums";

  return (
    <div className="max-h-96 overflow-auto" tabIndex={0} role="group" aria-label="Figures in the chart">
      <table className="w-full text-sm text-gray-800">
        <thead className="sticky top-0 bg-white text-gray-700">
          <tr className="border-b border-gray-300">
            <th scope="col" className="py-2 text-left font-semibold">
              {unit === "hour" ? "Hour" : unit === "day" ? "Day" : unit === "week" ? "Week" : "Month"}
            </th>
            <th scope="col" className={`${cell} font-semibold`}>Visitors</th>
            {hasPrevious ? <th scope="col" className={`${cell} font-semibold`}>Visitors before</th> : null}
            <th scope="col" className={`${cell} font-semibold`}>WhatsApp clicks</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {trend.map(({ start, visitors, clicks, previous }) => (
            <tr key={start}>
              <th scope="row" className="py-2 text-left font-normal">{bucketName(start, unit)}</th>
              <td className={cell}>{number(visitors)}</td>
              {hasPrevious ? <td className={cell}>{number(previous?.visitors ?? 0)}</td> : null}
              <td className={cell}>{number(clicks)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Visitors and WhatsApp clicks over time, each on its own scale because clicks are far fewer. */
export function TrendChart({ data }: { data: Dashboard }) {
  const [ref, width] = useWidth();
  const [isTable, setIsTable] = useState(false);

  return (
    <Panel
      title="Over time"
      action={
        <button type="button" onClick={() => setIsTable(!isTable)} className={buttons.secondary}>
          {isTable ? "Show Chart" : "Show Table"}
        </button>
      }
    >
      <div ref={ref} style={{ minHeight: height }}>
        {isTable ? <TrendTable data={data} /> : width ? <Chart data={data} width={width} /> : null}
      </div>
    </Panel>
  );
}
