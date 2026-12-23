export type BlockKind = "heroes" | "sections" | "pages";

/** The title of a block's page. On its own so client code can use it without the descriptions. */
export function blockTitle(kind: BlockKind, block: { name: string; kind?: string }) {
  if (kind === "pages") return `${block.kind} landing page`;
  const type = kind === "heroes" ? "Hero" : (block.kind ?? "");
  return block.name.toLowerCase() === type.toLowerCase()
    ? `${block.name} section`
    : `${block.name}: ${type} section`;
}
