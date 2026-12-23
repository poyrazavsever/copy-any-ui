/**
 * Writing drapeui's CSS into a stylesheet: one marked region for the theme, one for font
 * imports. Re-running replaces the regions; shadcn's own theme values are removed so the
 * design's values win, while anything else in those blocks is kept.
 */

export const REGION_START = "/* drapeui:start */";
export const REGION_END = "/* drapeui:end */";
export const IMPORTS_START = "/* drapeui:imports:start */";
export const IMPORTS_END = "/* drapeui:imports:end */";

export interface DrapeCss {
  /** `@import` lines; placed with the stylesheet's other imports. */
  imports: string[];
  /** Everything else: theme, motion, fonts. */
  css: string;
  /** Custom properties drapeui sets in `:root` and `.dark` (without `--`). */
  variables: string[];
  /** Custom properties drapeui sets in `@theme` (without `--`). */
  themeVariables?: string[];
}

export interface WriteResult {
  content: string;
  /** Declarations removed from the stylesheet's own `:root` / `.dark` blocks. */
  removed: number;
  /** Whether an earlier drapeui region was replaced. */
  replaced: boolean;
}

const isTheme = (selector: string) => /^@theme\b/.test(selector);

const SLOT = "\u0000drapeui\u0000";

export function writeDrapeCss(source: string, drape: DrapeCss): WriteResult {
  let content = source.replace(/\r\n/g, "\n");

  // 1. Earlier drapeui regions: the theme region leaves a slot, old imports go.
  const previous = findRegion(content, REGION_START, REGION_END);
  if (previous) content = content.slice(0, previous.start) + SLOT + content.slice(previous.end);
  const previousImports = findRegion(content, IMPORTS_START, IMPORTS_END);
  if (previousImports) {
    content = content.slice(0, previousImports.start) + content.slice(previousImports.end);
  }

  // 2. Remove the values drapeui sets from the stylesheet's own :root and .dark blocks,
  //    keeping anything else in them. The first block touched marks where the theme goes.
  const names = new Set(drape.variables);
  const themeNames = new Set(drape.themeVariables);
  let removed = 0;
  const touched = topLevelBlocks(content)
    .filter((b) => b.selector === ":root" || b.selector === ".dark" || isTheme(b.selector))
    .map((b) => {
      const own = isTheme(b.selector) ? themeNames : names;
      const body = content.slice(b.bodyStart, b.bodyEnd);
      let count = 0;
      const kept = body.replace(
        /^[ \t]*--([\w-]+)[ \t]*:[^;{}]*;[ \t]*\n?/gm,
        (line, name: string) => {
          if (!own.has(name)) return line;
          count++;
          return "";
        },
      );
      return { ...b, kept, count };
    })
    .filter((b) => b.count > 0);
  const needsSlot = !content.includes(SLOT);
  touched.reverse().forEach((b, i) => {
    removed += b.count;
    const slot = needsSlot && i === touched.length - 1 ? SLOT : "";
    if (b.kept.trim() === "") {
      content = content.slice(0, b.start) + slot + content.slice(b.end + 1);
    } else {
      content = `${content.slice(0, b.bodyStart)}${b.kept}}${slot}${content.slice(b.end + 1)}`;
    }
  });

  // 3. Write the theme region in the slot, or at the end of the file.
  const region = `${REGION_START}\n${drape.css.trimEnd()}\n${REGION_END}`;
  if (!content.includes(SLOT)) content = `${content.trimEnd()}${SLOT}`;
  content = content.replace(SLOT, `\n\n${region}\n\n`);

  // 4. Font imports go first, before @import "tailwindcss": Tailwind inlines its own imports,
  //    and a remote @import that ends up after any rule is dropped by the browser and bundlers.
  if (drape.imports.length > 0) {
    const block = `${IMPORTS_START}\n${drape.imports.join("\n")}\n${IMPORTS_END}\n`;
    const charset = content.match(/^@charset[^;]*;\n?/)?.[0] ?? "";
    content = charset + block + content.slice(charset.length);
  }

  content = `${content
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+/, "")
    .trimEnd()}\n`;
  return { content, removed, replaced: previous !== undefined };
}

function findRegion(content: string, startMark: string, endMark: string) {
  const start = content.indexOf(startMark);
  if (start === -1) return undefined;
  const close = content.indexOf(endMark, start);
  if (close === -1) return undefined;
  let end = close + endMark.length;
  if (content[end] === "\n") end++;
  return { start, end };
}

interface Block {
  selector: string;
  start: number;
  bodyStart: number;
  bodyEnd: number;
  /** Index of the closing brace. */
  end: number;
}

/** Top-level rule blocks, skipping comments and strings. Good enough for Tailwind stylesheets. */
export function topLevelBlocks(css: string): Block[] {
  const blocks: Block[] = [];
  let depth = 0;
  let segmentStart = 0;
  let open: { selector: string; start: number; bodyStart: number } | undefined;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const close = css.indexOf("*/", i + 2);
      i = close === -1 ? css.length : close + 1;
      if (depth === 0) segmentStart = i + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const close = css.indexOf(ch, i + 1);
      i = close === -1 ? css.length : close;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) {
        const raw = css.slice(segmentStart, i);
        const lead = raw.length - raw.trimStart().length;
        open = { selector: raw.trim(), start: segmentStart + lead, bodyStart: i + 1 };
      }
      depth++;
    } else if (ch === "}") {
      depth = Math.max(0, depth - 1);
      if (depth === 0 && open) {
        blocks.push({ ...open, bodyEnd: i, end: i });
        open = undefined;
        segmentStart = i + 1;
      }
    } else if (ch === ";" && depth === 0) {
      segmentStart = i + 1;
    }
  }
  return blocks;
}
