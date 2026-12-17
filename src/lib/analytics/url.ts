/** Reads an address that a browser sent. Returns null if it is not one. */
export function readUrl(value: string, base?: string) {
  return URL.canParse(value, base) ? new URL(value, base) : null;
}
