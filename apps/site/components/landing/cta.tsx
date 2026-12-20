import Link from "next/link";
import { GitHubIcon } from "@/components/icons";
import { EnterLines } from "@/components/motion/enter-lines";
import { Magnetic } from "@/components/motion/magnetic";
import { RevealOnScroll } from "@/components/motion/reveal-on-scroll";
import { REPO } from "@/lib/designs";
import { CommandButton } from "./command-button";
import { PixelField } from "./pixel-field";

/** The closing horizon: the same light as the hero, one command, the repo. */
export function Cta() {
  return (
    <section className="dark relative isolate overflow-hidden bg-[var(--ink)] text-white">
      <PixelField />
      <div className="relative mx-auto flex min-h-[70svh] max-w-4xl flex-col items-center justify-center px-5 py-32 text-center">
        <RevealOnScroll>
          <EnterLines
            as="h2"
            className="text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1] tracking-[-0.035em]"
            lines={[
              <>Your app, in the design</>,
              <>
                you <span className="serif">love.</span>
              </>,
            ]}
          />
        </RevealOnScroll>
        <p className="mt-6 max-w-md text-white/60">
          One command. Light and dark, contrast checked, motion with a character. Undo any time.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <CommandButton command="npx drapeui apply harbor" />
          <Magnetic strength={0.25}>
            <a
              href={REPO}
              className="label inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 text-[var(--ink)] transition-colors hover:bg-white/90"
            >
              <GitHubIcon className="size-3.5" /> Star on GitHub
            </a>
          </Magnetic>
        </div>
        <Link href="/docs" className="label mt-6 text-white/50 hover:text-white">
          Read the docs →
        </Link>
      </div>
    </section>
  );
}
