import type { ReactNode } from "react";
import { Aurora } from "@/components/motion/aurora";
import { Beams } from "@/components/motion/beams";
import { Blueprint } from "@/components/motion/blueprint";
import { CheckerWave } from "@/components/motion/checker-wave";
import { Constellation } from "@/components/motion/constellation";
import { Contours } from "@/components/motion/contours";
import { DitherGradient } from "@/components/motion/dither-gradient";
import { DotGlow } from "@/components/motion/dot-glow";
import { DotRipple } from "@/components/motion/dot-ripple";
import { Grain } from "@/components/motion/grain";
import { GridPattern } from "@/components/motion/grid-pattern";
import { Halftone } from "@/components/motion/halftone";
import { MeshGradient } from "@/components/motion/mesh-gradient";
import { Particles } from "@/components/motion/particles";
import { PerspectiveGrid } from "@/components/motion/perspective-grid";
import { Stripes } from "@/components/motion/stripes";
import { Waves } from "@/components/motion/waves";

export interface BackgroundPattern {
  slug: string;
  title: string;
  /** What to look for, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

/** Colours with real hue, since the lab's own theme is black and white. */
const VIVID: [string, string, string, string] = [
  "oklch(0.70 0.18 285)",
  "oklch(0.78 0.13 215)",
  "oklch(0.82 0.14 160)",
  "oklch(0.76 0.16 35)",
];

/**
 * A hero over the background. The paragraph is what the test checks for contrast, and
 * [data-bg] wraps everything that moves.
 */
const hero = (
  background: ReactNode,
  opts: { tall?: boolean; className?: string; mutedText?: boolean } = {},
) => (
  <section className="mx-auto grid max-w-5xl px-6 py-12">
    <div
      data-bg
      className={`relative isolate grid place-items-center overflow-hidden rounded-3xl border px-8 text-center ${opts.tall ? "min-h-[34rem]" : "min-h-[28rem]"} ${opts.className ?? ""}`}
    >
      {background}
      <div className="grid max-w-xl gap-4">
        <h2 className="font-heading text-4xl font-bold sm:text-5xl">Interfaces that feel right</h2>
        <p
          data-text-probe
          className={`text-lg ${opts.mutedText ? "text-muted-foreground" : "text-foreground/85"}`}
        >
          drapeui reads your design file and turns it into a theme: fonts, colours and motion that
          fit together, so every page feels like the same product.
        </p>
      </div>
    </div>
  </section>
);

export const BACKGROUNDS: BackgroundPattern[] = [
  {
    slug: "aurora",
    title: "Soft colours that drift",
    hint: "Three blurred blobs of colour drift slowly behind the hero. Read the paragraph: the words should stay easy to read the whole time.",
    render: () => hero(<Aurora colors={VIVID.slice(0, 3)} opacity={0.45} duration="16s" />),
  },
  {
    slug: "mesh",
    title: "A mesh of colours that mixes slowly",
    hint: "Four colours drift around each other on loops of different lengths, so the mix never repeats exactly.",
    render: () => hero(<MeshGradient colors={VIVID} opacity={0.55} />),
  },
  {
    slug: "grain",
    title: "Grain over a colour wash",
    hint: "A still film-grain texture over a gradient, so the colour feels printed rather than digital. Nothing moves.",
    render: () =>
      hero(
        <>
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background: `linear-gradient(135deg, ${VIVID[0]}, ${VIVID[3]})`,
              opacity: 0.35,
            }}
          />
          <Grain strength={0.35} />
        </>,
      ),
  },
  {
    slug: "grid",
    title: "A grid that fades at the edges",
    hint: "Faint grid lines behind the hero, fading toward the edges and panning very slowly.",
    render: () => hero(<GridPattern pan="40s" />),
  },
  {
    slug: "dot-glow",
    title: "Dots that light up around the pointer",
    hint: "Move the mouse over the section: the dots near the pointer light up in colour and fade back as you move on. On a phone only the quiet grid shows.",
    render: () => (
      <section className="mx-auto grid max-w-5xl px-6 py-12">
        <DotGlow
          color={VIVID[0]}
          className="grid min-h-[28rem] place-items-center overflow-hidden rounded-3xl border px-8 text-center"
        >
          <div data-bg className="grid max-w-xl gap-4">
            <h2 className="font-heading text-4xl font-bold sm:text-5xl">
              Interfaces that feel right
            </h2>
            <p data-text-probe className="text-lg text-foreground/85">
              drapeui reads your design file and turns it into a theme: fonts, colours and motion
              that fit together, so every page feels like the same product.
            </p>
          </div>
        </DotGlow>
      </section>
    ),
  },
  {
    slug: "beams",
    title: "Light running along thin lines",
    hint: "Faint curves lead in from both sides, and now and then a short light runs along one, each on its own beat.",
    render: () => hero(<Beams color={VIVID[1]} />),
  },
  {
    slug: "particles",
    title: "Dust drifting in the light",
    hint: "Small dots drift slowly, with faint lines between close ones. Scroll it out of view: it stops drawing.",
    render: () => (
      <>
        {hero(<Particles color="oklch(0.55 0.05 260)" />)}
        <div className="h-[140vh]" aria-hidden />
      </>
    ),
  },
  {
    slug: "waves",
    title: "Waves rolling along the bottom",
    hint: "Three layers of waves roll at different speeds along the bottom edge, which gives the water depth.",
    render: () => hero(<Waves color={VIVID[1]} />),
  },
  {
    slug: "perspective-grid",
    title: "A floor gliding toward you",
    hint: "Grid lines stretch to a horizon and glide slowly toward you, fading out in the distance.",
    render: () => hero(<PerspectiveGrid color="oklch(0.70 0.18 285 / 0.5)" />, { tall: true }),
  },
  {
    slug: "busy-behind-text",
    title: "Strong colour behind the words (anti-pattern)",
    hint: "The same drifting colours at full strength: as the blobs pass under the paragraph, the grey words nearly disappear.",
    render: () =>
      hero(
        <Aurora
          colors={["oklch(0.55 0.22 285)", "oklch(0.6 0.2 250)", "oklch(0.5 0.2 330)"]}
          opacity={1}
          duration="8s"
        />,
        { mutedText: true },
      ),
  },
  {
    slug: "heavy-paint",
    title: "A background that never rests (anti-pattern)",
    hint: "A gradient that sweeps fast and changes its blur as it goes. Turn on reduced motion: it keeps moving, because nothing tells it to stop. Fast, wide motion behind content is what makes some people feel sick.",
    render: () => (
      <>
        {hero(<div aria-hidden className="lab-heavy" />)}
        <style>{`
          .lab-heavy { position: absolute; inset: -10%; z-index: -1; pointer-events: none;
            background: linear-gradient(120deg, ${VIVID.join(", ")}, ${VIVID[0]}); background-size: 400% 400%;
            opacity: 0.4; animation: lab-heavy 3s linear infinite alternate; }
          @keyframes lab-heavy { from { background-position: 0% 50%; filter: blur(30px) saturate(1); }
            to { background-position: 100% 50%; filter: blur(70px) saturate(1.6); } }
        `}</style>
      </>
    ),
  },
  {
    slug: "dot-ripple",
    title: "Dots that ripple from the pointer",
    hint: "Move the mouse across the section, or tap it: rings run outward through the dot grid, swelling and tinting the dots they pass. Left alone, a ring starts by itself now and then.",
    render: () => hero(<DotRipple accent={VIVID[0]} />),
  },
  {
    slug: "stripes",
    title: "Diagonal stripes sliding by",
    hint: "Thin diagonal lines slide slowly sideways around the edges, like a work-in-progress sign. The middle is cleared, so the paragraph sits on a calm patch.",
    render: () => hero(<Stripes gap={12} speed="3s" />),
  },
  {
    slug: "contours",
    title: "Contour lines that drift",
    hint: "Rings of a hiking map sit around the corners, every fifth one heavier. Each hill drifts and turns very slowly on its own loop, so the map seems to shift under the page.",
    render: () => hero(<Contours />),
  },
  {
    slug: "blueprint",
    title: "A blueprint with a scanning line",
    hint: "Drafting paper with a fine and a coarse grid and two drawn parts in the corners. A scanner line sweeps slowly from top to bottom, leaving a short wash behind it. Switch the theme: the paper turns navy.",
    render: () => hero(<Blueprint />),
  },
  {
    slug: "halftone",
    title: "A halftone print that breathes",
    hint: "Dots, large where the colour is strong and shrinking to nothing where it fades, like a printed poster. The light that sizes them circles slowly round the corners; the middle stays clear.",
    render: () => hero(<Halftone color="oklch(0.62 0.2 285 / 0.5)" />),
  },
  {
    slug: "checker-wave",
    title: "A wave through a checkerboard",
    hint: "Each square shrinks, turns and grows a moment after its neighbour, so a diagonal swell crosses the board corner to corner, again and again.",
    render: () => hero(<CheckerWave />),
  },
  {
    slug: "constellation",
    title: "Constellations that redraw themselves",
    hint: "Points sway around their homes, each joined to its two nearest. As they sway, links fade out and new ones fade in. Scroll it out of view: it stops drawing.",
    render: () => (
      <>
        {hero(<Constellation />)}
        <div className="h-[140vh]" aria-hidden />
      </>
    ),
  },
  {
    slug: "dither",
    title: "A dithered gradient",
    hint: "Two colours spread from slowly drifting pools, drawn with an ordered dither instead of smooth blending, so the fade is a fine even texture with no banding, like an early computer screen.",
    render: () => hero(<DitherGradient colors={[VIVID[0], VIVID[3]]} opacity={0.5} />),
  },
];
