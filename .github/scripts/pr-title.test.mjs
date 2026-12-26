import assert from "node:assert/strict";
import { test } from "node:test";
import { read } from "./pr-title.mjs";

const title = (text) => read(text).title;

test("adds the emoji when it is missing", () => {
  assert.equal(title("fix(vue): read button sizes"), "🐛 fix(vue): read button sizes");
  assert.equal(title("feat: apply a design twice"), "✨ feat: apply a design twice");
});
test("keeps a good title, and puts the right emoji on a wrong one", () => {
  assert.equal(title("♻️ refactor(theme): one place for colours"), "♻️ refactor(theme): one place for colours");
  assert.equal(title("🎉 docs: explain blocks"), "📝 docs: explain blocks");
});
test("release and dependency titles have their own emoji and label", () => {
  assert.equal(title("chore(release): 2.3.0"), "🔖 chore(release): 2.3.0");
  assert.equal(title("⬆️ chore(deps): bump the crates group"), "⬆️ chore(deps): bump the crates group");
  assert.deepEqual(read("chore(deps): bump serde").labels, ["dependencies"]);
});
test("labels follow the type, the blocks scope and breaking changes", () => {
  assert.deepEqual(read("fix: a").labels, ["bug"]);
  assert.deepEqual(read("feat(blocks): a").labels, ["blocks"]);
  assert.deepEqual(read("feat(cli)!: a").labels, ["enhancement", "breaking"]);
  assert.deepEqual(read("refactor: a").labels, []);
});
test("drops the full stop at the end", () => {
  assert.equal(title("docs: say it once."), "📝 docs: say it once");
});
test("refuses anything else", () => {
  for (const bad of ["Update README", "feature: x", "fix:", "fix(vue) read", "constructor: x", ""]) assert.ok(read(bad).error, bad);
});
