import { buttons } from "@/components/admin/styles";

type Props = {
  label: string;
  isPending: boolean;
  isDisabled?: boolean;
  notice?: { text: string; isError?: boolean };
};

/** The button of a short form, with the answer from the server beside it. */
export function FormFooter({ label, isPending, isDisabled, notice }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <button type="submit" disabled={isPending || isDisabled} className={buttons.primary}>
        {isPending ? "Saving…" : label}
      </button>
      <p aria-live="polite" className={`min-w-0 flex-1 text-sm ${notice?.isError ? "text-red-800" : "text-gray-800"}`}>
        {isPending ? "" : notice?.text}
      </p>
    </div>
  );
}
