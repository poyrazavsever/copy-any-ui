import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd } from "@/lib/seo";
import { TOPICS } from "./topics";

/** Where a demo page sits, for search engines. */
export function PatternLd({ topic, slug }: { topic: string; slug: string }) {
  const t = TOPICS.find((x) => x.key === topic);
  const item = t?.items.find((i) => i.slug === slug);
  if (!t || !item) return null;
  return (
    <JsonLd
      graph={[
        breadcrumbLd([
          ["Motion", "/motion"],
          [t.name, `/motion/${topic}`],
          [item.title, `/motion/${topic}/${slug}`],
        ]),
      ]}
    />
  );
}
