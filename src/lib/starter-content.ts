import { PHASE_PRODUCTION_BUILD } from "next/constants";

/**
 * Without a database, development and builds use the starter content.
 * A running production server must have one: showing starter content there
 * would silently hide every change made in admin.
 */
export function canUseStarterContent() {
  return (
    !process.env.MONGODB_URI &&
    (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD)
  );
}
