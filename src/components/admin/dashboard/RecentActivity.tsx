import { Eye, MessageCircle } from "lucide-react";
import { dayAndTime } from "@/lib/analytics/format";
import { Panel } from "@/components/admin/dashboard/Panel";
import type { RecentRow } from "@/lib/analytics/dashboard";

/** The last 20 things visitors did in the chosen period. */
export function RecentActivity({ rows }: { rows: RecentRow[] }) {
  return (
    <Panel title="Latest activity" note="The last 20 page views and WhatsApp clicks in this period.">
      {rows.length ? (
        <ol className="divide-y divide-gray-200 text-sm">
          {rows.map(({ id, time, event, page, service, source, city, device }) => {
            const Icon = event === "view" ? Eye : MessageCircle;
            return (
              <li key={id} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 py-2.5 md:flex-nowrap">
                <time dateTime={time} className="w-full shrink-0 text-gray-600 tabular-nums md:w-36">
                  {dayAndTime(time)}
                </time>
                <span className="flex min-w-0 flex-1 basis-full items-baseline gap-2 text-gray-900 md:basis-0">
                  <Icon
                    size={15}
                    className={`shrink-0 self-center ${event === "view" ? "text-blue" : "text-orange-deep"}`}
                    aria-hidden
                  />
                  <span className="min-w-0 wrap-anywhere">
                    {event === "view" ? (
                      <>
                        Opened <span className="font-medium text-navy">{page}</span>
                      </>
                    ) : (
                      <>
                        Opened WhatsApp about <span className="font-medium text-navy">{service}</span>
                      </>
                    )}
                  </span>
                </span>
                <span className="text-gray-700 md:w-72 md:shrink-0 md:text-right">
                  {city === "Unknown" ? "Unknown city" : city}, {device.toLowerCase()}, {source}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="py-6 text-sm text-gray-700">Nothing in this period.</p>
      )}
    </Panel>
  );
}
