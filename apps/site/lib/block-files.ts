import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import credits from "./block-credits.json";
import { heroes } from "./heroes";
import { landingPages } from "./landing-pages";
import { sections } from "./sections";
import { blocks, SITE } from "./seo";

/**
 * Every block as a shadcn registry item, served at /r/<slug>.json. `drapeui add` and `shadcn add`
 * both read it. Runs only while the site is built.
 */

export interface BlockCredit {
  what: string;
  source: string;
  licence: string;
  author?: string;
  ref?: string;
}

const SOURCE = join(process.cwd(), "app/(blocks)/blocks");
const PUBLIC = join(process.cwd(), "public");

const references = new Map(
  [...heroes, ...sections, ...landingPages].map((b) => [b.slug, b.reference]),
);

/** Folders of pictures a block shows, such as `pages/law`. Mostly its own, now and then a shared one. */
const PICTURES = /\/(heroes|sections|pages)\/([a-z0-9-]+)\//g;

/** The page as a plain component: our own metadata stays behind. */
function toComponent(page: string, slug: string) {
  const code = page
    .replace(/^import \{ blockMetadata \} from "@\/lib\/seo";\n/m, "")
    .replace(/^export const metadata = blockMetadata\([^)]*\);\n+/m, "");
  if (code.includes("@/")) throw new Error(`${slug} imports from the site and can't be copied out`);
  return code;
}

export function blockItem(slug: string) {
  const block = blocks.find((b) => b.slug === slug);
  if (!block) return null;
  const dir = join(SOURCE, block.kind, slug);
  const folders = new Set<string>();
  const dependencies = new Set<string>();

  const files = readdirSync(dir)
    .sort()
    .map((name) => {
      const raw = readFileSync(join(dir, name), "utf8");
      const code = name === "page.tsx" ? toComponent(raw, slug) : raw;
      // Only real import lines: a block's own text can say `from "somewhere"` too.
      for (const [, from] of code.matchAll(/^(?:import\b.*|\}) from "([^."][^"]*)";$/gm)) {
        const pkg = from?.match(/^(@[^/]+\/)?[^/]+/)?.[0];
        if (pkg && !["react", "react-dom", "next"].includes(pkg)) dependencies.add(pkg);
      }
      const content = code.replace(PICTURES, (url, kind, folder) => {
        if (!existsSync(join(PUBLIC, kind, folder))) return url;
        folders.add(`${kind}/${folder}`);
        return SITE + url;
      });
      const path = `blocks/${slug}/${name === "page.tsx" ? "index.tsx" : name}`;
      return { path, type: "registry:component", target: `components/${path}`, content };
    });

  const index = files.find((f) => f.path.endsWith("/index.tsx"));
  const component = index?.content.match(/export default function (\w+)/)?.[1];
  if (!component) throw new Error(`${slug} has no default component`);

  const pictures = [...folders].map((folder) => ({
    /** What the code points to, and where `drapeui add` puts the files instead. */
    url: `${SITE}/${folder}/`,
    folder: `blocks/${folder.split("/")[1]}`,
    files: (readdirSync(join(PUBLIC, folder), { recursive: true, withFileTypes: true }) ?? [])
      .filter((f) => f.isFile())
      .map((f) =>
        join(f.parentPath, f.name)
          .slice(join(PUBLIC, folder).length + 1)
          .replaceAll("\\", "/"),
      )
      .sort(),
  }));

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:block",
    title: block.title,
    description: block.about,
    author: `drapeui (${SITE})`,
    dependencies: [...dependencies].sort(),
    files,
    docs: [
      `Use it: import ${component} from "@/components/blocks/${slug}".`,
      pictures.length
        ? `Its pictures load from ${SITE}. To get them into your project, add the block with: npx drapeui add ${slug}`
        : "",
    ]
      .filter(Boolean)
      .join("\n"),
    categories: [block.kind],
    meta: {
      component,
      page: SITE + block.path,
      reference: references.get(slug),
      pictures,
      credits: (credits as Record<string, BlockCredit[]>)[slug] ?? [],
    },
  };
}

/** The list at /r/registry.json: every block, without its code. */
export function blockRegistry() {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "drapeui",
    homepage: SITE,
    items: blocks.map((b) => ({
      name: b.slug,
      type: "registry:block",
      title: b.title,
      description: b.about,
      categories: [b.kind],
    })),
  };
}
