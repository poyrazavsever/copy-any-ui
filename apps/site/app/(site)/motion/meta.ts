import type { Metadata } from "next";
import { TOPICS } from "./topics";

/** The title and description of a topic's index page. */
export function topicMetadata(key: string): Metadata {
  const topic = TOPICS.find((t) => t.key === key);
  const name = topic?.name ?? key;
  const count = topic?.items.filter((i) => !i.anti).length ?? 0;
  return {
    title: `${name} motion`,
    description: `${count} ${name.toLowerCase()} motion recipes for shadcn/ui, each one live, tuned to the design you apply.`,
    alternates: { canonical: `/motion/${key}` },
  };
}

/** generateMetadata for one demo page: its own title and hint. */
export function patternMetadata(key: string) {
  return async ({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> => {
    const { slug } = await params;
    const topic = TOPICS.find((t) => t.key === key);
    const item = topic?.items.find((i) => i.slug === slug);
    if (!item) return {};
    return {
      title: `${item.title} · ${topic?.name} motion`,
      description: item.hint,
      alternates: { canonical: `/motion/${key}/${slug}` },
    };
  };
}
