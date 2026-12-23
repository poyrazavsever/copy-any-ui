#!/usr/bin/env node
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs, styleText } from "node:util";
import {
  DrapeError,
  type FontLoader,
  KIT_IDS,
  type KitId,
  loadDesign,
  resolveDesign,
} from "@drapeui/core";
import pkg from "../package.json" with { type: "json" };
import { add, type BlockSummary, listBlocks } from "./add.js";
import { apply, InvalidDesignError } from "./apply.js";
import { unifiedDiff } from "./diff.js";
import { CliError } from "./errors.js";
import { explain } from "./explain.js";
import { addToGitignore, isIgnored, markGitignoreAsked, readHistory, undo } from "./history.js";
import { installCommand, installPackages } from "./install.js";
import { formatLint } from "./lint.js";
import { summarize } from "./output.js";

const HELP = `${styleText("bold", "drapeui")} ${pkg.version} · Drape any design over your app.

Usage
  drapeui apply <design>     Apply a gallery design, a DESIGN.md file or an https URL
  drapeui add <block>        Copy a landing page, hero or section into your project
  drapeui add --list         Show every block
  drapeui undo               Put the stylesheet back the way it was before the last apply
  drapeui undo --list        Show what drapeui has changed
  drapeui lint <design>      Check a DESIGN.md and list its problems

Options
  --dry-run          Show what would change, without writing anything
  --explain          Say where every value came from and what was adjusted
  --for <kit>        shadcn, tailwind, daisyui, heroui, nuxt-ui, radix-themes, mantine,
                     mui, chakra, bootstrap or css (default: found from your project)
  --css <file>       The stylesheet to write to (default: found from your project)
  --dark <how>       media follows the system setting, class waits for your app's switch
  --fonts <loader>   auto (default), fontsource, google or none
  --no-install       Print the install command instead of running it
  --force            Let add replace a block that is already there
  --cwd <dir>        Project folder (default: current folder)
  -h, --help         Show this help
  -v, --version      Show the version

Examples
  drapeui apply harbor
  drapeui apply harbor --for daisyui
  drapeui add law
  drapeui apply ./DESIGN.md --dry-run
  drapeui apply https://example.com/DESIGN.md --fonts google
  drapeui lint ./DESIGN.md
`;

const LOADERS = ["auto", "fontsource", "google", "none"];

