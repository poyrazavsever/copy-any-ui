import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import {
  type ComponentPlan,
  type DarkMode,
  type DesignSource,
  detectDarkMode,
  type Finding,
  type FontLoader,
  type FontPlan,
  KITS,
  type KitId,
  loadDesign,
  type MotionTheme,
  mapComponents,
  mapFonts,
  mapMotion,
  mapToShadcn,
  mapTypeScale,
  type ResolvedDesign,
  readButtonSizes,
  renderComponentCss,
  renderFontCss,
  renderKitCss,
  renderMotionCss,
  renderTypeScaleCss,
  resolveDesign,
  SHADCN_COLOR_VARS,
  type ShadcnTheme,
  type TypeScale,
} from "@drapeui/core";
import { CliError } from "./errors.js";
import { backup, type HistoryEntry } from "./history.js";
import { findProject, type Project } from "./project.js";
import { writeDrapeCss } from "./stylesheet.js";

export interface ApplyOptions {
  cwd?: string;
  /** The UI kit to dress; worked out from the project when left out. */
  kit?: KitId;
  /** The stylesheet to write to, relative to the project. */
  css?: string;
  /** Whether dark mode follows the system (`media`) or a class or attribute (`class`). */
  dark?: "media" | "class";
  /**
   * `auto` self-hosts with Fontsource (the CLI installs the packages), and uses Google Fonts
   * only for a folder with no package.json to install into.
   */
  fonts?: FontLoader | "auto";
  /** Set to false to compute everything without touching the file. */
  write?: boolean;
  fetch?: typeof globalThis.fetch;
}

export interface ApplyResult {
  design: ResolvedDesign;
  source: DesignSource;
  project: Project;
  kit: KitId;
  /** How the theme switches to dark mode. */
  dark: DarkMode;
  /** Stylesheet path relative to the project root. */
  file: string;
  before: string;
  after: string;
  written: boolean;
  /** The backup taken before writing; undefined when nothing was written. */
  backup: HistoryEntry | undefined;
  theme: ShadcnTheme;
  motion: MotionTheme;
  fonts: FontPlan;
  typeScale: TypeScale;
  components: ComponentPlan;
  fontLoader: FontLoader;
  /** Fontsource packages the design's fonts need. */
  fontPackages: string[];
  /** Of those, the ones not in package.json yet. */
  missingPackages: string[];
  /** Theme values changed to meet contrast, across both modes. */
  adjusted: number;
  /** Declarations taken out of the stylesheet's own :root and .dark blocks. */
  removed: number;
  replaced: boolean;
}

export class InvalidDesignError extends CliError {
  constructor(
    readonly designName: string,
    readonly findings: Finding[],
  ) {
    super(`${designName} can't be applied yet.`);
  }
}

export async function apply(input: string, options: ApplyOptions = {}): Promise<ApplyResult> {
  const cwd = options.cwd ?? process.cwd();
  const project = await findProject(cwd, { kit: options.kit, css: options.css });
  const { kit } = project;
  const { tailwind } = KITS[kit];
  const loaded = await loadDesign(input, {
    cwd,
    ...(options.fetch ? { fetch: options.fetch } : {}),
  });
  const design = resolveDesign(
    loaded.content,
    loaded.source.kind === "file" ? { filePath: loaded.source.path } : {},
  );
  if (!design.valid) {
    throw new InvalidDesignError(
      design.name ?? input,
      design.findings.filter((f) => f.severity === "error"),
    );
  }

  const theme = mapToShadcn(design.system);
  const motion = mapMotion(design);
  const fonts = mapFonts(design);
  const typeScale = mapTypeScale(design);
  const components = mapComponents(design);
  const buttonSizes = project.buttonFile
    ? readButtonSizes(await readFile(project.buttonFile, "utf8"))
    : undefined;

  const fontPackages = renderFontCss(fonts, "fontsource").packages;
  const missingPackages = fontPackages.filter((p) => !project.dependencies.has(p));
  const requested = options.fonts ?? "auto";
  const fontLoader: FontLoader =
    requested === "auto"
      ? existsSync(join(project.root, "package.json"))
        ? "fontsource"
        : "google"
      : requested;
  const fontCss = renderFontCss(fonts, fontLoader, { tailwind });

  const isNew = !existsSync(project.stylesheet);
  const before = isNew ? "" : await readFile(project.stylesheet, "utf8");
  const detected = detectDarkMode(kit, before);
  const dark = options.dark ? { ...detected, media: options.dark === "media" } : detected;
  const themeCss = renderKitCss(theme, kit, dark);
  const result = writeDrapeCss(before, {
    imports: fontCss.imports,
    css: [
      themeCss.css,
      renderMotionCss(motion, { tailwind }),
      fontCss.css,
      // The type scale retunes Tailwind's text sizes; component rules aim at shadcn/ui's data-slot.
      tailwind ? renderTypeScaleCss(typeScale) : "",
      kit === "shadcn" ? renderComponentCss(components, { buttonSizes }) : "",
    ]
      .filter(Boolean)
      .join("\n"),
    variables: themeCss.variables,
    themeVariables: themeCss.themeVariables,
  });

  const written = options.write !== false && result.content !== before;
  let saved: HistoryEntry | undefined;
  if (written) {
    if (isNew) {
      await mkdir(dirname(project.stylesheet), { recursive: true });
      await writeFile(project.stylesheet, "", "utf8");
    }
    saved = await backup(project.root, project.stylesheet, design.name ?? input);
    await writeFile(project.stylesheet, result.content, "utf8");
  }

  const adjusted = (["light", "dark"] as const).reduce(
    (n, mode) => n + SHADCN_COLOR_VARS.filter((v) => theme[mode][v].adjusted).length,
    0,
  );

  return {
    design,
    source: loaded.source,
    project,
    kit,
    dark,
    file: relative(project.root, project.stylesheet).replace(/\\/g, "/"),
    before,
    after: result.content,
    written,
    backup: saved,
    theme,
    motion,
    fonts,
    typeScale,
    components,
    fontLoader,
    fontPackages,
    missingPackages,
    adjusted,
    removed: result.removed,
    replaced: result.replaced,
  };
}
