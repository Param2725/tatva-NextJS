import { spamTrapName } from "@/lib/enquiry-fields";

/** Out of sight and out of reach for people, but filled in by many spam programs. */
export function SpamTrap() {
  return (
    <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden>
      <label>
        Leave this empty
        <input name={spamTrapName} type="text" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