export async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      fonts: { type: "string" },
      for: { type: "string" },
      css: { type: "string" },
      dark: { type: "string" },
      cwd: { type: "string" },
      "dry-run": { type: "boolean" },
      explain: { type: "boolean" },
      "no-install": { type: "boolean" },
      list: { type: "boolean" },
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  if (values.version) {
    console.log(pkg.version);
    return 0;
  }
  const [command, design] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return values.help ? 0 : 1;
  }
  const cwd = values.cwd ?? process.cwd();
  if (command === "undo") return runUndo(cwd, values.list === true);
  if (command === "lint") return runLint(cwd, design);
  if (command === "add") {
    if (values.list) return runList();
    return runAdd(cwd, positionals.slice(1), {
      dryRun: values["dry-run"] === true,
      force: values.force === true,
      install: values["no-install"] !== true,
    });
  }
  if (command !== "apply")
    throw new CliError(`Unknown command "${command}". Run drapeui --help to see what's available.`);
  if (!design) throw new CliError("Which design? Try: drapeui apply harbor");
  if (values.fonts && !LOADERS.includes(values.fonts)) {
    throw new CliError(`--fonts takes ${LOADERS.join(", ")}.`);
  }

  const kit = values.for?.toLowerCase();
  if (kit !== undefined && !KIT_IDS.includes(kit as KitId)) {
    throw new CliError(`--for takes one of: ${KIT_IDS.join(", ")}.`);
  }
  if (values.dark !== undefined && values.dark !== "media" && values.dark !== "class") {
    throw new CliError("--dark takes media or class.");
  }

  const dryRun = values["dry-run"] === true;
  const result = await apply(design, {
    cwd,
    write: !dryRun,
    ...(kit ? { kit: kit as KitId } : {}),
    ...(values.css ? { css: values.css } : {}),
    ...(values.dark ? { dark: values.dark } : {}),
    ...(values.fonts ? { fonts: values.fonts as FontLoader | "auto" } : {}),
  });

  if (dryRun) {
    const diff = unifiedDiff(result.before, result.after, result.file);
    console.log(
      diff === ""
        ? `${result.file} already wears ${result.design.name ?? "this design"}. Nothing would change.`
        : diff,
    );
    console.log(`\n${summarize(result, { dryRun: true })}`);
    if (values.explain) console.log(`\n${explain(result)}`);
    console.log(styleText("dim", "\nDry run: nothing was written. Drop --dry-run to apply it."));
    return 0;
  }

  const install =
    result.written &&
    values["no-install"] !== true &&
    result.fontLoader === "fontsource" &&
    result.missingPackages.length > 0;
  console.log(summarize(result, { installing: install }));
  if (values.explain) console.log(`\n${explain(result)}`);
  if (install) {
    const command = installCommand(result.project.root, result.missingPackages);
    console.log(styleText("dim", `\n  Installing the fonts: ${command}`));
    if (!installPackages(result.project.root, result.missingPackages)) {
      console.error(
        styleText("yellow", `\n  ! The font install didn't finish. Run it yourself: ${command}`),
      );
      console.error("    Or load the fonts from Google instead: drapeui apply … --fonts google");
    }
  }
  if (result.written) {
    console.log(styleText("dim", "  Changed your mind? drapeui undo"));
    await offerGitignore(result.project.root);
  }
  return 0;
}

async function runList(): Promise<number> {
  const blocks = await listBlocks();
  const width = Math.max(...blocks.map((b) => b.name.length));
  const groups: [string, string][] = [
    ["pages", "Landing pages"],
    ["heroes", "Hero sections"],
    ["sections", "Sections"],
  ];
  const line = (b: BlockSummary) =>
    `  ${styleText("bold", b.name.padEnd(width))}  ${styleText("dim", b.title)}`;
  for (const [key, title] of groups) {
    console.log(`${title}\n`);
    console.log(
      `${blocks
        .filter((b) => b.categories.includes(key))
        .map(line)
        .join("\n")}\n`,
    );
  }
  console.log("Add one with drapeui add <name>.");
  return 0;
}

async function runAdd(
  cwd: string,
  names: string[],
  options: { dryRun: boolean; force: boolean; install: boolean },
): Promise<number> {
  if (names.length === 0)
    throw new CliError(
      "Which block? Try: drapeui add law, or see them all with drapeui add --list",
    );
  const packages = new Set<string>();
  let root = cwd;
  for (const name of names) {
    const result = await add(name, { cwd, write: !options.dryRun, force: options.force });
    root = result.root;
    for (const p of result.missingPackages) packages.add(p);
    const { block } = result;
    console.log(
      `${styleText("green", options.dryRun ? "·" : "✓")} ${options.dryRun ? "Would add" : "Added"} ${styleText("bold", block.title)}`,
    );
    for (const file of result.code) console.log(`  ${file}`);
    if (result.pictures.length > 0) {
      const folders = new Set(result.pictures.map((p) => p.split("/").slice(0, 3).join("/")));
      console.log(
        `  ${[...folders].join(", ")} · ${result.pictures.length} ${result.pictures.length === 1 ? "picture" : "pictures"}`,
      );
    }
    console.log(`\n  Use it:   ${styleText("cyan", result.importLine)}`);
    const licences = new Set(block.meta.credits.map((c) => c.licence));
    if (licences.size > 0) console.log(`  Pictures: ${[...licences].join(", ")}`);
    console.log(styleText("dim", `  See it:   ${block.meta.page}\n`));
    if (!result.isNext) {
      console.log(
        styleText(
          "yellow",
          "  ! Blocks load their fonts with next/font, which needs Next.js. Elsewhere, replace those imports.\n",
        ),
      );
    }
  }
  if (packages.size > 0) {
    const missing = [...packages];
    const command = installCommand(root, missing);
    if (options.dryRun || !options.install) console.log(`  Needs: ${command}`);
    else {
      console.log(styleText("dim", `  Installing: ${command}`));
      if (!installPackages(root, missing)) {
        console.error(
          styleText("yellow", `  ! The install didn't finish. Run it yourself: ${command}`),
        );
      }
    }
  }
  if (options.dryRun)
    console.log(styleText("dim", "Dry run: nothing was written. Drop --dry-run to add it."));
  return 0;
}

