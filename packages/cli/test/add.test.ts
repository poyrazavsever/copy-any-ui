import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { add, listBlocks } from "../src/add.js";

const law = {
  name: "law",
  title: "Law firm landing page",
  dependencies: ["lucide-react"],
  files: [
    {
      target: "components/blocks/law/index.tsx",
      content:
        'const a = `https://drapeui.com/pages/law/${"statue"}.webp`;\nexport default function LawPage() {}\n',
    },
    { target: "components/blocks/law/law.module.css", content: ".a{}" },
  ],
  meta: {
    component: "LawPage",
    page: "https://drapeui.com/blocks/pages/law",
    pictures: [
      { url: "https://drapeui.com/pages/law/", folder: "blocks/law", files: ["statue.webp"] },
    ],
    credits: [],
  },
};
const evil = {
  ...law,
  files: [{ target: "components/../../outside.ts", content: "" }],
};
const broken = {
  ...law,
  meta: { ...law.meta, pictures: [{ ...law.meta.pictures[0], files: ["gone.webp"] }] },
};

let server: Server;
let registry: string;
beforeAll(async () => {
  const pages: Record<string, unknown> = {
    "/r/law.json": law,
    "/r/evil.json": evil,
    "/r/broken.json": broken,
    "/r/registry.json": { items: [{ name: "law", title: law.title, categories: ["pages"] }] },
  };
  server = createServer((req, res) => {
    const url = req.url ?? "";
    if (url === "/pages/law/statue.webp") return res.end(Buffer.from([1, 2, 255]));
    if (!pages[url]) res.statusCode = 404;
    res.end(JSON.stringify(pages[url] ?? {}));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  registry = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

function project(files: Record<string, string> = {}) {
  const root = mkdtempSync(join(tmpdir(), "drapeui-add-"));
  writeFileSync(join(root, "package.json"), '{"dependencies":{"next":"16"}}');
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

describe("add", () => {
  it("copies the code and pictures and points the code at the local pictures", async () => {
    const cwd = project();
    const result = await add("law", { cwd, registry });
    const code = readFileSync(join(cwd, "components/blocks/law/index.tsx"), "utf8");
    expect(code).toContain('`/blocks/law/${"statue"}.webp`');
    expect(code).not.toContain("drapeui.com");
    expect([...readFileSync(join(cwd, "public/blocks/law/statue.webp"))]).toEqual([1, 2, 255]);
    expect(result.missingPackages).toEqual(["lucide-react"]);
    expect(result.importLine).toBe('import LawPage from "@/components/blocks/law";');
    expect(result.isNext).toBe(true);
  });

  it("follows components.json and a src folder", async () => {
    const cwd = project({
      "components.json": '{"aliases":{"components":"~/ui/parts"}}',
      "src/app/globals.css": "",
    });
    const result = await add("law", { cwd, registry });
    expect(existsSync(join(cwd, "src/ui/parts/blocks/law/index.tsx"))).toBe(true);
    expect(result.importLine).toContain('"~/ui/parts/blocks/law"');
  });

  it("keeps a block that is already there unless forced", async () => {
    const cwd = project({ "components/blocks/law/index.tsx": "mine" });
    await expect(add("law", { cwd, registry })).rejects.toThrow("already there");
    expect(readFileSync(join(cwd, "components/blocks/law/index.tsx"), "utf8")).toBe("mine");
    await add("law", { cwd, registry, force: true });
    expect(readFileSync(join(cwd, "components/blocks/law/index.tsx"), "utf8")).not.toBe("mine");
  });

  it("writes nothing on a dry run, a missing picture or a path outside the project", async () => {
    const cwd = project();
    await add("law", { cwd, registry, write: false });
    await expect(add("broken", { cwd, registry })).rejects.toThrow("Nothing was written");
    await expect(add("evil", { cwd, registry })).rejects.toThrow("outside the project");
    expect(existsSync(join(cwd, "components"))).toBe(false);
    expect(existsSync(join(cwd, "public"))).toBe(false);
  });

  it("suggests a name for an unknown block and refuses odd ones", async () => {
    const cwd = project();
    await expect(add("lawyer", { cwd, registry })).rejects.toThrow("Did you mean law?");
    await expect(add("../law", { cwd, registry })).rejects.toThrow("isn't the name of a block");
  });

  it("lists the blocks", async () => {
    expect((await listBlocks(registry)).map((b) => b.name)).toEqual(["law"]);
  });
});
