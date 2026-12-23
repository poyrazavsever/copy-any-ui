import { TOPICS } from "@/app/(site)/motion/topics";
import { designs } from "../designs";
import { DOC_PAGES } from "../docs-nav";
import { blocks, SITE } from "../seo";
import skills from "../skills.generated.json";
import type { AgentDocument, AgentSkill } from "./types";

/** Everything site-specific about agent access lives here. */
export const AGENT_SITE = {
  url: SITE,
  host: "drapeui.com",
  name: "drapeui",
  mcpName: "com.drapeui/docs",
  version: "1.0.0",
  description: "Search and read drapeui's docs, themes, blocks and motion demos.",
  exampleQueries: [
    "find a drapeui theme that looks like a printed magazine",
    "how do I apply a DESIGN.md to a daisyUI project",
  ],
};

/** Every public page an agent may want to find: docs, themes, blocks and motion demos. */
export async function listAgentDocuments(): Promise<AgentDocument[]> {
  return [
    ...DOC_PAGES.map((p) => ({
      url: `${SITE}${p.href}`,
      title: p.title,
      description: p.search,
      text: p.description,
    })),
    ...designs.map((d) => ({
      url: `${SITE}/designs/${d.name}`,
      title: `${d.title} theme`,
      description: d.description,
      text: [d.name, d.base, d.motion.preset, d.fonts.sans, d.fonts.heading].join(" "),
    })),
    ...blocks.map((b) => ({
      url: `${SITE}${b.path}`,
      title: b.title,
      description: b.about,
      text: `${b.slug} ${b.kind}`,
    })),
    ...TOPICS.flatMap((t) =>
      t.items
        .filter((i) => !i.anti)
        .map((i) => ({
          url: `${SITE}/motion/${t.key}/${i.slug}`,
          title: i.title,
          description: i.hint,
          text: `${t.name} motion`,
        })),
    ),
  ];
}

/** The skills from the repository's skills folder, written by scripts/build-designs.mjs. */
export const AGENT_SKILLS: AgentSkill[] = skills;
