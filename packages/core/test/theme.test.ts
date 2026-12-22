import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  contrast,
  type ModeTheme,
  mapToShadcn,
  renderShadcnCss,
  resolveDesign,
  SHADCN_COLOR_VARS,
  type ShadcnColorVar,
} from "../src/index.js";

const fixture = (name: string) =>
  readFileSync(resolve(import.meta.dirname, "fixtures", name), "utf8");

const theme = (yaml: string) =>
  mapToShadcn(resolveDesign(`---\nname: Test\n${yaml}\n---\n\n## Overview\n\nTest.\n`).system);

const PAIRS: Array<[ShadcnColorVar, ShadcnColorVar, number]> = [
  ["foreground", "background", 4.5],
  ["card-foreground", "card", 4.5],
  ["popover-foreground", "popover", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["secondary-foreground", "secondary", 4.5],
  ["muted-foreground", "muted", 4.5],
  ["muted-foreground", "background", 4.5],
  ["accent-foreground", "accent", 4.5],
  ["destructive", "background", 4.5],
  ["ring", "background", 3],
  ["sidebar-foreground", "sidebar", 4.5],
];

function expectReadable(mode: ModeTheme) {
  for (const [fg, bg, min] of PAIRS) {
    const ratio = contrast(mode[fg].color, mode[bg].color);
    expect(ratio, `${fg} on ${bg}`).toBeGreaterThanOrEqual(min - 0.01);
  }
}

describe("mapToShadcn", () => {
  it("takes the design's own tokens for each role", () => {
    const t = mapToShadcn(resolveDesign(fixture("harbor.md")).system);
    expect(t.base).toBe("light");
    expect(t.light.background.source).toEqual({ kind: "token", token: "colors.canvas" });
    expect(t.light.foreground.source).toEqual({ kind: "token", token: "colors.ink" });
    expect(t.light.primary.source).toEqual({ kind: "token", token: "colors.primary" });
    expect(t.light["primary-foreground"].source).toEqual({
      kind: "token",
      token: "colors.on-primary",
    });
    expect(t.light.border.source).toEqual({ kind: "token", token: "colors.hairline" });
    expect(t.light["chart-2"].source).toEqual({ kind: "token", token: "colors.accent" });
  });

  it("derives a dark mode that keeps the brand and stays readable", () => {
    const t = mapToShadcn(resolveDesign(fixture("harbor.md")).system);
    expect(t.dark.background.color.l).toBeLessThan(0.25);
    expect(t.dark.primary.color.h).toBeCloseTo(t.light.primary.color.h, 0);
    expect(t.dark.primary.source).toEqual({ kind: "derived", from: "light primary" });
    expectReadable(t.light);
    expectReadable(t.dark);
  });

  it("treats a dark canvas as a dark design and derives light mode", () => {
    const t = theme(`colors:
  canvas: "#0B0D12"
  ink: "#F2F4F8"
  primary: "#7C5CFF"
  hairline: "#262A33"`);
    expect(t.base).toBe("dark");
    expect(t.dark.background.source).toEqual({ kind: "token", token: "colors.canvas" });
    expect(t.light.background.color.l).toBeGreaterThan(0.9);
    expectReadable(t.light);
    expectReadable(t.dark);
  });

  it("uses a light design's own dark tokens when it has them", () => {
    const t = theme(`colors:
  canvas: "#FFFFFF"
  ink: "#111111"
  primary: "#0055FF"
  canvas-dark: "#0A0A0A"
  on-dark: "#EDEDED"`);
    expect(t.dark.background.source).toEqual({ kind: "token", token: "colors.canvas-dark" });
    expect(t.dark.foreground.source).toEqual({ kind: "token", token: "colors.on-dark" });
  });

  it("fills a theme from a single colour", () => {
    const t = theme(`colors:
  primary: "#E4572E"`);
    for (const name of SHADCN_COLOR_VARS) {
      expect(t.light[name].css).toMatch(/^oklch\(/);
      expect(t.dark[name].css).toMatch(/^oklch\(/);
    }
    expect(t.radius).toEqual({ css: "0.625rem", source: { kind: "default" } });
    expectReadable(t.light);
    expectReadable(t.dark);
  });

  it("fixes unreadable pairs and says what it changed", () => {
    const t = theme(`colors:
  canvas: "#FFFFFF"
  ink: "#111111"
  primary: "#FFD400"
  on-primary: "#FFFFFF"`);
    const onPrimary = t.light["primary-foreground"];
    expect(onPrimary.source).toEqual({ kind: "token", token: "colors.on-primary" });
    expect(onPrimary.adjusted).toMatchObject({
      before: "oklch(1 0 0)",
      against: "primary",
      min: 4.5,
    });
    expect(contrast(onPrimary.color, t.light.primary.color)).toBeGreaterThanOrEqual(4.5);
  });

  it("does not mistake a text colour for a surface", () => {
    const t = theme(`colors:
  canvas: "#FFFFFF"
  ink: "#111111"
  muted: "#6B7280"`);
    expect(t.light["muted-foreground"].source).toEqual({ kind: "token", token: "colors.muted" });
    expect(t.light.muted.source.kind).toBe("derived");
  });
});

describe("radius", () => {
  it("reads the button's radius, adjusted to shadcn's scale", () => {
    const t = mapToShadcn(resolveDesign(fixture("harbor.md")).system);
    expect(t.radius).toEqual({
      css: "0.875rem",
      source: { kind: "token", token: "components.button-primary.rounded" },
    });
  });

  it("skips pill radii", () => {
    const t = theme(`colors:
  primary: "#000000"
rounded:
  md: 9999px
  lg: 16px`);
    expect(t.radius).toEqual({ css: "1rem", source: { kind: "token", token: "rounded.lg" } });
  });
});

describe("renderShadcnCss", () => {
  it("writes :root and .dark with every variable", () => {
    const css = renderShadcnCss(mapToShadcn(resolveDesign(fixture("harbor.md")).system));
    expect(css).toContain('drapeui from "Harbor"');
    expect(css).toMatch(/:root \{\n {2}--radius: 0\.875rem;/);
    expect(css).toContain(".dark {");
    for (const name of SHADCN_COLOR_VARS) {
      expect(css.match(new RegExp(`--${name}: oklch\\(`, "g"))).toHaveLength(2);
    }
  });
});

describe("own colours for the other mode", () => {
  const yaml = `colors:
  canvas: "#F7F5EE"
  ink: "#1F2A22"
  primary: "#3F6B4E"
  on-primary: "#FFFFFF"
  error: "#B23A2E"`;

  it("keeps the base primary when there's none", () => {
    expect(theme(yaml).dark.primary.source).toEqual({ kind: "derived", from: "light primary" });
  });

  it("uses primary-dark, on-primary-dark and error-dark in dark mode", () => {
    const t = theme(`${yaml}
  primary-dark: "#8CC79E"
  on-primary-dark: "#10241A"
  error-dark: "#F08A7E"`);
    expect(t.dark.primary.source).toEqual({ kind: "token", token: "colors.primary-dark" });
    expect(t.dark["primary-foreground"].source).toEqual({
      kind: "token",
      token: "colors.on-primary-dark",
    });
    expect(t.dark.destructive.source).toEqual({ kind: "token", token: "colors.error-dark" });
    // Things that were the primary follow it.
    for (const name of ["ring", "chart-1", "sidebar-primary"] as const) {
      expect(t.dark[name].css).toBe(t.dark.primary.css);
    }
    expect(SHADCN_COLOR_VARS.filter((v) => t.dark[v].adjusted)).toEqual([]);
    // The light theme is untouched.
    expect(t.light.primary.source).toEqual({ kind: "token", token: "colors.primary" });
  });

  it("keeps a field border of 3:1 or stronger, in both modes", () => {
    const t = theme(`${yaml}
  hairline: "#D9D6CB"
  hairline-strong: "#7A7F78"
  canvas-dark: "#141A16"
  hairline-strong-dark: "#7F8A82"`);
    expect(t.light.input.source).toEqual({ kind: "token", token: "colors.hairline-strong" });
    expect(t.light.border.source).toEqual({ kind: "token", token: "colors.hairline" });
    expect(t.dark.input.source).toEqual({ kind: "token", token: "colors.hairline-strong-dark" });
  });

  it("takes quiet surfaces from its own background when the hues clash", () => {
    const t = theme(`colors:
  canvas: "#FFFFFF"
  surface-soft: "#E9EFF0"
  ink: "#1D1436"
  primary: "#006B45"
  canvas-dark: "#191230"
  on-dark: "#F7F4FF"`);
    for (const name of ["secondary", "muted", "accent"] as const) {
      expect(t.dark[name].color.h, name).toBeCloseTo(t.dark.background.color.h, -1.4);
      expect(t.dark[name].color.l, name).toBeGreaterThan(t.dark.background.color.l);
    }
    expectReadable(t.dark);
  });
});
