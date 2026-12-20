import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { Typewriter } from "@/components/motion/typewriter";

const asks = [
  "make this app look like Citrus",
  "give it a calm, editorial feel",
  "add a hold-to-delete button",
  "write a DESIGN.md from our brand colours",
  "make the hero headline rise in, line by line",
];

/** Agents: what you'd say, and the two ways to give your agent the skills. */
export function Agents() {
  return (
    <section id="agents" className="dark scroll-mt-14 bg-[var(--ink)] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <RevealOnScroll>
          <p className="label inline-flex items-center gap-2 text-white/50">
            <span className="size-1.5 rounded-full bg-[var(--ice)]" /> Agents
          </p>
          <h2 className="mt-6 text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.1] tracking-[-0.025em]">
            Made for your <span className="serif">coding agent.</span>{" "}
            <span className="text-white/45">
              The drapeui Agent Skills teach it to dry-run first, read the report, write a DESIGN.md
              from a description, add motion, and art-direct a page.
            </span>
          </h2>
          <Link
            href="/docs/agents"
            className="label mt-6 inline-flex items-center gap-1.5 text-white/70 hover:text-white"
          >
            Set up your agent <ArrowNudge />
          </Link>
        </RevealOnScroll>

        <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#060b18] shadow-[0_40px_100px_-40px_rgb(86_175_248/0.4)]">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="label ml-3 text-white/40">your agent</span>
          </div>
          <div className="min-h-28 px-5 py-6 font-mono text-sm text-white/85">
            <span className="text-[var(--sky)]">&gt; </span>
            <Typewriter lines={asks} loop speed={45} pause={1800} />
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-3 border-t border-white/10 p-5">
            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <span className="label text-white/40">Claude Code</span>
              <CopyCommand
                command="/plugin install drapeui --marketplace poyrazavsever/drapeui"
                className="border-white/10 bg-white/[0.04] text-white [&_button]:text-white/60 [&_span]:text-white/40"
              />
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-1.5">
              <span className="label text-white/40">Codex, Cursor, Gemini CLI, Copilot</span>
              <CopyCommand
                command="npx skills add poyrazavsever/drapeui"
                className="border-white/10 bg-white/[0.04] text-white [&_button]:text-white/60 [&_span]:text-white/40"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
