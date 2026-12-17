/* What the dashboard can be narrowed down to. Kept in its address, so a view can be bookmarked. */

export const filterNames = ["service", "source", "page", "city", "device"] as const;
export type FilterName = (typeof filterNames)[number];
export type Filters = Partial<Record<FilterName, string>>;

/** The address of the dashboard holds the period and the filters. */
export type Params = { get(name: string): string | null };

export function getFilters(params: Params): Filters {
  return Object.fromEntries(
    filterNames.flatMap((name) => {
      const value = params.get(name)?.slice(0, 200);
      return value ? [[name, value]] : [];
    }),
  );
}
