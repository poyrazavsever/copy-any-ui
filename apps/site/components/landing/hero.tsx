import Link from "next/link";
import { DotGlow } from "@/components/motion/dot-glow";
import { EnterLines } from "@/components/motion/enter-lines";
import { Grain } from "@/components/motion/grain";
import { Magnetic } from "@/components/motion/magnetic";
import { Scramble } from "@/components/motion/scramble";
import { Shimmer } from "@/components/motion/shimmer";
import { landingPages } from "@/lib/landing-pages";
import { CommandButton } from "./command-button";
import { PixelField } from "./pixel-field";

export function Hero() {
  return (
    <section className="dark relative isolate -mt-14 overflow-hidden bg-[var(--ink)] text-white">
      <PixelField />
      <Grain strength={0.06} />
      <DotGlow color="var(--sky)" cell={24} radius={180} className="relative">
        <div className="mx-auto flex min-h-[84svh] max-w-5xl flex-col items-center justify-center px-5 pt-32 pb-40 text-center">
          <a
            href="/designs#pages"
            className="label inline-flex items-center gap-2 rounded-sm border border-white/10 bg-white/[0.04] px-2.5 py-1 text-white/70 backdrop-blur transition-colors hover:text-white"
          >
            <span className="size-1.5 rounded-full bg-[var(--sky)] shadow-[0_0_8px_var(--sky)]" />
            <Scramble text={`New: ${landingPages.length} landing pages to copy`} />
          </a>

          <EnterLines
            delay="120ms"
            className="mt-8 text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.035em]"
            lines={[
              <>
                Drape <span className="serif">any design</span>
              </>,
              <>
                over your <span className="serif">app</span>.
              </>,
            ]}
          />

          <p className="mt-7 max-w-xl text-pretty text-base text-white/60 sm:text-lg">
            drapeui reads a DESIGN.md and dresses your shadcn/ui app in it: colours for light and
            dark mode, corner radius, motion and fonts. One command. It just fits.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Magnetic strength={0.25}>
              <Shimmer
                nativeButton={false}
                render={<Link href="/designs" />}
                className="label h-10 rounded-md bg-white px-5 text-[var(--ink)] hover:bg-white/90"
              >
                Browse designs
              </Shimmer>
            </Magnetic>
            <CommandButton command="npx drapeui apply harbor" />
          </div>
        </div>
      </DotGlow>
    </section>
  );
}
