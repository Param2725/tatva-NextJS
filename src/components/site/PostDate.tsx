const format = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

/** The date a post was published. Previews of unpublished posts show today. */
export function PostDate({ date = new Date() }: { date?: Date }) {
  return <time dateTime={date.toISOString()}>{format.format(date)}</time>;
}
