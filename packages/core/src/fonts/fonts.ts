import type { ResolvedDesign } from "../resolve.js";
import { CATALOG } from "./catalog.js";

export type FontCategory = "sans" | "serif" | "mono";
export type FontRole = "sans" | "heading" | "mono";

export interface CatalogFont {
  family: string;
  /** Fontsource package id, as in `@fontsource/<id>`. */
  id: string;
  category: FontCategory | "display" | "handwriting";
  variable: boolean;
  google: boolean;
  weights: number[];
}

export interface FontChoice {
  role: FontRole;
  /** The family the design asked for, or undefined when it named none. */
  requested: string | undefined;
  /**
   * - `exact`: the requested font is openly licensed and used as is.
   * - `substitute`: a proprietary font replaced with a close open one.
   * - `fallback`: an unknown font replaced with a neutral open one of the same kind.
   * - `system`: the design asks for the platform font, or for nothing; nothing is loaded.
   */
  match: "exact" | "substitute" | "fallback" | "system";
  /** The open font that will be loaded; undefined for `system`. */
  font: CatalogFont | undefined;
  /** The weights the design uses for this role, snapped to what the font has. */
  weights: number[];
  /** CSS `font-family` value, with fallbacks. */
  stack: string;
  /** The typography token the role was read from. */
  token: string | undefined;
}

export interface FontPlan {
  sans: FontChoice;
  heading: FontChoice;
  mono: FontChoice;
}

const CATEGORY: Record<string, CatalogFont["category"]> = {
  s: "sans",
  r: "serif",
  d: "display",
  h: "handwriting",
  m: "mono",
};

let catalog: Map<string, CatalogFont> | undefined;

/** Openly licensed fonts by lower-case family name, from Fontsource. */
export function fontCatalog(): Map<string, CatalogFont> {
  if (catalog) return catalog;
  catalog = new Map();
  for (const line of CATALOG.split("\n")) {
    const [family = "", id = "", cat = "s", variable, google, weights = ""] = line.split("|");
    catalog.set(family.toLowerCase(), {
      family,
      id,
      category: CATEGORY[cat] ?? "sans",
      variable: variable === "v",
      google: google === "g",
      weights: weights.split(",").map(Number),
    });
  }
  return catalog;
}

/**
 * Proprietary or platform fonts and the open font closest to each in shape and feel.
 * Keys are lower case with spaces, dashes and quotes removed (see `substituteFor`).
 */
