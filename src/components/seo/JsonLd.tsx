// RONIT — Concept D · Server component rendering sanitized Schema.org JSON-LD.
import type { JsonLdGraph } from '@/lib/seo/structured-data';

/** Escapes `<`, `>`, and `&` so embedded JSON-LD cannot break out of `<script>` elements. */
export function serializeJsonLd(data: JsonLdGraph): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function JsonLd({ data }: { data: JsonLdGraph | null }) {
  if (!data) {
    return null;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
