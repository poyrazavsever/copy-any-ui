"use client";

import { JsonLd } from "@/components/json-ld";
import { useBlock } from "./use-block";

const SITE = "https://drapeui.com";

/** What search engines need on a block's page, without adding anything to the block itself. */
export function BlockSeo() {
  const block = useBlock();
  if (!block) return null;
  const url = `${SITE}/blocks/${block.kind}/${block.slug}`;
  return (
    <>
      {/* Heroes and pages have an h1 of their own; a section is only a part of a page. */}
      {block.kind === "sections" && <h1 className="sr-only">{block.title}</h1>}
      <JsonLd
        graph={[
          {
            "@type": "CreativeWork",
            name: block.title,
            url,
            image: `${SITE}/og/${block.kind}/${block.slug}.jpg`,
            inLanguage: "en",
            isAccessibleForFree: true,
            isBasedOn: block.reference,
            creator: { "@type": "Organization", name: "drapeui", url: SITE },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              ["drapeui", SITE],
              ["Designs", `${SITE}/designs`],
              [block.title, url],
            ].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
          },
        ]}
      />
    </>
  );
}
