import { styleText } from "node:util";
import {
  type FontChoice,
  KITS,
  type MotionKey,
  SHADCN_COLOR_VARS,
  type Source,
  type ThemeEntry,
} from "@drapeui/core";
import type { ApplyResult } from "./apply.js";

const dim = (s: string) => styleText("dim", s);
const bold = (s: string) => styleText("bold", s);

/** Where every value came from and what drapeui adjusted: the report behind `--explain`. */
export function explain(r: ApplyResult): string {
  const base = r.theme.base;
  const entries = SHADCN_COLOR_VARS.map((v) => [v, r.theme[base][v]] as const);
  const count = (kind: Source["kind"]) => entries.filter(([, e]) => e.source.kind === kind).length;
  const adjusted = (["light", "dark"] as const).flatMap((mode) =>
    SHADCN_COLOR_VARS.filter((v) => r.theme[mode][v].adjusted).map(
      (v) => [mode, v, r.theme[mode][v]] as const,
    ),
  );

  const lines: string[] = [bold(`How ${r.design.name ?? "the design"} became your theme`), ""];
  lines.push(
    `${label("Colours")}${count("token")} from tokens · ${count("derived")} derived · ${count("default")} defaults · ${adjusted.length} adjusted for contrast`,
    `${label("")}${dim(`${base} mode is the design's own; the other mode is built from it`)}`,
  );
  if (r.kit !== "shadcn" && r.kit !== "tailwind" && r.kit !== "css") {
    lines.push(
      `${label("")}${dim(`names below are drapeui's roles; ${KITS[r.kit].label} gets them as its own variables`)}`,
    );
  }
  for (const [v, e] of entries) {
    if (e.source.kind === "default") continue;
    lines.push(`${label("")}${pad(`--${v}`, 30)}${describe(e.source)}`);
  }
  for (const [mode, v, e] of adjusted) {
    const a = e.adjusted as NonNullable<ThemeEntry["adjusted"]>;
    lines.push(
      `${label("")}${pad(`--${v}`, 30)}${dim(`${mode}:`)} ${a.before} → ${e.css} ${dim(`(was ${a.ratio.toFixed(1)}:1 on ${a.against}, needs ${a.min}:1)`)}`,
    );
  }
  lines.push(`${label("Radius")}${r.theme.radius.css} ${dim(describe(r.theme.radius.source))}`);

  lines.push(
    "",
    `${label("Motion")}${r.motion.preset.name} preset ${dim(`(${r.motion.preset.reason})`)}`,
  );
  const fromTokens = (Object.entries(r.motion.sources) as Array<[MotionKey, Source]>).filter(
    ([, s]) => s.kind === "token",
  );
  for (const [key, s] of fromTokens) {
    lines.push(`${label("")}${pad(key, 30)}${describe(s)}`);
  }
  if (fromTokens.length === 0)
    lines.push(`${label("")}${dim("no motion tokens; all from the preset")}`);

  lines.push("");
  for (const choice of [r.fonts.sans, r.fonts.heading, r.fonts.mono]) {
    lines.push(
      `${label(choice.role === "sans" ? "Fonts" : "")}${pad(choice.role, 10)}${font(choice)}`,
    );
  }
  return lines.join("\n");
}

function describe(source: Source): string {
  if (source.kind === "token") return `from ${source.token}`;
  if (source.kind === "derived") return `derived from ${source.from}`;
  return "drapeui default";
}

function font(c: FontChoice): string {
  const from = c.token ? dim(` (${c.token})`) : "";
  switch (c.match) {
    case "exact":
      return `${c.font?.family}${from}`;
    case "substitute":
      return `${c.requested} → ${c.font?.family} ${dim("open stand-in")}${from}`;
    case "fallback":
      return `${c.requested} → ${c.font?.family} ${dim("unknown font, neutral open one")}${from}`;
    default:
      return dim("system font, nothing loaded");
  }
}

const label = (s: string) => dim(pad(s, 10));
const pad = (s: string, n: number) => (s.length >= n ? `${s} ` : s + " ".repeat(n - s.length));
