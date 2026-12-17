/** Shared by every admin screen, so the same control always looks the same. */
const button =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

export const buttons = {
  primary: `${button} bg-blue text-white hover:bg-blue-deep`,
  secondary: `${button} border border-gray-300 bg-white text-gray-800 hover:bg-gray-100`,
  danger: `${button} bg-red-700 text-white hover:bg-red-800`,
  icon: "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-600 transition-colors duration-150 hover:bg-gray-200 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
};

export const inputClass =
  "block w-full rounded-lg border border-gray-400 bg-white px-3 py-2 text-base text-gray-900 transition-colors placeholder:text-gray-500 hover:border-gray-500 focus:border-blue focus:ring-2 focus:ring-blue/25 focus:outline-none aria-invalid:border-red-600 sm:text-sm";

export const statusLabels = { published: "Published", draft: "Draft", archived: "Archived" } as const;
export const statusDots = { published: "bg-green-600", draft: "bg-orange", archived: "bg-gray-400" } as const;
