import type { BlockKind } from "./block-title";
import { designs, NPM, REPO } from "./designs";
import { DOC_GROUPS } from "./docs-nav";
import facts from "./facts.generated.json";
import { blocks, SITE, SITE_DESCRIPTION } from "./seo";

const link = (name: string, path: string, about: string) => `- [${name}](${SITE}${path}): ${about}`;

const blockList = (kind: BlockKind) =>
  blocks.filter((b) => b.kind === kind).map((b) => link(b.title, b.path, b.about));

const count = (kind: BlockKind) => blocks.filter((b) => b.kind === kind).length;

const intro = [
  "# drapeui",
  "",
  `> ${SITE_DESCRIPTION}`,
  "",
  "drapeui is a free, MIT licensed command line tool and gallery. It works with shadcn/ui, Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap or plain CSS, and needs Node.js 22 or newer. Projects that use Tailwind need Tailwind CSS v4.",
  "",
  "- Apply a gallery theme: `npx drapeui apply harbor`",
  "- Apply your own file or a link: `npx drapeui apply ./DESIGN.md`",
  "- Choose the UI kit yourself: `npx drapeui apply harbor --for daisyui`",
  "- Look first, change nothing: `npx drapeui apply harbor --dry-run`",
  "- Go back: `npx drapeui undo`",
  "- Copy a block into a Next.js project: `npx drapeui add law` (`npx drapeui add --list` shows them all)",
  "",
  "It writes one marked block into the project's stylesheet and leaves component files alone.",
  "Blocks are landing pages, hero sections and sections in React and CSS modules. The last part of a block's address is its name; its code is at https://drapeui.com/r/<name>.json, a shadcn registry item.",
];

const docs = DOC_GROUPS.flatMap((g) => g.pages).map((p) => link(p.title, p.href, p.search));

/** /llms.txt: what drapeui is and where to read more, for AI assistants. See llmstxt.org. */
export function llmsIndex(demos: number, topics: number) {
  return [
    ...intro,
    "",
    "## Docs",
    "",
    ...docs,
    "",
    "## Gallery",
    "",
    link(
      "Designs",
      "/designs",
      `${count("pages")} landing pages, ${count("heroes")} hero sections, ${count("sections")} sections and ${designs.length} themes, all live`,
    ),
    link(
      "Motion",
      "/motion",
      `${facts.recipes} motion recipes, with ${demos} live demos in ${topics} topics`,
    ),
    "",
    "## Project",
    "",
    `- [GitHub](${REPO}): source code, issues and Agent Skills for coding agents`,
    `- [npm](${NPM}): the drapeui package`,
    "",
    "## For agents",
    "",
    `- Search the site: ${SITE}/.well-known/search?q={query}`,
    "- Read any page as Markdown: request its normal URL with the header `Accept: text/markdown`",
    `- [MCP server card](${SITE}/mcp/server-card): read-only \`search_site\` and \`read_page\` tools at ${SITE}/mcp, no sign-in`,
    `- [Agent Skills](${SITE}/.well-known/agent-skills/index.json)`,
    "",
    "## Optional",
    "",
    link(
      "Everything in one file",
      "/llms-full.txt",
      "the full README, every block and every theme with a description",
    ),
    "",
  ].join("\n");
}

/** /llms-full.txt: the README, every block, every theme and every motion topic in one file. */
export function llmsFull(readme: string, motion: { name: string; key: string; count: number }[]) {
  // The README opens with badges and pictures in HTML; the text starts after them.
  const text = readme
    .slice(readme.indexOf("Found a design"))
    .replace(/<[^>]+>/g, "")
    .replace(/^#/gm, "##")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return [
    ...intro,
    "",
    "## README",
    "",
    text,
    "",
    "## Docs",
    "",
    ...docs,
    "",
    "## Landing pages",
    "",
    ...blockList("pages"),
    "",
    "## Hero sections",
    "",
    ...blockList("heroes"),
    "",
    "## Sections",
    "",
    ...blockList("sections"),
    "",
    "## Themes",
    "",
    "Apply any of them with `npx drapeui apply <name>`.",
    "",
    ...designs.map((d) => link(d.name, `/designs/${d.name}`, d.description)),
    "",
    "## Motion topics",
    "",
    ...motion.map((t) => link(t.name, `/motion/${t.key}`, `${t.count} live demos`)),
    "",
  ].join("\n");
}
