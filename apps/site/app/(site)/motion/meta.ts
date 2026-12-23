import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { TOPICS } from "./topics";

/** The title and description of a topic's index page. */
export function topicMetadata(key: string): Metadata {
  const topic = TOPICS.find((t) => t.key === key);
  const name = topic?.name ?? key;
  const items = topic?.items.filter((i) => !i.anti) ?? [];
  const some = items.slice(0, 3).map((i) => i.title.toLowerCase());
  return pageMetadata({
    title: `${name} motion for React and shadcn/ui`,
    description: `${items.length} live ${name.toLowerCase()} motion demos for shadcn/ui and Tailwind, including ${some.join(", ")}. Each one respects reduced motion.`,
    path: `/motion/${key}`,
    image: "motion",
    imageAlt: "drapeui motion",
  });
}

/** generateMetadata for one demo page: its own title and hint. */
export function patternMetadata(key: string) {
  return async ({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> => {
    const { slug } = await params;
    const topic = TOPICS.find((t) => t.key === key);
    const item = topic?.items.find((i) => i.slug === slug);
    if (!topic || !item) return {};
    const long = `${item.title} · ${topic.name} motion`;
    return pageMetadata({
      // Search results cut titles off at about 60 characters, the site name included.
      title: long.length > 58 ? `${item.title} · Motion` : long,
      description: item.hint,
      path: `/motion/${key}/${slug}`,
      image: "motion",
      imageAlt: "drapeui motion",
      // The "don't do this" demos are for the guides, not for search.
      index: !item.anti,
    });
  };
}
