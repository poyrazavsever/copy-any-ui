import { blockItem, blockRegistry } from "@/lib/block-files";
import { blocks } from "@/lib/seo";

/** The blocks as a shadcn registry: /r/registry.json lists them, /r/<slug>.json is one with its code. */
export function generateStaticParams() {
  return [{ file: "registry.json" }, ...blocks.map((b) => ({ file: `${b.slug}.json` }))];
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const name = file.replace(/\.json$/, "");
  if (file === "registry.json") return Response.json(blockRegistry());
  const item = file.endsWith(".json") && blocks.some((b) => b.slug === name) && blockItem(name);
  return item ? Response.json(item) : Response.json({ error: "No such block" }, { status: 404 });
}
