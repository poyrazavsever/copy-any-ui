#!/usr/bin/env node
// Starts the program built for this computer. Everything it does is written in Rust, in src/.
const { spawnSync } = require("node:child_process");
const { chmodSync, existsSync } = require("node:fs");
const { join } = require("node:path");

const { platform, arch, argv } = process;
const program = join(__dirname, `${platform}-${arch}`, platform === "win32" ? "copy-any-ui.exe" : "copy-any-ui");

if (!existsSync(program)) {
  console.error(
    `copy-any-ui has no build for ${platform} on ${arch} yet. With Rust installed, build it yourself:\n` +
      "  cargo install --git https://github.com/poyrazavsever/copy-any-ui",
  );
  process.exit(1);
}

const run = () => spawnSync(program, argv.slice(2), { stdio: "inherit" });
let result = run();
if (result.error?.code === "EACCES") {
  chmodSync(program, 0o755);
  result = run();
}
if (result.error) {
  console.error(`copy-any-ui couldn't start: ${result.error.message}`);
}
process.exit(result.status ?? 1);
