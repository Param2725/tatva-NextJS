/** Structured data for search engines. It is not visible on the page. */
export function JsonLd({ data }: { data: object | object[] }) {
  // Escaping "<" stops saved text from closing the script tag early.
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
