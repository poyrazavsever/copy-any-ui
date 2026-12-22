import type { DesignSystemState } from "@google/design.md/linter";
import {
  bestText,
  black,
  contrast,
  ensureContrast,
  mix,
  type Oklch,
  parseHex,
  toCss,
  toGamut,
  white,
} from "../color.js";
import { CHART_HINT, NAMES, normalizeName, OPPOSITE_NAMES } from "./names.js";

export type Mode = "light" | "dark";

/** The colour variables of a shadcn/ui theme (Tailwind v4, `globals.css`). */
export const SHADCN_COLOR_VARS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
] as const;

export type ShadcnColorVar = (typeof SHADCN_COLOR_VARS)[number];

/** Where a value came from, so the CLI can explain every line it writes. */
export type Source =
  { kind: "token"; token: string } | { kind: "derived"; from: string } | { kind: "default" };

export interface ThemeEntry {
  color: Oklch;
  css: string;
  source: Source;
  /** Set when the value was changed to meet a contrast minimum. */
  adjusted?: { before: string; against: string; ratio: number; min: number };
}

export type ModeTheme = Record<ShadcnColorVar, ThemeEntry>;

export interface ShadcnTheme {
  name: string | undefined;
  /** The mode the DESIGN.md itself describes; the other one is derived. */
  base: Mode;
  light: ModeTheme;
  dark: ModeTheme;
  radius: { css: string; source: Source };
}

/** Contrast minimums (WCAG 2.2 AA): text 4.5:1, focus rings and chart marks 3:1. */
const TEXT = 4.5;
const GRAPHIC = 3;
/** Past this a field's edge reads as a heavy frame, which a design can still ask for per component. */
const FIELD_LINE_MAX = 7;

/** Lightness targets for a derived mode, close to shadcn's own neutral theme. */
const TARGETS: Record<Mode, Record<string, number>> = {
  light: {
    background: 0.99,
    foreground: 0.18,
    card: 1,
    secondary: 0.965,
    muted: 0.965,
    accent: 0.955,
    mutedForeground: 0.52,
    border: 0.915,
    input: 0.9,
    sidebar: 0.98,
  },
  dark: {
    background: 0.16,
    foreground: 0.97,
    card: 0.205,
    secondary: 0.27,
    muted: 0.27,
    accent: 0.285,
    mutedForeground: 0.72,
    border: 0.3,
    input: 0.33,
    sidebar: 0.2,
  },
};

const DEFAULT_DESTRUCTIVE: Record<Mode, Oklch> = {
  light: { l: 0.577, c: 0.245, h: 27.325, alpha: 1 },
  dark: { l: 0.704, c: 0.191, h: 22.216, alpha: 1 },
};

interface Token {
  path: string;
  color: Oklch;
}

/**
 * Map a resolved DESIGN.md onto the shadcn/ui theme variables, for both light and dark mode.
 *
 * Every variable is taken from a token when the design names one, derived from the design's
 * own colours when it doesn't, and nudged in lightness only where needed to meet WCAG AA.
 */
export function mapToShadcn(system: DesignSystemState): ShadcnTheme {
  const tokens = collectColors(system);
  const background = pick(tokens, NAMES.background);
  const foreground = pick(tokens, NAMES.foreground);
  const base: Mode = background
    ? background.color.l < 0.5
      ? "dark"
      : "light"
    : foreground && foreground.color.l > 0.6
      ? "dark"
      : "light";
  const other: Mode = base === "light" ? "dark" : "light";

  const baseTheme = buildBase(tokens, base);
  const otherTheme = buildOpposite(tokens, baseTheme, other);

  return {
    name: system.name,
    base,
    light: base === "light" ? baseTheme : otherTheme,
    dark: base === "dark" ? baseTheme : otherTheme,
    radius: mapRadius(system),
  };
}

class Builder {
  readonly entries = {} as Record<ShadcnColorVar, ThemeEntry>;

