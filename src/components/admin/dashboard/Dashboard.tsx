"use client";

import { Download, RefreshCw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Breakdown } from "@/components/admin/dashboard/Breakdown";
import { choose, FilterBar, RangePicker } from "@/components/admin/dashboard/Controls";
import { clockTime, dateOf, number, periodName } from "@/lib/analytics/format";
import { KeyNumbers } from "@/components/admin/dashboard/KeyNumbers";
import { RecentActivity } from "@/components/admin/dashboard/RecentActivity";
import { ServiceTable } from "@/components/admin/dashboard/ServiceTable";
import { TrendChart } from "@/components/admin/dashboard/TrendChart";
import { useFigures } from "@/components/admin/dashboard/useFigures";
import { buttons } from "@/components/admin/styles";
import type { Dashboard as Figures } from "@/lib/analytics/dashboard";
import { getFilters, type FilterName } from "@/lib/analytics/filters";
import { dayOf, getChoice, getPeriod } from "@/lib/analytics/period";

const rules = [
  ["Time", "Days and hours follow India time, and every time is taken from the server."],
  ["Visitors", "A random code in a cookie tells browsers apart. One person on a phone and a computer counts as two, and so does someone who clears their cookies."],
  ["WhatsApp clicks", "A click means that the form opened WhatsApp. The website cannot see whether the message was sent."],
  ["Cities", "They come from the internet connection, so they can be wrong, mostly on mobile networks."],
  ["Sources", "“Direct” covers typed addresses, bookmarks and apps that do not say where the link was."],
  ["Your team", "Browsers that have signed in to this admin are not counted, even after signing out."],
] as const;

function Notes({ data }: { data: Figures }) {
  const { countedSince, exactSince, bots, period } = data;
  const beganInPeriod = countedSince !== null && dayOf(new Date(countedSince)) > period.firstDay;

  return (
    <details className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <summary className="rounded text-lg font-bold text-navy underline-offset-4 hover:underline">
        How these figures are counted
      </summary>
      <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm text-gray-700 md:grid-cols-2">
        {rules.map(([name, text]) => (
          <div key={name}>
            <dt className="font-semibold text-gray-900">{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
        <div>
          <dt className="font-semibold text-gray-900">Bots</dt>
          <dd>
            {bots === 1 ? "1 page view" : `${number(bots)} page views`} by search engines and other programs in this period{" "}
            {bots === 1 ? "is" : "are"} left out.
          </dd>
        </div>
        {beganInPeriod ? (
          <div>
            <dt className="font-semibold text-gray-900">Start</dt>
            <dd>Counting began on {dateOf(countedSince)}.</dd>
          </div>
        ) : null}
        {exactSince ? (
          <div>
            <dt className="font-semibold text-gray-900">Older visits</dt>
            <dd>
              Before {dateOf(exactSince)}, the old website told visitors apart by internet address, so those counts are estimates. It
              did not count WhatsApp clicks, so its visitors are left out of click rates.
            </dd>
          </div>
        ) : null}
      </dl>
    </details>
  );
}

export function Dashboard({ initial }: { initial: Figures }) {
  const params = useSearchParams();
  const { data, isOutdated, isLoading, problem, refresh } = useFigures(initial);
  const filters = getFilters(params);
  const now = new Date(data.updatedAt);
  // The controls follow the address at once, while the figures are still loading.
  const period = getPeriod(getChoice(params), now);

  const toggle = (name: FilterName) => (key: string) => choose({ [name]: filters[name] === key ? "" : key });
  const exportUrl = (format: string) => `/admin/export?${new URLSearchParams([...params, ["format", format]])}`;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
            <span className={`size-2 rounded-full ${data.live ? "bg-green-600" : "bg-gray-400"}`} aria-hidden />
            {data.live === 1 ? "1 visitor" : `${number(data.live)} visitors`} active in the last 5 minutes
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["CSV", "PDF"].map((format) => (
            <a key={format} href={exportUrl(format.toLowerCase())} download className={buttons.secondary}>
              <Download size={16} aria-hidden />
              Download {format}
            </a>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <RangePicker range={period.range} period={period} today={dayOf(now)} />
        <p className="flex items-center gap-1 text-sm text-gray-600">
          Updated at {clockTime(data.updatedAt)}
          <button type="button" onClick={() => void refresh()} disabled={isLoading} aria-label="Update the figures now" className={buttons.icon}>
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} aria-hidden />
          </button>
        </p>
      </div>

      <div role="status">
        {problem ? (
          <p className="mb-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <strong>The figures were not updated.</strong> {problem} Below are those of {periodName(data.period)}, read at{" "}
            {clockTime(data.updatedAt)}.{" "}
            <button type="button" onClick={() => void refresh()} disabled={isLoading} className="font-semibold underline">
              Try Again
            </button>
          </p>
        ) : null}
      </div>

      <FilterBar filters={filters} labels={isOutdated ? { ...filters, ...data.filterLabels } : data.filterLabels} />

      <div
        aria-busy={isLoading}
        className={`mt-4 space-y-5 transition-opacity duration-150 ${isOutdated ? "opacity-50" : ""}`}
      >
        {data.countedSince === null ? (
          <p className="rounded-xl border border-dashed border-gray-400 px-6 py-12 text-center text-gray-700">
            No visits yet. Figures appear here once someone opens the website. To try it, use a browser where nobody has signed in
            to this admin.
          </p>
        ) : (
          <>
            <p className="text-sm font-medium text-gray-800">{periodName(data.period)}</p>
            <KeyNumbers data={data} />
            <TrendChart data={data} />
            <ServiceTable rows={data.services} selected={filters.service} onSelect={toggle("service")} />
            <div className="grid gap-5 lg:grid-cols-2">
              <Breakdown
                title="Sources"
                note="Where visits came from"
                rows={data.sources}
                second={{ label: "Clicks", key: "clicks" }}
                selected={filters.source}
                onSelect={toggle("source")}
              />
              <Breakdown
                title="Pages"
                note="Pages that visitors opened"
                rows={data.pages}
                second={{ label: "Views", key: "views" }}
                selected={filters.page}
                onSelect={toggle("page")}
              />
              <Breakdown
                title="Cities"
                note="Where visitors were"
                rows={data.cities}
                second={{ label: "Clicks", key: "clicks" }}
                selected={filters.city}
                onSelect={toggle("city")}
              />
              <Breakdown
                title="Devices"
                note="What visitors used"
                rows={data.devices}
                second={{ label: "Clicks", key: "clicks" }}
                selected={filters.device}
                onSelect={toggle("device")}
              />
            </div>
            <RecentActivity rows={data.recent} />
          </>
        )}
        <Notes data={data} />
      </div>
    </>
  );
}
