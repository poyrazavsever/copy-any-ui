import { SITE } from "@/lib/seo";

/** Everything is open, to search engines and AI crawlers alike. */
export function GET() {
  return new Response(
    [
      "User-Agent: *",
      "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
      "Allow: /",
      "",
      `Sitemap: ${SITE}/sitemap.xml`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
