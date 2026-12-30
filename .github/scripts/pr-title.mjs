// Pull requests are squashed, so a pull request's title becomes the commit message on main.
// This checks the title. Where it may write, it also puts a missing emoji in front and labels the
// pull request, so that the release notes can sort it. The rules are in CONTRIBUTING.md, "Commit messages".
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const types = {
  feat: { emoji: "✨", label: "enhancement" },
  fix: { emoji: "🐛", label: "bug" },
  docs: { emoji: "📝", label: "documentation" },
  style: { emoji: "💄" },
  perf: { emoji: "⚡️" },
  refactor: { emoji: "♻️" },
  test: { emoji: "✅" },
  ci: { emoji: "👷" },
  chore: { emoji: "🔨" },
};
/** Scopes with an emoji or a label of their own. */
const scopes = {
  release: { emoji: "🔖", label: "release" },
  deps: { emoji: "⬆️", label: "dependencies" },
  blocks: { label: "blocks" },
  screens: { label: "blocks" },
};
/** Labels that follow from the title. Everything else on a pull request is left alone. */
export const managed = ["enhancement", "bug", "documentation", "release", "dependencies", "blocks", "breaking"];

const shape = /^(?:(?:\p{Extended_Pictographic}\uFE0F?)+\s*)?([a-z]+)(?:\(([a-z0-9][a-z0-9 ,./-]*)\))?(!)?:\s+(.+)$/u;

export function read(title) {
  const match = shape.exec(title.trim());
  if (!match) return { error: "The title does not look like `type(scope): what changed`." };
  const [, type, scope, breaking, rest] = match;
  if (!Object.hasOwn(types, type)) return { error: `\`${type}\` is not one of the types.` };
  const own = Object.hasOwn(scopes, scope ?? "") ? scopes[scope] : {};
  const subject = rest.trim().replace(/\.$/, "");
  const emoji = own.emoji ?? types[type].emoji;
  return {
    title: `${emoji} ${type}${scope ? `(${scope})` : ""}${breaking ?? ""}: ${subject}`,
    labels: [...new Set([own.label ?? types[type].label, breaking && "breaking"].filter(Boolean))],
  };
}

function help(error, title) {
  const rows = Object.entries(types).map(([type, { emoji }]) => `| ${emoji} | \`${type}\` |`);
  return [
    `### This title needs a small change`,
    ``,
    error,
    ``,
    `Now: \`${title.replaceAll("`", "'")}\``,
    `Like this: \`fix(vue): read button sizes from cva files\``,
    ``,
    `| Emoji | Type |`,
    `| --- | --- |`,
    ...rows,
    ``,
    `Leave the emoji out if you like, we add it. Edit the title and this check runs again.`,
    ``,
  ].join("\n");
}

async function main() {
  const { CAN_WRITE, GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMBER, PR_TITLE, PR_LABELS = "[]", GITHUB_STEP_SUMMARY } = process.env;
  const result = read(PR_TITLE);
  if (result.error) {
    const text = help(result.error, PR_TITLE);
    if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, text);
    console.log(text);
    process.exitCode = 1;
    return;
  }
  console.log(result.title);
  if (CAN_WRITE !== "true") return;
  const call = async (method, path, body) => {
    const answer = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${path}`, {
      method,
      headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json" },
      body: body && JSON.stringify(body),
    });
    if (!answer.ok) throw new Error(`${method} ${path}: ${answer.status} ${await answer.text()}`);
  };
  if (result.title !== PR_TITLE) await call("PATCH", `pulls/${PR_NUMBER}`, { title: result.title });
  const now = JSON.parse(PR_LABELS);
  const add = result.labels.filter((label) => !now.includes(label));
  const drop = now.filter((label) => managed.includes(label) && !result.labels.includes(label));
  if (add.length) await call("POST", `issues/${PR_NUMBER}/labels`, { labels: add });
  for (const label of drop) await call("DELETE", `issues/${PR_NUMBER}/labels/${encodeURIComponent(label)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
