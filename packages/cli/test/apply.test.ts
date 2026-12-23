import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { describe, expect, it } from "vitest";
import { apply, findProject, InvalidDesignError, REGION_START } from "../src/index.js";
import { summarize } from "../src/output.js";

const harbor = resolve(import.meta.dirname, "../../core/test/fixtures/harbor.md");
const broken = resolve(import.meta.dirname, "../../core/test/fixtures/broken-ref.md");

// Copied file by file: fs.cpSync crashes Node 24 on Windows when the path has non-ASCII letters.
const FIXTURE = ["app/globals.css", "components.json", "package.json", "components/ui/button.tsx"];
function project() {
  const dir = mkdtempSync(join(tmpdir(), "drapeui-cli-"));
  mkdirSync(join(dir, "app"));
  mkdirSync(join(dir, "components/ui"), { recursive: true });
  for (const file of FIXTURE) {
    writeFileSync(
      join(dir, file),
      readFileSync(resolve(import.meta.dirname, "fixtures/next-app", file)),
    );
  }
  return dir;
}

describe("findProject", () => {
  it("reads the stylesheet from components.json", async () => {
    const p = await findProject(project());
    expect(p.foundBy).toBe("components.json");
    expect(p.stylesheet.replace(/\\/g, "/")).toMatch(/app\/globals\.css$/);
  });

  it("guesses when there is no components.json", async () => {
    const dir = project();
    writeFileSync(join(dir, "components.json"), "{}");
    expect((await findProject(dir)).foundBy).toBe("guess");
  });

  it("explains Tailwind v3 projects", async () => {
    const dir = project();
    writeFileSync(join(dir, "app/globals.css"), "@tailwind base;\n@tailwind components;\n");
    await expect(findProject(dir)).rejects.toThrow(/Tailwind CSS v3/);
  });

  it("explains a folder with no stylesheet", async () => {
    const dir = mkdtempSync(join(tmpdir(), "drapeui-empty-"));
    await expect(findProject(dir)).rejects.toThrow(/--css <file>/);
  });
});

describe("apply", () => {
  it("writes the design into the project", async () => {
    const dir = project();
    const result = await apply(harbor, { cwd: dir });
    const css = readFileSync(join(dir, "app/globals.css"), "utf8");

    expect(result.written).toBe(true);
    expect(result.file).toBe("app/globals.css");
    expect(css).toContain(REGION_START);
    expect(css).toContain(result.theme.light.primary.css);
    expect(css).toContain("--radius: 0.875rem;");
    expect(css).toContain("@utility drape-press");
    expect(css).toContain("--font-sans:");
    // Nunito Sans isn't installed yet: drapeui self-hosts it and the CLI installs the package.
    expect(result.fontLoader).toBe("fontsource");
    expect(result.missingPackages).toEqual(["@fontsource-variable/nunito-sans"]);
    expect(css).toContain('@import "@fontsource-variable/nunito-sans"');
  });

  it("loads fonts from Google when there's no package.json to install into", async () => {
    const dir = project();
    rmSync(join(dir, "package.json"));
    const result = await apply(harbor, { cwd: dir });
    expect(result.fontLoader).toBe("google");
    expect(readFileSync(join(dir, "app/globals.css"), "utf8")).toContain("fonts.googleapis.com");
  });

  it("self-hosts fonts once the packages are installed", async () => {
    const dir = project();
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({ dependencies: { "@fontsource-variable/nunito-sans": "^5.0.0" } }),
    );
    const result = await apply(harbor, { cwd: dir });
    expect(result.fontLoader).toBe("fontsource");
    expect(readFileSync(join(dir, "app/globals.css"), "utf8")).toContain(
      '@import "@fontsource-variable/nunito-sans";',
    );
  });

  it("changes nothing the second time", async () => {
    const dir = project();
    await apply(harbor, { cwd: dir });
    const again = await apply(harbor, { cwd: dir });
    expect(again.written).toBe(false);
  });

  it("can run without writing", async () => {
    const dir = project();
    const before = readFileSync(join(dir, "app/globals.css"), "utf8");
    const result = await apply(harbor, { cwd: dir, write: false });
    expect(result.after).not.toBe(before);
    expect(readFileSync(join(dir, "app/globals.css"), "utf8")).toBe(before);
  });

  it("sizes the project's own buttons from the design's component tokens", async () => {
    const dir = project();
    const design = join(dir, "chunky.md");
    writeFileSync(
      design,
      readFileSync(harbor, "utf8").replace(
        /( {4}rounded: "\{rounded\.md\}")(\r?\n)/,
        "$1$2    height: 48px$2",
      ),
    );
    const result = await apply(design, { cwd: dir });
    expect(result.project.buttonFile?.replace(/\\/g, "/")).toMatch(/components\/ui\/button\.tsx$/);
    const css = readFileSync(join(dir, "app/globals.css"), "utf8");
    expect(css).toContain('[data-slot="button"].h-8 {\n  height: 48px;');
    expect(css).toContain('[data-slot="button"].h-7 {\n  height: 42px;');
  });

  it("reports a dry run without claiming it wrote anything", async () => {
    const dir = project();
    const result = await apply(harbor, { cwd: dir, write: false, fonts: "google" });
    const report = stripVTControlCharacters(summarize(result, { dryRun: true }));
    expect(report).toMatch(/^Would drape Harbor over app\/globals\.css/);
    expect(report).toContain("Colours  light and dark");
    expect(report).not.toContain("✓");
  });

  it("refuses a design with errors", async () => {
    const dir = project();
    const error = await apply(broken, { cwd: dir }).catch((e) => e);
    expect(error).toBeInstanceOf(InvalidDesignError);
    expect(error.findings.length).toBeGreaterThan(0);
  });
});
