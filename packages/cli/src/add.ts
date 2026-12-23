import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { CliError } from "./errors.js";

/** Where the blocks come from. DRAPEUI_REGISTRY points it at another copy of the site. */
const REGISTRY = "https://drapeui.com";

export interface BlockCredit {
  what: string;
  source: string;
  licence: string;
  author?: string;
  ref?: string;
}

/** A block as the site serves it: a shadcn registry item with drapeui's own details in `meta`. */
export interface BlockItem {
  name: string;
  title: string;
  dependencies: string[];
  files: { target: string; content: string }[];
  meta: {
    component: string;
    page: string;
    reference?: string;
    pictures: { url: string; folder: string; files: string[] }[];
    credits: BlockCredit[];
  };
}

export interface BlockSummary {
  name: string;
  title: string;
  description: string;
  categories: string[];
}

export interface AddOptions {
  cwd: string;
  write?: boolean;
  /** Replace files that are already there. */
  force?: boolean;
  registry?: string;
}

export interface AddResult {
  block: BlockItem;
  root: string;
  /** Written, or to be written, relative to the project. */
  code: string[];
  pictures: string[];
  /** Packages the block needs that the project doesn't have. */
  missingPackages: string[];
  /** `import LawPage from "@/components/blocks/law";` */
  importLine: string;
  isNext: boolean;
}

const registryUrl = (registry?: string) =>
  (registry ?? process.env.DRAPEUI_REGISTRY ?? REGISTRY).replace(/\/+$/, "");

async function get(url: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new CliError(`Couldn't reach ${new URL(url).host}. Check your connection and try again.`);
  }
  return res;
}

/** Every block on offer. */
export async function listBlocks(registry?: string): Promise<BlockSummary[]> {
  const res = await get(`${registryUrl(registry)}/r/registry.json`);
  if (!res.ok) throw new CliError(`The list of blocks answered with ${res.status}.`);
  return ((await res.json()) as { items: BlockSummary[] }).items;
}

/** Copy a block's code and pictures into a project. */
export async function add(name: string, options: AddOptions): Promise<AddResult> {
  const slug = name.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) throw new CliError(`"${name}" isn't the name of a block.`);
  const registry = registryUrl(options.registry);
  const root = resolve(options.cwd);
  const pkg = await readJson(join(root, "package.json"));
  if (!pkg) {
    throw new CliError(`There's no package.json in ${root}. Run drapeui from your project folder.`);
  }

  const res = await get(`${registry}/r/${slug}.json`);
  if (res.status === 404) throw new CliError(await unknownBlock(slug, registry));
  if (!res.ok) throw new CliError(`${slug} couldn't be loaded: the site answered ${res.status}.`);
  const block = (await res.json()) as BlockItem;

  const { folder, alias } = await componentsFolder(root);
  const publicUrl = (p: { folder: string }) => `/${p.folder}/`;

  const code = block.files.map((file) => ({
    path: file.target.replace(/^components\//, `${folder}/`),
    // The code points to the pictures on the site; here they come from the project's public folder.
    content: block.meta.pictures.reduce(
      (text, p) => text.replaceAll(p.url, publicUrl(p)),
      file.content,
    ),
  }));
  const pictures = block.meta.pictures.flatMap((p) =>
    p.files.map((file) => ({
      path: `public${publicUrl(p)}${file}`,
      url: `${registry}${new URL(p.url).pathname}${file}`,
    })),
  );

  for (const { path } of [...code, ...pictures]) {
    if (!join(root, path).startsWith(root + sep)) {
      throw new CliError(
        `${slug} wants to write outside the project (${path}). Nothing was written.`,
      );
    }
  }
  const taken = code.filter((f) => existsSync(join(root, f.path)));
  if (taken.length > 0 && !options.force && options.write !== false) {
    throw new CliError(
      `${folder}/blocks/${slug} is already there. Add --force to replace it; your changes to it would be lost.`,
    );
  }

  if (options.write !== false) {
    // Everything is downloaded before the first file is written, so a lost connection leaves nothing half done.
    const downloads = await inParallel(pictures, 8, async ({ path, url }) => {
      const picture = await get(url);
      if (!picture.ok)
        throw new CliError(`${url} answered with ${picture.status}. Nothing was written.`);
      return { path, content: new Uint8Array(await picture.arrayBuffer()) };
    });
    for (const { path, content } of [...code, ...downloads]) {
      const file = join(root, path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, content);
    }
  }

  const installed = { ...asRecord(pkg.dependencies), ...asRecord(pkg.devDependencies) };
  return {
    block,
    root,
    code: code.map((f) => f.path),
    pictures: pictures.map((f) => f.path),
    missingPackages: block.dependencies.filter((d) => !(d in installed)),
    importLine: `import ${block.meta.component} from "${alias}/blocks/${slug}";`,
    isNext: "next" in installed,
  };
}

async function unknownBlock(slug: string, registry: string): Promise<string> {
  const names = await listBlocks(registry).then(
    (all) => all.map((b) => b.name),
    () => [],
  );
  const close = names.filter((n) => n.includes(slug) || slug.includes(n)).slice(0, 4);
  return [
    `There's no block called "${slug}".`,
    close.length > 0 ? ` Did you mean ${close.join(", ")}?` : "",
    " See them all with drapeui add --list.",
  ].join("");
}

/** The project's components folder and its import alias, from components.json or the usual places. */
async function componentsFolder(root: string): Promise<{ folder: string; alias: string }> {
  const config = await readJson(join(root, "components.json"));
  const configured = asRecord(config?.aliases).components;
  const alias =
    typeof configured === "string" && /^[@~#][\w-]*\/[\w/-]+$/.test(configured)
      ? configured
      : "@/components";
  const path = alias.slice(alias.indexOf("/") + 1);
  const inSrc =
    !existsSync(join(root, path)) &&
    (existsSync(join(root, "src", path)) || existsSync(join(root, "src/app")));
  return { folder: inSrc ? `src/${path}` : path, alias };
}

async function readJson(path: string): Promise<Record<string, unknown> | undefined> {
  if (!existsSync(path)) return undefined;
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    throw new CliError(`${path} isn't valid JSON.`);
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

async function inParallel<T, R>(items: T[], size: number, run: (item: T) => Promise<R>) {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(run))));
  }
  return results;
}