  constructor(readonly mode: Mode) {}

  set(name: ShadcnColorVar, color: Oklch, source: Source): Oklch {
    const value = toGamut(color);
    this.entries[name] = { color: value, css: toCss(value), source };
    return value;
  }

  from(name: ShadcnColorVar, token: Token | undefined, fallback: () => [Oklch, Source]): Oklch {
    if (token) return this.set(name, token.color, { kind: "token", token: token.path });
    const [color, source] = fallback();
    return this.set(name, color, source);
  }

  copy(name: ShadcnColorVar, of: ShadcnColorVar): Oklch {
    const entry = this.get(of);
    this.entries[name] = { ...entry };
    return entry.color;
  }

  get(name: ShadcnColorVar): ThemeEntry {
    const entry = this.entries[name];
    if (!entry) throw new Error(`Theme variable ${name} used before it was set`);
    return entry;
  }

  /** Make `name` readable against every variable in `against`, keeping its hue. */
  fix(name: ShadcnColorVar, against: ShadcnColorVar[], min: number): Oklch {
    const entry = this.get(name);
    let color = entry.color;
    for (let pass = 0; pass < 2; pass++) {
      for (const bg of against) color = ensureContrast(color, this.get(bg).color, min);
    }
    if (color === entry.color) return color;
    const worst = against
      .map((bg) => ({ bg, ratio: contrast(entry.color, this.get(bg).color) }))
      .sort((a, b) => a.ratio - b.ratio)[0];
    this.entries[name] = {
      color,
      css: toCss(color),
      source: entry.source,
      adjusted: {
        before: entry.css,
        against: worst?.bg ?? against[0] ?? "background",
        ratio: round(worst?.ratio ?? 0),
        min,
      },
    };
    return color;
  }

  done(): ModeTheme {
    for (const name of SHADCN_COLOR_VARS) this.get(name);
    return this.entries;
  }
}

function buildBase(tokens: Map<string, Token>, mode: Mode): ModeTheme {
  const t = new Builder(mode);
  const derived = (from: string): Source => ({ kind: "derived", from });
  const neutral = (l: number): Oklch => ({ l, c: 0, h: 0, alpha: 1 });

  const bg = t.from("background", pick(tokens, NAMES.background), () => [
    neutral(TARGETS[mode].background as number),
    { kind: "default" },
  ]);
  const surface = (c: Oklch) => contrast(c, bg) < 1.5;
  const text = (c: Oklch) => contrast(c, bg) >= 3;
  const line = (c: Oklch) => contrast(c, bg) > 1.02 && contrast(c, bg) < 3;

  const fg = t.from("foreground", pick(tokens, NAMES.foreground, text), () => [
    bestText(bg, [neutral(0.145), neutral(0.985)]),
    { kind: "default" },
  ]);
  t.fix("foreground", ["background"], TEXT);

  t.from("card", pick(tokens, NAMES.card, surface), () => [bg, derived("background")]);
  t.from("popover", pick(tokens, NAMES.popover, surface), () => [
    t.get("card").color,
    derived("card"),
  ]);
  t.copy("card-foreground", "foreground");
  t.copy("popover-foreground", "foreground");
  t.fix("card-foreground", ["card"], TEXT);
  t.fix("popover-foreground", ["popover"], TEXT);

  const primary = t.from("primary", pick(tokens, NAMES.primary), () => [
    t.get("foreground").color,
    derived("foreground"),
  ]);
  t.from("primary-foreground", pick(tokens, NAMES.primaryForeground), () => [
    bestText(primary, [white, black, bg, fg]),
    derived("primary"),
  ]);
  t.fix("primary-foreground", ["primary"], TEXT);

  const soft = (amount: number) => mix(bg, fg, amount);
  t.from("secondary", pick(tokens, NAMES.secondary, surface), () => [
    soft(0.05),
    derived("background and foreground"),
  ]);
  t.from("secondary-foreground", pick(tokens, NAMES.secondaryForeground), () => [
    fg,
    derived("foreground"),
  ]);
  t.fix("secondary-foreground", ["secondary"], TEXT);

  t.from("muted", pick(tokens, NAMES.muted, surface), () => [
    t.get("secondary").color,
    derived("secondary"),
  ]);
  t.from("muted-foreground", pick(tokens, NAMES.mutedForeground, text), () => [
    mix(fg, bg, 0.45),
    derived("foreground and background"),
  ]);
  t.fix("muted-foreground", ["background", "muted", "card"], TEXT);

  t.from("accent", pick(tokens, NAMES.accent, surface), () => [
    t.get("secondary").color,
    derived("secondary"),
  ]);
  t.copy("accent-foreground", "foreground");
  t.fix("accent-foreground", ["accent"], TEXT);

  t.from("destructive", pick(tokens, NAMES.destructive), () => [
    DEFAULT_DESTRUCTIVE[mode],
    { kind: "default" },
  ]);
  t.fix("destructive", ["background"], TEXT);

  t.from("border", pick(tokens, NAMES.border, line), () => [
    soft(0.12),
    derived("background and foreground"),
  ]);
  // A field's edge is how people find it, so unlike other lines it may be 3:1 or stronger.
  const fieldLine = (c: Oklch) => contrast(c, bg) > 1.02 && contrast(c, bg) < FIELD_LINE_MAX;
  t.from("input", pick(tokens, NAMES.input, fieldLine), () => [
    t.get("border").color,
    derived("border"),
  ]);
  t.from("ring", pick(tokens, NAMES.ring), () => [primary, derived("primary")]);
  t.fix("ring", ["background"], GRAPHIC);

  setCharts(t, tokens, primary);

  t.from("sidebar", pick(tokens, NAMES.sidebar, surface), () =>
    mode === "light"
      ? [soft(0.02), derived("background and foreground")]
      : [t.get("card").color, derived("card")],
  );
  setSidebarRest(t);
  return t.done();
}