const SUBSTITUTES: Record<string, string> = {
  // Neo-grotesques and grotesques
  helvetica: "Inter",
  helveticaneue: "Inter",
  arial: "Inter",
  sfpro: "Inter",
  sfprodisplay: "Inter",
  sfprotext: "Inter",
  applesystem: "Inter",
  segoeui: "Inter",
  sohne: "Inter",
  söhne: "Inter",
  graphik: "Inter",
  neuehaasgrotesk: "Inter",
  neuehaasunica: "Inter",
  suisseintl: "Inter",
  aktivgrotesk: "Inter",
  gtamerica: "Inter",
  akkurat: "Inter",
  untitledsans: "Inter",
  twklausanne: "Inter",
  lausanne: "Inter",
  abcdiatype: "Inter",
  diatype: "Inter",
  saans: "Inter",
  athauss: "Inter",
  neuemontreal: "Inter",
  ppneuemontreal: "Inter",
  haas: "Inter",
  haasgroot: "Inter",
  unica: "Inter",
  gtstandard: "Inter",
  apercu: "Inter",
  roobert: "Space Grotesk",
  roobertpro: "Space Grotesk",
  gtplanar: "Space Grotesk",
  // Geometric and humanist sans
  circular: "DM Sans",
  circularstd: "DM Sans",
  airbnbcereal: "DM Sans",
  euclidcirculara: "DM Sans",
  euclidcircularb: "DM Sans",
  cerebrisans: "DM Sans",
  avenir: "Nunito Sans",
  avenirnext: "Nunito Sans",
  gotham: "Montserrat",
  proximanova: "Montserrat",
  futura: "Jost",
  futurapt: "Jost",
  gtwalsheim: "Plus Jakarta Sans",
  gilroy: "Plus Jakarta Sans",
  averta: "Plus Jakarta Sans",
  avertacy: "Plus Jakarta Sans",
  sofiapro: "Outfit",
  satoshi: "Manrope",
  generalsans: "Manrope",
  ppmori: "Manrope",
  aeonik: "Manrope",
  garnett: "Manrope",
  productsans: "Google Sans",
  // Serifs
  georgia: "Source Serif 4",
  times: "Source Serif 4",
  timesnewroman: "Source Serif 4",
  tiempos: "Source Serif 4",
  tiempostext: "Source Serif 4",
  tiemposheadline: "Fraunces",
  lyon: "Source Serif 4",
  publico: "Source Serif 4",
  signifier: "Source Serif 4",
  freighttext: "Source Serif 4",
  canela: "Fraunces",
  gtsectra: "Fraunces",
  editorialnew: "Instrument Serif",
  ppeditorialnew: "Instrument Serif",
  // Monospace
  sfmono: "JetBrains Mono",
  sfmonoregular: "JetBrains Mono",
  menlo: "JetBrains Mono",
  monaco: "JetBrains Mono",
  consolas: "JetBrains Mono",
  berkeleymono: "JetBrains Mono",
  sohnemono: "JetBrains Mono",
  gtamericamono: "JetBrains Mono",
  courier: "JetBrains Mono",
  couriernew: "JetBrains Mono",
};

const GENERIC = new Set([
  "system-ui",
  "-apple-system",
  "blinkmacsystemfont",
  "ui-sans-serif",
  "ui-serif",
  "ui-monospace",
  "ui-rounded",
  "sans-serif",
  "serif",
  "monospace",
  "cursive",
  "fantasy",
  "inherit",
  "initial",
]);

const NEUTRAL: Record<FontCategory, string> = {
  sans: "Inter",
  serif: "Source Serif 4",
  mono: "JetBrains Mono",
};

const FALLBACK_STACK: Record<FontCategory, string> = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  serif: "ui-serif, Georgia, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

