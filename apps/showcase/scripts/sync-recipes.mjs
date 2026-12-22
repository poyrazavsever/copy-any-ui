// Copies each motion recipe's component into its recipe file, so the skill shows code that
// is built and shown on the /motion page.
//   node scripts/sync-recipes.mjs           update the recipe files
//   node scripts/sync-recipes.mjs --check   fail if a recipe is out of date or missing
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const recipesDir = join(app, "../../skills/drapeui-motion/recipes");
const componentsDir = join(app, "components/motion");
const check = process.argv.includes("--check");

const recipeFiles = readdirSync(recipesDir, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".md"))
  .map((f) => join(recipesDir, f));

const problems = [];
const used = new Set();
// These only set things a shadcn button or a grid class would otherwise override.
const UNLAYERED = new Set(
  ["press", "stretch-button", "tilt-press", "sticky-story"].map(
    (n) => `components/motion/${n}.tsx`,
  ),
);
const SOURCE = /<!-- source: (\S+) -->\n```(\w+)\n[\s\S]*?\n?```/g;

for (const file of recipeFiles) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  let found = 0;
  const next = text.replace(SOURCE, (_, source, lang) => {
    found++;
    const path = join(app, source);
    if (!existsSync(path)) {
      problems.push(`${relative(recipesDir, file)}: ${source} doesn't exist`);
      return _;
    }
    used.add(path);
    const text = readFileSync(path, "utf8");
    if (
      text.includes('precedence="drapeui"') &&
      !text.includes("@layer") &&
      !UNLAYERED.has(source)
    ) {
      problems.push(`${source}: put its CSS in "@layer components", so classes people pass win`);
    }
    const code = text.replace(/\r\n/g, "\n").trimEnd();
    return `<!-- source: ${source} -->\n\`\`\`${lang}\n${code}\n\`\`\``;
  });
  if (found === 0) problems.push(`${relative(recipesDir, file)}: no <!-- source: … --> block`);
  if (next !== text) {
    if (check) problems.push(`${relative(recipesDir, file)} is out of date`);
    else writeFileSync(file, next);
  }
}

for (const f of readdirSync(componentsDir).filter((f) => f.endsWith(".tsx"))) {
  if (!used.has(join(componentsDir, f))) problems.push(`components/motion/${f} has no recipe`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  if (check) console.error("\nRun: pnpm --filter @drapeui/showcase sync-recipes");
  process.exit(1);
}
console.log(`${recipeFiles.length} recipes ${check ? "are up to date" : "synced"}.`);
