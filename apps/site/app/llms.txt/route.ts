import { llmsIndex } from "@/lib/llms";
import { DEMO_COUNT, TOPICS } from "../(site)/motion/topics";

export function GET() {
  return new Response(llmsIndex(DEMO_COUNT, TOPICS.length), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