/** The substitute for a font name, trying it without suffixes such as "VF" or "Pro". */
function substituteFor(name: string): string | undefined {
  let key = name.toLowerCase().replace(/[\s_'"-]+/g, "");
  for (let i = 0; i < 3; i++) {
    const found = SUBSTITUTES[key];
    if (found) return found;
    const shorter = key.replace(
      /(variable|vf|var|std|web|pro|display|disp|text|latin|regular|reg|book|medium|bold|light|\d+)$/,
      "",
    );
    if (shorter === key) return undefined;
    key = shorter;
  }
  return undefined;
}

/** Split a CSS font-family list into names, dropping quotes. */
export function parseStack(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function categoryOf(stack: string[], hint: FontCategory): FontCategory {
  const all = stack.join(" ").toLowerCase();
  if (/mono|code|consolas|menlo|courier/.test(all)) return "mono";
  if (stack.some((s) => s.toLowerCase() === "serif" || s.toLowerCase() === "ui-serif"))
    return "serif";
  if (/\bserif\b/.test(all) && !/sans/.test(all)) return "serif";
  return hint;
}

/** Choose the open font for a CSS font-family list. */
export function matchFont(
  value: string | undefined,
  role: FontRole,
): Omit<FontChoice, "weights" | "token"> {
  const hint: FontCategory = role === "mono" ? "mono" : "sans";
  const stack = value ? parseStack(value) : [];
  const category = categoryOf(stack, hint);
  const fonts = fontCatalog();
  const requested = stack.find((s) => !GENERIC.has(s.toLowerCase()));
  const choice = (font: CatalogFont, match: FontChoice["match"]) => ({
    role,
    requested,
    match,
    font,
    stack: `${quote(font.family)}, ${FALLBACK_STACK[font.category === "serif" || font.category === "mono" ? font.category : category]}`,
  });

  for (const name of stack) {
    const lower = name.toLowerCase();
    if (GENERIC.has(lower)) {
      // The design names the platform font before any real one: respect that.
      if (name === stack[0]) {
        return {
          role,
          requested: undefined,
          match: "system",
          font: undefined,
          stack: FALLBACK_STACK[category],
        };
      }
      break;
    }
    const exact = fonts.get(lower) ?? fonts.get(lower.replace(/\s+(variable|vf)$/, ""));
    // A later name in the design's own stack counts as a stand-in for the font it asked for.
    if (exact) return choice(exact, name === requested ? "exact" : "substitute");
    const substitute = substituteFor(name);
    const font = substitute ? fonts.get(substitute.toLowerCase()) : undefined;
    if (font) return choice(font, "substitute");
  }

  if (!requested) {
    return {
      role,
      requested: undefined,
      match: "system",
      font: undefined,
      stack: FALLBACK_STACK[category],
    };
  }
  const neutral = fonts.get(NEUTRAL[category].toLowerCase());
  if (!neutral) throw new Error(`Font catalogue is missing ${NEUTRAL[category]}`);
  return choice(neutral, "fallback");
}

const quote = (family: string) => (/^[a-z-]+$/i.test(family) ? family : `"${family}"`);

const UI_WEIGHTS = [400, 500, 600];

const ROLE_TOKENS: Record<FontRole, RegExp> = {
  sans: /^(body|text|paragraph|base|copy|ui|label)/,
  heading: /^(display|headline|heading|title|h[1-3]\b|hero)/,
  mono: /(mono|code)/,
};

/**
 * Pick body, heading and code fonts from a design's typography tokens and map each to an
 * openly licensed font. A heading font the same as the body font is not loaded twice.
 */
export function mapFonts(design: ResolvedDesign): FontPlan {
  const tokens = [...design.system.typography].map(([name, t]) => ({
    name,
    key: name.toLowerCase(),
    family: t.fontFamily,
    weight: t.fontWeight,
  }));
  const forRole = (role: FontRole) =>
    tokens.filter((t) => t.family && ROLE_TOKENS[role].test(t.key));

  const mostCommon = (list: typeof tokens) => {
    const counts = new Map<string, number>();
    for (const t of list) if (t.family) counts.set(t.family, (counts.get(t.family) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const nonMono = tokens.filter((t) => t.family && !ROLE_TOKENS.mono.test(t.key));
  const sansFamily = mostCommon(forRole("sans")) ?? mostCommon(nonMono);
  const headingFamily = mostCommon(forRole("heading")) ?? sansFamily;
  const monoFamily = mostCommon(forRole("mono"));

  const build = (role: FontRole, family: string | undefined): FontChoice => {
    const match = matchFont(family, role);
    const used = tokens.filter((t) => t.family === family);
    const wanted = [
      ...new Set(used.map((t) => t.weight).filter((w): w is number => typeof w === "number")),
    ];
    const available = match.font?.weights ?? [];
    // shadcn/ui itself uses 400, 500 and 600, so those load whatever the design lists;
    // otherwise browsers fake the bold and it looks smeared.
    const base = role === "heading" ? [] : UI_WEIGHTS;
    const weights = match.font
      ? [...new Set([...base, ...wanted].map((w) => nearest(available, w)))].sort((a, b) => a - b)
      : [];
    return { ...match, weights, token: used[0] ? `typography.${used[0].name}` : undefined };
  };

  const sans = build("sans", sansFamily);
  const heading =
    headingFamily === sansFamily
      ? { ...sans, role: "heading" as const }
      : build("heading", headingFamily);
  return { sans, heading, mono: build("mono", monoFamily) };
}

function nearest(options: number[], target: number): number {
  return options.reduce(
    (best, w) => (Math.abs(w - target) < Math.abs(best - target) ? w : best),
    options[0] ?? target,
  );
}

export type FontLoader = "fontsource" | "google" | "none";

export interface FontOutput {
  /** npm packages to install (Fontsource loader only). */
  packages: string[];
  /** `@import` lines; they must come first in the stylesheet. */
  imports: string[];
  /** The `@theme` block and heading rule. */
  css: string;
}

/**
 * Render the font part of a Tailwind v4 `globals.css`. Fontsource self-hosts the files through
 * npm, which keeps visitors' requests on your own domain; Google Fonts needs no install.
 */
export function renderFontCss(
  plan: FontPlan,
  loader: FontLoader = "fontsource",
  options: { tailwind?: boolean } = {},
): FontOutput {
  const tailwind = options.tailwind !== false;
  const choices = unique([plan.sans, plan.heading, plan.mono]);
  const packages: string[] = [];
  const imports: string[] = [];

  for (const choice of choices) {
    const font = choice.font;
    if (!font || loader === "none") continue;
    if (loader === "fontsource") {
      const pkg = font.variable ? `@fontsource-variable/${font.id}` : `@fontsource/${font.id}`;
      packages.push(pkg);
      if (font.variable) imports.push(`@import "${pkg}";`);
      else for (const w of choice.weights) imports.push(`@import "${pkg}/${w}.css";`);
    }
  }
  if (loader === "google") {
    const families = choices
      .filter((c) => c.font?.google)
      .map(
        (c) =>
          `family=${encodeURIComponent(c.font?.family ?? "").replace(/%20/g, "+")}:wght@${c.weights.join(";")}`,
      );
    if (families.length) {
      imports.push(
        `@import url("https://fonts.googleapis.com/css2?${families.join("&")}&display=swap");`,
      );
    }
  }

  // Fontsource registers variable fonts as "<Family> Variable".
  const stack = (c: FontChoice) =>
    loader === "fontsource" && c.font?.variable
      ? c.stack.replace(quote(c.font.family), `"${c.font.family} Variable"`)
      : c.stack;

  const lines = [
    `/* Fonts by drapeui. ${describe(plan.sans)}${plan.heading !== plan.sans && plan.heading.font !== plan.sans.font ? ` Headings: ${describe(plan.heading)}` : ""} */`,
    ...(tailwind
      ? [
          "@theme {",
          `  --font-sans: ${stack(plan.sans)};`,
          `  --font-heading: ${stack(plan.heading)};`,
          `  --font-mono: ${stack(plan.mono)};`,
          "}",
          "",
        ]
      : []),
    // next/font and similar loaders set these variables with a class on <html>, which
    // beats Tailwind's theme layer. One more selector than a class keeps the design's fonts.
    "html:root {",
    `  --font-sans: ${stack(plan.sans)};`,
    `  --font-heading: ${stack(plan.heading)};`,
    `  --font-mono: ${stack(plan.mono)};`,
    "}",
  ];
  if (
    plan.heading.font?.family !== plan.sans.font?.family ||
    plan.heading.match !== plan.sans.match
  ) {
    lines.push(
      "",
      ...(tailwind
        ? [
            "@layer base {",
            "  h1, h2, h3, h4 {",
            "    font-family: var(--font-heading);",
            "  }",
            "}",
          ]
        : ["h1, h2, h3, h4 {", "  font-family: var(--font-heading);", "}"]),
    );
  }
  return {
    packages: [...new Set(packages)],
    imports: [...new Set(imports)],
    css: `${lines.join("\n")}\n`,
  };
}

function unique(choices: FontChoice[]): FontChoice[] {
  const seen = new Set<string>();
  return choices.filter((c) => {
    const id = c.font?.id;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function describe(c: FontChoice): string {
  const asked = (c.requested ?? "").replace(/\*\//g, "");
  switch (c.match) {
    case "exact":
      return `${c.font?.family}.`;
    case "substitute":
      return `${c.font?.family}, an open stand-in for ${asked}.`;
    case "fallback":
      return `${c.font?.family}, since ${asked} isn't openly licensed.`;
    case "system":
      return "The platform's own font.";
  }
}
