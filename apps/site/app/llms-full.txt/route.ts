import { readFileSync } from "node:fs";
import { join } from "node:path";
import { llmsFull } from "@/lib/llms";
import { TOPICS } from "../(site)/motion/topics";

// Read once while building: the route is static, so the README is not needed at run time.
const readme = readFileSync(join(process.cwd(), "../../README.md"), "utf8");

export function GET() {
  const motion = TOPICS.map((t) => ({
    name: t.name,
    key: t.key,
    count: t.items.filter((i) => !i.anti).length,
  }));
  return new Response(llmsFull(readme, motion), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
