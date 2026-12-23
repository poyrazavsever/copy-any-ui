import { styleText } from "node:util";
import { type FontChoice, KITS } from "@drapeui/core";
import type { ApplyResult } from "./apply.js";
import { installCommand } from "./install.js";

const bold = (s: string) => styleText("bold", s);
const dim = (s: string) => styleText("dim", s);
const green = (s: string) => styleText("green", s);

function fontLine(choice: FontChoice): string {
  if (!choice.font) return "system font";
  if (choice.match === "exact") return choice.font.family;
  return `${choice.font.family} ${dim(`(for ${choice.requested})`)}`;
}

export interface SummaryOptions {
  dryRun?: boolean;
  /** The CLI is about to install the missing font packages itself. */
  installing?: boolean;
}

export function summarize(r: ApplyResult, options: SummaryOptions = {}): string {
  const name = r.design.name ?? "the design";
  const lines: string[] = [];
  const changes = r.after !== r.before;
  lines.push(
    options.dryRun
      ? changes
        ? `Would drape ${bold(name)} over ${bold(r.file)}`
        : `${bold(r.file)} already wears ${bold(name)}. Nothing would change.`
      : r.written
        ? `${green("✓")} Draped ${bold(name)} over ${bold(r.file)}`
        : `${green("✓")} ${bold(r.file)} already wears ${bold(name)}. Nothing to change.`,
  );

  lines.push(`  ${dim("For    ")}  ${KITS[r.kit].label}`);

  const repairs = r.design.repairs;
  if (repairs.length > 0) {
    const kinds = [...new Set(repairs.map((x) => x.message.replace(/^[\w.-]+: /, "")))];
    lines.push(
      `  ${dim("File   ")}  fixed ${repairs.length} small ${repairs.length === 1 ? "mistake" : "mistakes"} ${dim(`(${kinds.join(", ")})`)}`,
    );
  }

  const contrast = r.adjusted === 0 ? "all pairs readable" : `${r.adjusted} adjusted for contrast`;
  lines.push(`  ${dim("Colours")}  light and dark · radius ${r.theme.radius.css} · ${contrast}`);
  const adjusted = adjustedLine(r);
  if (adjusted) lines.push(`  ${dim("         ")}${adjusted}`);
  lines.push(`  ${dim("Motion ")}  ${r.motion.preset.name} ${dim(`(${r.motion.preset.reason})`)}`);

  const fonts = [fontLine(r.fonts.sans)];
  if (r.fonts.heading.font?.family !== r.fonts.sans.font?.family)
    fonts.push(`headings ${fontLine(r.fonts.heading)}`);
  if (r.fonts.mono.font) fonts.push(`code ${fontLine(r.fonts.mono)}`);
  const loader = { fontsource: "self-hosted", google: "Google Fonts", none: "not loaded" }[
    r.fontLoader
  ];
  lines.push(`  ${dim("Fonts  ")}  ${fonts.join(" · ")} ${dim(`· ${loader}`)}`);

  const type = KITS[r.kit].tailwind ? typeLine(r) : undefined;
  if (type) lines.push(`  ${dim("Type   ")}  ${type}`);
  const parts = r.kit === "shadcn" ? componentLine(r) : undefined;
  if (parts) lines.push(`  ${dim("Parts  ")}  ${parts}`);

  const note = KITS[r.kit].note;
  if (note) lines.push("", `  ${note}`);
  if (!KITS[r.kit].tailwind && r.kit !== "css" && r.before === "") {
    lines.push("", `  Import ${bold(r.file)} after ${KITS[r.kit].label}'s own CSS.`);
  }

  if (r.fontLoader === "google" && r.missingPackages.length > 0) {
    lines.push(
      "",
      `  To self-host the fonts instead: ${bold(installCommand(r.project.root, r.missingPackages))}`,
      "  then run drapeui apply again.",
    );
  }
  if (r.fontLoader === "fontsource" && r.missingPackages.length > 0) {
    const command = bold(installCommand(r.project.root, r.missingPackages));
    if (options.dryRun) lines.push("", `  Would install the fonts: ${command}`);
    else if (!options.installing)
      lines.push("", `  Install the fonts before you build: ${command}`);
  }
  return lines.join("\n");
}

/** "body 17px · headings 700, -0.02em" */
function typeLine(r: ApplyResult): string | undefined {
  const { steps } = r.typeScale;
  const parts: string[] = [];
  if (steps.base?.size) parts.push(`body ${Number.parseFloat(steps.base.size) * 16}px`);
  const heading = Object.values(steps).find((s) => s.from === "heading" || (s.weight && s.size));
  if (heading) {
    const traits = [heading.weight, heading.letterSpacing].filter(Boolean).join(", ");
    if (traits) parts.push(`headings ${traits}`);
  }
  return parts.length ? parts.join(" · ") : undefined;
}

/** "buttons 44px, pill · cards shadow, no border · inputs 44px" */
function componentLine(r: ApplyResult): string | undefined {
  const label = { button: "buttons", input: "inputs", card: "cards", badge: "badges" } as const;
  const parts: string[] = [];
  for (const [kind, s] of Object.entries(r.components) as Array<
    [keyof typeof label, NonNullable<ApplyResult["components"]["button"]>]
  >) {
    const traits = [
      s.height && `${s.height}px`,
      s.radius === "9999px" && "pill",
      s.shadow && (s.shadow === "none" ? "flat" : "shadow"),
      s.borderWidth === 0 && "no border",
      s.borderWidth && `${s.borderWidth}px border`,
      s.padding && kind === "card" && `padding ${s.padding.split(" ")[0]}`,
    ].filter(Boolean);
    if (traits.length) parts.push(`${label[kind]} ${traits.join(", ")}`);
  }
  return parts.length ? parts.join(" · ") : undefined;
}

/** "light: chart-2, chart-3 · dark: muted-foreground" */
function adjustedLine(r: ApplyResult): string | undefined {
  const modes = (["light", "dark"] as const)
    .map((mode) => {
      const names = Object.entries(r.theme[mode])
        .filter(([, v]) => typeof v === "object" && v !== null && "adjusted" in v && v.adjusted)
        .map(([k]) => k);
      return names.length ? `${mode}: ${names.join(", ")}` : undefined;
    })
    .filter(Boolean);
  return modes.length ? dim(modes.join(" · ")) : undefined;
}