function buildOpposite(tokens: Map<string, Token>, base: ModeTheme, mode: Mode): ModeTheme {
  const t = new Builder(mode);
  const target = TARGETS[mode];
  const names = OPPOSITE_NAMES[mode];
  const from = (name: ShadcnColorVar): Source => ({
    kind: "derived",
    from: `${mode === "dark" ? "light" : "dark"} ${name}`,
  });
  /** The base colour moved to this mode's lightness, with its hue and a little of its chroma. */
  const tone = (name: ShadcnColorVar, l: number, maxChroma = 0.03): [Oklch, Source] => {
    const color = base[name].color;
    return [toGamut({ l, c: Math.min(color.c, maxChroma), h: color.h, alpha: 1 }), from(name)];
  };
  const isMode = (c: Oklch) => (mode === "dark" ? c.l < 0.4 : c.l > 0.8);

  const bg = t.from("background", pick(tokens, names.background, isMode), () =>
    tone("background", target.background as number, 0.02),
  );
  t.from(
    "foreground",
    pick(tokens, names.foreground, (c) => contrast(c, bg) >= 3),
    () => tone("foreground", target.foreground as number, 0.02),
  );
  t.fix("foreground", ["background"], TEXT);

  t.from(
    "card",
    pick(tokens, names.card, (c) => contrast(c, bg) < 1.5),
    () => tone("card", target.card as number, 0.02),
  );
  t.from("popover", undefined, () => tone("popover", target.card as number, 0.02));
  t.copy("card-foreground", "foreground");
  t.copy("popover-foreground", "foreground");
  t.fix("card-foreground", ["card"], TEXT);
  t.fix("popover-foreground", ["popover"], TEXT);

  // A design can name its own primary for this mode (`primary-dark`); otherwise the base one is
  // kept and only nudged if it disappears into the background.
  const ownPrimary = pick(tokens, names.primary);
  t.from("primary", ownPrimary, () => [base.primary.color, from("primary")]);
  const primary = t.fix("primary", ["background"], GRAPHIC);
  t.from("primary-foreground", ownPrimary && pick(tokens, names.primaryForeground), () => [
    bestText(primary, [white, black, bg]),
    from("primary-foreground"),
  ]);
  t.fix("primary-foreground", ["primary"], TEXT);
  /** Base colours that were the primary follow this mode's primary. */
  const wasPrimary = (name: ShadcnColorVar) => ownPrimary && base[name].css === base.primary.css;

  // Quiet surfaces keep the other mode's hue, unless this mode's own background is clearly
  // another colour: a cool grey card on an aubergine page looks like a mistake.
  const ownBackground = t.get("background").source.kind === "token" && bg.c > 0.03;
  const clashes = (c: Oklch) => Math.abs(((c.h - bg.h + 540) % 360) - 180) > 45;
  const quiet = (name: ShadcnColorVar, amount: number, maxChroma?: number): [Oklch, Source] =>
    ownBackground && clashes(base[name].color)
      ? [
          mix(bg, t.get("foreground").color, amount),
          { kind: "derived", from: "background and foreground" },
        ]
      : tone(name, target[name] as number, maxChroma);
  t.from("secondary", undefined, () => quiet("secondary", 0.1));
  t.copy("secondary-foreground", "foreground");
  t.fix("secondary-foreground", ["secondary"], TEXT);
  t.from("muted", undefined, () => quiet("muted", 0.1));
  t.from(
    "muted-foreground",
    pick(tokens, names.mutedForeground, (c) => contrast(c, bg) >= 3),
    () => tone("muted-foreground", target.mutedForeground as number),
  );
  t.fix("muted-foreground", ["background", "muted", "card"], TEXT);
  t.from("accent", undefined, () => quiet("accent", 0.13, 0.05));
  t.copy("accent-foreground", "foreground");
  t.fix("accent-foreground", ["accent"], TEXT);

  t.from("destructive", pick(tokens, names.destructive), () => [
    base.destructive.color,
    from("destructive"),
  ]);
  t.fix("destructive", ["background"], TEXT);

  t.from(
    "border",
    pick(tokens, names.border, (c) => contrast(c, bg) > 1.02 && contrast(c, bg) < 3),
    () => tone("border", target.border as number, 0.02),
  );
  t.from(
    "input",
    pick(tokens, names.input, (c) => contrast(c, bg) > 1.02 && contrast(c, bg) < FIELD_LINE_MAX),
    () => tone("input", target.input as number, 0.02),
  );
  if (wasPrimary("ring")) t.copy("ring", "primary");
  else t.set("ring", base.ring.color, from("ring"));
  t.fix("ring", ["background"], GRAPHIC);

  for (const n of [1, 2, 3, 4, 5] as const) {
    if (wasPrimary(`chart-${n}`)) t.copy(`chart-${n}`, "primary");
    else t.set(`chart-${n}`, base[`chart-${n}`].color, from(`chart-${n}`));
    t.fix(`chart-${n}`, ["background"], GRAPHIC);
  }

  t.from("sidebar", undefined, () => tone("sidebar", target.sidebar as number, 0.02));
  setSidebarRest(t);
  return t.done();
}

