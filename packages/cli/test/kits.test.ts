import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { describe, expect, it } from "vitest";
import { apply, findProject, undo } from "../src/index.js";
import { summarize } from "../src/output.js";

const harbor = resolve(import.meta.dirname, "../../core/test/fixtures/harbor.md");
const TAILWIND = '@import "tailwindcss";\n';

function project(files: Record<string, string>, dependencies: string[] = []) {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-kits-"));
  const pkg = JSON.stringify({
    dependencies: Object.fromEntries(dependencies.map((d) => [d, "*"])),
  });
  for (const [file, content] of Object.entries({ "package.json": pkg, ...files })) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), content);
  }
  return dir;
}
const read = (dir: string, file: string) => readFileSync(join(dir, file), "utf8");

describe("finding the kit", () => {
  it.each([
    ["daisyui", ["daisyui"], TAILWIND],
    ["heroui", ["@heroui/react"], '@import "@heroui/styles";\n'],
    ["nuxt-ui", ["@nuxt/ui"], TAILWIND],
    ["radix-themes", ["@radix-ui/themes"], ""],
    ["mantine", ["@mantine/core"], ""],
    ["mui", ["@mui/material"], ""],
    ["chakra", ["@chakra-ui/react"], ""],
    ["bootstrap", ["react-bootstrap"], ""],
    ["tailwind", [], TAILWIND],
    ["css", [], "body {}\n"],
  ])("sees %s", async (kit, dependencies, css) => {
    const found = await findProject(project({ "src/index.css": css }, dependencies));
    expect(found.kit).toBe(kit);
  });

  it("sees shadcn/ui by components.json before any other package", async () => {
    const dir = project({ "app/globals.css": TAILWIND, "components.json": "{}" }, [
      "@mui/material",
    ]);
    expect((await findProject(dir)).kit).toBe("shadcn");
  });

  it("lets --for win", async () => {
    const dir = project({ "src/index.css": TAILWIND }, ["daisyui"]);
    expect((await findProject(dir, { kit: "tailwind" })).kit).toBe("tailwind");
  });

  it("picks the stylesheet that brings in Tailwind", async () => {
    const dir = project({ "src/index.css": "body {}\n", "src/assets/css/main.css": TAILWIND });
    const found = await findProject(dir);
    expect(found.stylesheet.replace(/\\/g, "/")).toMatch(/assets\/css\/main\.css$/);
    expect(found.kit).toBe("tailwind");
  });
});

describe("applying to other kits", () => {
  it("dresses a stock Tailwind app and takes over its own colours", async () => {
    const dir = project({
      "app/globals.css": `${TAILWIND}
:root {
  --background: #ffffff;
  --mine: 1px;
}

@theme inline {
  --color-background: var(--background);
  --font-sans: var(--font-geist-sans);
  --color-brand: red;
}
`,
    });
    const result = await apply(harbor, { cwd: dir });
    const css = read(dir, "app/globals.css");
    expect(result.dark).toEqual({ media: true });
    expect(css).not.toContain("#ffffff");
    expect(css).not.toContain("--font-geist-sans");
    expect(css).toContain("--mine: 1px;");
    expect(css).toContain("--color-brand: red;");
    expect(css).toContain("--color-primary: var(--primary);");
    expect((await apply(harbor, { cwd: dir })).written).toBe(false);
  });

  it("remembers the kit it was applied for", async () => {
    const dir = project({ "src/index.css": TAILWIND }, ["daisyui"]);
    await apply(harbor, { cwd: dir, kit: "tailwind" });
    expect((await findProject(dir)).kit).toBe("tailwind");
    // shadcn/ui without a components.json: its own variables are gone after the first apply.
    const guessed = project({
      "src/index.css": `${TAILWIND}:root {\n  --card: #fff;\n  --primary-foreground: #fff;\n}\n`,
    });
    await apply(harbor, { cwd: guessed });
    expect((await findProject(guessed)).kit).toBe("shadcn");
  });

  it("writes plain CSS where there's no Tailwind", async () => {
    const dir = project({ "src/index.css": "body {}\n" }, ["bootstrap"]);
    await apply(harbor, { cwd: dir });
    const css = read(dir, "src/index.css");
    expect(css).toContain("--bs-primary:");
    expect(css).not.toMatch(/@theme|@utility|data-slot/);
  });

  it("starts a new stylesheet with --css, and undo empties it", async () => {
    const dir = project({}, ["@mui/material"]);
    await expect(findProject(dir)).rejects.toThrow(/--css src\/theme\.css/);
    const dry = await apply(harbor, { cwd: dir, css: "src/theme.css", write: false });
    expect(existsSync(join(dir, "src/theme.css"))).toBe(false);
    expect(stripVTControlCharacters(summarize(dry, { dryRun: true }))).toContain(
      "Import src/theme.css after MUI's own CSS.",
    );
    await apply(harbor, { cwd: dir, css: "src/theme.css" });
    expect(read(dir, "src/theme.css")).toContain("--mui-palette-primary-main:");
    await undo(dir);
    expect(read(dir, "src/theme.css")).toBe("");
  });

  it("won't start a Tailwind stylesheet from nothing", async () => {
    const dir = project({}, ["daisyui"]);
    await expect(findProject(dir, { css: "src/new.css" })).rejects.toThrow(/doesn't exist/);
  });

  it("takes --dark", async () => {
    const dir = project({ "src/index.css": TAILWIND });
    const { after } = await apply(harbor, { cwd: dir, dark: "class", write: false });
    expect(after).not.toContain("prefers-color-scheme: dark");
    expect(after).toContain(".dark");
  });
});
