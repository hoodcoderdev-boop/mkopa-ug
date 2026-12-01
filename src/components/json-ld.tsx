/**
 * Renders schema.org JSON-LD. Content is our own data, but `</script>` inside any
 * string would break out of the tag, so `<` is escaped.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
