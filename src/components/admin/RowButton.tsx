type RowButtonProps = { label: string; name: string; isPending: boolean; isDanger?: boolean; onClick: () => void };

/** A text button at the end of a row. */
export function RowButton({ label, name, isPending, isDanger, onClick }: RowButtonProps) {
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={onClick}
      aria-label={`${label} ${name}`}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 ${
        isDanger ? "text-red-700 hover:bg-red-50" : "text-blue hover:bg-blue/10"
      }`}
    >
      {label}
    </button>
  );
}
