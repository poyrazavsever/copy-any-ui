import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  detectDarkMode,
  KIT_IDS,
  type KitId,
  mapFonts,
  mapMotion,
  mapToShadcn,
  renderFontCss,
  renderKitCss,
  renderMotionCss,
  renderShadcnCss,
  resolveDesign,
} from "../src/index.js";

const design = resolveDesign(
  readFileSync(resolve(import.meta.dirname, "fixtures/harbor.md"), "utf8"),
);
const theme = mapToShadcn(design.system);

/** A variable's value in the first block whose selector list contains `selector`. */
function value(css: string, selector: string, name: string): string | undefined {
  const block = css
    .split("}")
    .find((b) => b.includes(selector) && b.includes(`${name}:`) && b.includes("{"));
  return block?.match(new RegExp(`${name}: ([^;]+);`))?.[1];
}

describe("renderKitCss", () => {
  it("gives shadcn/ui what renderShadcnCss does", () => {
    expect(renderKitCss(theme).css).toBe(renderShadcnCss(theme));
  });

  // The variable each kit paints its main button with, and where its dark mode lives.
  const PRIMARY: Array<[KitId, string, string]> = [
    ["tailwind", "--primary", "prefers-color-scheme"],
    ["css", "--primary", "html.dark"],
    ["daisyui", "--color-primary", 'html[data-theme="dark"]'],
    ["heroui", "--accent", "html.dark"],
    ["radix-themes", "--accent-9", ":is(.dark, .dark-theme)"],
    ["mantine", "--mantine-primary-color-filled", 'color-scheme="dark"'],
    ["mui", "--mui-palette-primary-main", "html.dark"],
    ["chakra", "--chakra-colors-gray-solid", "html.dark"],
    ["bootstrap", "--bs-primary", 'html:root[data-bs-theme="dark"]'],
  ];
  it.each(PRIMARY)("puts the design's primary in %s, in both modes", (kit, name, dark) => {
    const { css } = renderKitCss(theme, kit, { media: kit === "tailwind" });
    expect(value(css, "", name)).toBe(theme.light.primary.css);
    expect(css.slice(css.indexOf(dark))).toContain(`${name}: ${theme.dark.primary.css};`);
  });

  it("keeps Nuxt UI's shared inverted text readable on a bright primary", () => {
    const bright = mapToShadcn(
      resolveDesign(
        '---\nname: Lime\ncolors:\n  background: "#ffffff"\n  foreground: "#111111"\n  primary: "#d7ff3e"\n---\n\n## Overview\n\nTest.\n',
      ).system,
    );
    const { css } = renderKitCss(bright, "nuxt-ui");
    // Black reads on lime but not on the near-black neutral button, so the lime is darkened.
    expect(value(css, ":root", "--ui-text-inverted")).toBe(bright.light.background.css);
    expect(value(css, ":root", "--ui-primary")).not.toBe(bright.light.primary.css);
  });

  it.each([...KIT_IDS])("writes balanced CSS with no holes for %s", (kit) => {
    const { css } = renderKitCss(theme, kit, { media: true });
    expect(css.split("{").length).toBe(css.split("}").length);
    expect(css).not.toMatch(/undefined|NaN|: ;/);
  });

  it("can't be broken out of by a design's name", () => {
    const { css } = renderKitCss({ ...theme, name: "x */ body{display:none} /*" }, "css");
    expect(css.split("\n")[0]?.match(/\*\//g)).toHaveLength(1);
  });
});

describe("detectDarkMode", () => {
  it("follows the system in a stock Tailwind project", () => {
    expect(detectDarkMode("tailwind", '@import "tailwindcss";')).toEqual({ media: true });
  });

  it("uses the selector of a Tailwind dark variant", () => {
    const of = (variant: string) => detectDarkMode("tailwind", `@custom-variant dark ${variant};`);
    expect(of("(&:where(.dark, .dark *))")).toEqual({ media: false, selectors: [".dark"] });
    expect(of("(&:where([data-theme=dark], [data-theme=dark] *))")).toEqual({
      media: false,
      selectors: ["[data-theme=dark]"],
    });
  });

  it("reads daisyUI's theme list", () => {
    const of = (themes: string) =>
      detectDarkMode("daisyui", `@plugin "daisyui" {\n  themes: ${themes};\n}`);
    expect(detectDarkMode("daisyui", '@plugin "daisyui";')).toEqual({ media: true });
    expect(of("light --default")).toEqual({ media: false });
    expect(of("nord --default, night --prefersdark")).toEqual({
      media: true,
      selectors: ['[data-theme="night"]'],
    });
  });
});

describe("without Tailwind", () => {
  it("writes no Tailwind syntax", () => {
    const css = [
      renderMotionCss(mapMotion(design), { tailwind: false }),
      renderFontCss(mapFonts(design), "fontsource", { tailwind: false }).css,
    ].join("\n");
    expect(css).not.toMatch(/@theme|@utility|@layer/);
    expect(css).toContain(".drape-press {");
    expect(css).toContain("--font-sans:");
  });
});