function setSidebarRest(t: Builder) {
  t.copy("sidebar-foreground", "foreground");
  t.fix("sidebar-foreground", ["sidebar"], TEXT);
  t.copy("sidebar-primary", "primary");
  t.copy("sidebar-primary-foreground", "primary-foreground");
  t.copy("sidebar-accent", "accent");
  t.copy("sidebar-accent-foreground", "accent-foreground");
  t.copy("sidebar-border", "border");
  t.copy("sidebar-ring", "ring");
}

/** Chart series: named chart tokens, then distinct brand and status colours, then hue steps. */
function setCharts(t: Builder, tokens: Map<string, Token>, primary: Oklch) {
  const chosen: Array<[Oklch, Source]> = [];
  const distinct = (c: Oklch) =>
    c.c > 0.04 &&
    chosen.every(
      ([o]) => Math.abs(((c.h - o.h + 540) % 360) - 180) > 25 || Math.abs(c.l - o.l) > 0.2,
    );

  for (const n of [1, 2, 3, 4, 5]) {
    const token = tokens.get(`chart-${n}`);
    if (token) chosen.push([token.color, { kind: "token", token: token.path }]);
  }
  if (chosen.length === 0) {
    const primaryToken = pick(tokens, NAMES.primary);
    chosen.push([
      primary,
      primaryToken
        ? { kind: "token", token: primaryToken.path }
        : { kind: "derived", from: "primary" },
    ]);
    for (const [name, token] of tokens) {
      if (chosen.length >= 5) break;
      if (CHART_HINT.test(name) && distinct(token.color)) {
        chosen.push([token.color, { kind: "token", token: token.path }]);
      }
    }
  }
  const seed = { l: clampL(primary.l), c: Math.max(primary.c, 0.12), h: primary.h, alpha: 1 };
  for (let step = 1; chosen.length < 5 && step < 12; step++) {
    const candidate = toGamut({ ...seed, h: (seed.h + step * 72) % 360 });
    if (distinct(candidate) || step >= 5) {
      chosen.push([candidate, { kind: "derived", from: "primary hue" }]);
    }
  }
  chosen.slice(0, 5).forEach(([color, source], i) => {
    const name = `chart-${i + 1}` as ShadcnColorVar;
    t.set(name, color, source);
    t.fix(name, ["background"], GRAPHIC);
  });
}

