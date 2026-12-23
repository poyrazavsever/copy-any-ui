import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MOTION_PRESETS,
  mapMotion,
  renderMotionCss,
  resolveDesign,
  springEasing,
} from "../src/index.js";

const design = (front: string, prose = "A product.") =>
  resolveDesign(
    `---\nname: Test\n${front}\ncolors:\n  primary: "#112233"\n---\n\n## Overview\n\n${prose}\n`,
  );

const values = (easing: string) =>
  easing
    .replace(/^linear\(|\)$/g, "")
    .split(",")
    .map(Number);

describe("springEasing", () => {
  it("starts at 0, ends at 1", () => {
    const points = values(springEasing(0.75));
    expect(points[0]).toBe(0);
    expect(points.at(-1)).toBe(1);
  });

  it("overshoots less as damping rises", () => {
    const peak = (d: number) => Math.max(...values(springEasing(d)));
    expect(peak(1)).toBeLessThanOrEqual(1);
    expect(peak(0.75)).toBeGreaterThan(1.01);
    expect(peak(0.55)).toBeGreaterThan(peak(0.75));
    expect(peak(0.55)).toBeLessThan(1.2);
  });
});

describe("mapMotion", () => {
  it("uses the design's motion tokens", () => {
    const m = mapMotion(
      resolveDesign(readFileSync(resolve(import.meta.dirname, "fixtures/harbor.md"), "utf8")),
    );
    expect(m.values.durationBase).toBe(240);
    expect(m.sources.durationBase).toEqual({ kind: "token", token: "motion.enter.duration" });
    expect(m.values.easeOut).toBe("cubic-bezier(0.2, 0.8, 0.2, 1)");
    expect(m.preset.name).toBe("calm");
  });

  it("places tokens by name, then by length", () => {
    const m = mapMotion(
      design(`motion:
  hover:
    duration: 90ms
  a:
    duration: 600ms
  b:
    duration: 200ms
    delay: 70ms
  move:
    timingFunction: ease-in-out`),
    );
    expect(m.values.durationFast).toBe(90);
    expect(m.values.durationBase).toBe(200);
    expect(m.values.durationSlow).toBe(600);
    expect(m.values.delayBase).toBe(70);
    expect(m.values.easeInOut).toBe("ease-in-out");
  });

  it("uses the base token's delay without using faster tokens' delays", () => {
    const theme = mapMotion(
      design(`motion:
  hover:
    duration: 90ms
    delay: 15ms
  enter:
    duration: 240ms
    delay: 80ms`),
    );
    expect(theme.values.delayBase).toBe(80);
    expect(theme.sources.delayBase).toEqual({ kind: "token", token: "motion.enter.delay" });
    const css = renderMotionCss(theme);
    expect(css).toContain("--dui-delay: 80ms;");
    expect(css).toContain("calc(var(--dui-delay) + var(--drape-index, 0) * var(--dui-stagger))");
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*--dui-delay: 0ms;/);
  });

  it("reads the design's character when there are no tokens", () => {
    expect(mapMotion(design("", "Playful and friendly, a little bouncy.")).preset).toMatchObject({
      name: "springy",
      reason: expect.stringContaining('"playful"'),
    });
    expect(mapMotion(design("", "Quiet, restrained and editorial.")).preset.name).toBe("calm");
    expect(mapMotion(design("", "Calm. Things settle and never bounce.")).preset.name).toBe("calm");
    expect(mapMotion(design("", "Calm, not cute, playful or bouncy.")).preset.name).toBe("calm");
    expect(mapMotion(design("", "Playful, never quiet.")).preset.name).toBe("springy");
    expect(mapMotion(design("", "A product.")).preset.name).toBe("lively");
    expect(mapMotion(design("", "A product.")).values).toEqual(MOTION_PRESETS.lively);
  });
});

describe("renderMotionCss", () => {
  const css = renderMotionCss(mapMotion(design("", "Playful.")));

  it("retunes Tailwind's transition defaults", () => {
    expect(css).toContain("--default-transition-duration: 220ms;");
    expect(css).toContain("--dui-delay: 0ms;");
    expect(css).toContain("--default-transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);");
  });

  it("adds the utilities and respects reduced motion", () => {
    for (const name of ["drape-hover", "drape-press", "drape-enter"]) {
      expect(css).toContain(`@utility ${name} {`);
    }
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*--dui-enter-distance: 0px;/,
    );
    expect(css).toMatch(/--dui-ease-spring: linear\(0, /);
  });
});