async function runLint(cwd: string, design: string | undefined): Promise<number> {
  if (!design) throw new CliError("Which design? Try: drapeui lint ./DESIGN.md");
  const loaded = await loadDesign(design, { cwd });
  const resolved = resolveDesign(
    loaded.content,
    loaded.source.kind === "file" ? { filePath: loaded.source.path } : {},
  );
  console.log(formatLint(resolved, design));
  return resolved.valid ? 0 : 1;
}

async function runUndo(cwd: string, list: boolean): Promise<number> {
  const root = resolve(cwd);
  if (list) {
    const { entries } = await readHistory(root);
    if (entries.length === 0) {
      console.log("drapeui hasn't changed this project yet.");
      return 0;
    }
    console.log("Newest first. drapeui undo restores the top one.\n");
    for (const e of [...entries].reverse()) {
      console.log(
        `  ${styleText("dim", e.at.replace("T", " ").slice(0, 19))}  ${styleText("bold", e.design)} → ${e.file}`,
      );
    }
    return 0;
  }
  const entry = await undo(root);
  const { entries } = await readHistory(root);
  console.log(
    `${styleText("green", "✓")} Took ${styleText("bold", entry.design)} off ${styleText("bold", entry.file)}.`,
  );
  if (entries.length > 0) {
    console.log(
      styleText("dim", `  ${entries.length} more to undo; it now wears ${entries.at(-1)?.design}.`),
    );
  }
  return 0;
}

/** Ask once whether drapeui's backup folder should go in .gitignore. */
async function offerGitignore(root: string): Promise<void> {
  if (await isIgnored(root)) return;
  const history = await readHistory(root);
  if (history.gitignoreAsked) return;
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.log(
      styleText("dim", "  Backups are in .drapeui/. Add it to .gitignore to keep them out of git."),
    );
    return;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question("\n  Add .drapeui/ (drapeui's backups) to .gitignore? (Y/n) "))
    .trim()
    .toLowerCase();
  rl.close();
  await markGitignoreAsked(root);
  if (answer === "" || answer.startsWith("y")) {
    await addToGitignore(root);
    console.log(`  ${styleText("green", "✓")} Added to .gitignore.`);
  }
}

function report(error: unknown): number {
  if (error instanceof InvalidDesignError) {
    console.error(styleText("red", `✗ ${error.message}`));
    for (const f of error.findings.slice(0, 8)) {
      console.error(
        `  ${f.path ? styleText("dim", `${f.path}  `) : ""}${f.message.split("\n")[0]}`,
      );
    }
    if (error.findings.length > 8)
      console.error(styleText("dim", `  …and ${error.findings.length - 8} more`));
    console.error("\nFix these in the DESIGN.md and run drapeui apply again.");
    return 1;
  }
  if (error instanceof CliError || error instanceof DrapeError) {
    console.error(styleText("red", `✗ ${error.message}`));
    return 1;
  }
  if (
    error instanceof TypeError &&
    "code" in error &&
    String(error.code).startsWith("ERR_PARSE_ARGS")
  ) {
    console.error(styleText("red", `✗ ${error.message}`));
    return 1;
  }
  console.error(error);
  console.error(
    "\nThat's a bug in drapeui. Please report it: https://github.com/poyrazavsever/drapeui/issues/new",
  );
  return 1;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    process.exitCode = report(error);
  },
);