const clampL = (l: number) => Math.min(0.75, Math.max(0.5, l));

function mapRadius(system: DesignSystemState): ShadcnTheme["radius"] {
  const px = (value: unknown): number | undefined => {
    if (!value || typeof value !== "object" || (value as { type?: string }).type !== "dimension") {
      return undefined;
    }
    const dim = value as { value: number; unit: string };
    if (dim.unit === "px") return dim.value;
    if (dim.unit === "rem" || dim.unit === "em") return dim.value * 16;
    return undefined;
  };
  // shadcn rounds buttons and inputs at radius - 2px, small parts at -4px, cards at +4px.
  const candidates: Array<[string, unknown, number]> = [];
  for (const name of ["button-primary", "button"]) {
    candidates.push([
      `components.${name}.rounded`,
      system.components.get(name)?.properties.get("rounded"),
      2,
    ]);
  }
  for (const [name, offset] of [
    ["md", 2],
    ["DEFAULT", 2],
    ["default", 2],
    ["base", 2],
    ["lg", 0],
    ["sm", 4],
  ] as const) {
    candidates.push([`rounded.${name}`, system.rounded.get(name), offset]);
  }
  for (const [token, value, offset] of candidates) {
    const size = px(value);
    // Pills (999px, 9999px) describe a shape, not the base radius; cards would turn into capsules.
    if (size === undefined || size >= 48) continue;
    return { css: `${round((size + offset) / 16, 4)}rem`, source: { kind: "token", token } };
  }
  return { css: "0.625rem", source: { kind: "default" } };
}

function collectColors(system: DesignSystemState): Map<string, Token> {
  const tokens = new Map<string, Token>();
  for (const [name, value] of system.colors) {
    const key = normalizeName(name);
    if (tokens.has(key)) continue;
    tokens.set(key, { path: `colors.${name}`, color: parseHex(value.hex) });
  }
  return tokens;
}

function pick(
  tokens: Map<string, Token>,
  names: readonly string[],
  accept: (color: Oklch) => boolean = () => true,
): Token | undefined {
  for (const name of names) {
    const token = tokens.get(name);
    if (token && accept(token.color)) return token;
  }
  return undefined;
}

const round = (v: number, digits = 2) => Number(v.toFixed(digits));
