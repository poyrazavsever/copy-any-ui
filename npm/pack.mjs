// Puts the npm package together in npm/dist.
//
//   node npm/pack.mjs target/release     with the program built on this computer
//   node npm/pack.mjs binaries --all     with one folder per platform, as the release workflow does
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PLATFORMS = ["linux-x64", "linux-arm64", "darwin-x64", "darwin-arm64", "win32-x64", "win32-arm64"];

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const dist = join(here, "dist");
const [from, all] = process.argv.slice(2);
if (!from) throw new Error("Which folder are the binaries in?");

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "bin"), { recursive: true });

for (const platform of all ? PLATFORMS : [`${process.platform}-${process.arch}`]) {
  const file = platform.startsWith("win32") ? "copy-any-ui.exe" : "copy-any-ui";
  const source = join(resolve(from), all ? platform : "", file);
  if (!existsSync(source)) throw new Error(`${source} is missing`);
  mkdirSync(join(dist, "bin", platform), { recursive: true });
  copyFileSync(source, join(dist, "bin", platform, file));
  chmodSync(join(dist, "bin", platform, file), 0o755);
}

copyFileSync(join(here, "bin/copy-any-ui.js"), join(dist, "bin/copy-any-ui.js"));
for (const file of ["LICENSE", "NOTICE"]) copyFileSync(join(root, file), join(dist, file));

// Pictures and links in the README point into the repository; npm needs them in full.
const repo = "poyrazavsever/copy-any-ui";
const readme = readFileSync(join(root, "README.md"), "utf8")
  .replace(/(src|srcset)="(?!https?:)([^"]+)"/g, `$1="https://raw.githubusercontent.com/${repo}/main/$2"`)
  .replace(/href="(?!https?:|#)([^"]+)"/g, `href="https://github.com/${repo}/blob/main/$1"`)
  .replace(/\]\((?!https?:|#)([^)]+)\)/g, `](https://github.com/${repo}/blob/main/$1)`);
writeFileSync(join(dist, "README.md"), readme);

const version = readFileSync(join(root, "Cargo.toml"), "utf8").match(/^version = "(.+)"/m)[1];
const manifest = JSON.parse(readFileSync(join(here, "package.json"), "utf8"));
writeFileSync(join(dist, "package.json"), `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
console.log(`copy-any-ui ${version} is in npm/dist`);
