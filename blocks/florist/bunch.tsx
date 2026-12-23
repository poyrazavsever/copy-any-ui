"use client";

import type { CSSProperties } from "react";
import s from "./florist.module.css";
import { type Bloom, blooms, LEAVES, PLACES, type Stems } from "./stems";

type Holder = "jar" | "kraft" | "ribbon";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Stem(props: { bloom: Bloom; a: number; l: number; z: number; flip?: boolean; i: number }) {
  const { bloom, a, l, z, flip, i } = props;
  const b = blooms[bloom];
  const h = (b.size * b.h) / b.w;
  const leaf = bloom === "eucalyptus";
  // Blooms that face you turn a little each, so no two look stamped.
  const turn = b.lean + (b.y < 0.9 ? ((i * 47) % 60) - 30 - a * 0.6 : 0);
  return (
    <div
      className={s.stem}
      data-bloom={bloom}
      style={vars({
        "--a": `${a}deg`,
        "--l": l,
        "--n": (a * 0.55).toFixed(1),
        "--i": i,
        zIndex: z,
      })}
    >
      <div className={s.sway} style={vars({ "--pace": `${4.6 + ((i * 7) % 5) * 0.55}s` })}>
        <svg className={s.stalk} viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={i % 2 ? "M10 100C15 66 5 34 10 0" : "M10 100C5 66 15 34 10 0"} />
          <path d={i % 2 ? "M10 100C15 66 5 34 10 0" : "M10 100C5 66 15 34 10 0"} />
        </svg>
        {/* biome-ignore lint/performance/noImgElement: small local cut-outs, sized by the bunch */}
        <img
          src={`/blocks/florist/${bloom}.webp`}
          alt=""
          width={b.w}
          height={b.h}
          style={vars({
            "--w": b.size,
            "--x": (-b.x * b.size).toFixed(1),
            "--y": (-l - b.y * h).toFixed(1),
            transformOrigin: `${b.x * 100}% ${b.y * 100}%`,
            transform: `${flip ? "scaleX(-1) " : ""}rotate(${turn.toFixed(1)}deg)`,
          })}
          data-leaf={leaf || undefined}
        />
      </div>
    </div>
  );
}

/** The same bunch as flat silhouettes: the hard sunlit shadow on the wall behind it. */
function Shade({ stems }: { stems: Stems }) {
  const all = [
    ...stems.flowers.map((bloom, i) => ({ bloom, ...PLACES[i] })),
    ...LEAVES.slice(0, stems.leaves).map((p) => ({ bloom: "eucalyptus" as const, ...p })),
  ];
  return (
    <svg className={s.shade} viewBox="0 0 600 770" aria-hidden="true">
      {all.map((p, i) => {
        if (!p.bloom) return null;
        const b = blooms[p.bloom];
        const h = (b.size * b.h) / b.w;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: places are fixed
          <g key={i} transform={`translate(300 505) rotate(${p.a})`}>
            <path d={`M0 0V${-p.l}`} />
            <image
              href={`/blocks/florist/${p.bloom}-shade.webp`}
              width={b.size}
              height={h}
              x={-b.x * b.size}
              y={-p.l - b.y * h}
              transform={`${"flip" in p && p.flip ? `scale(-1 1) ` : ""}rotate(${b.lean} 0 ${-p.l})`}
            />
          </g>
        );
      })}
      <path
        className={s.shadeBody}
        d="M232 490H368V530Q388 545 388 570V738Q388 756 370 756H230Q212 756 212 738V570Q212 545 232 530Z"
      />
    </svg>
  );
}

function Feet({ stems, spread, to }: { stems: Stems; spread: number; to: number }) {
  const used = [
    ...stems.flowers.flatMap((f, i) => (f ? [PLACES[i].a] : [])),
    ...LEAVES.slice(0, stems.leaves).map((p) => p.a),
  ];
  return used.map((a, i) => (
    <path
      key={a}
      className={s.foot}
      d={`M${(300 + a * 0.55).toFixed(1)} 500L${(300 - a * spread + ((i * 13) % 9) - 4).toFixed(1)} ${to - ((i * 17) % 26)}`}
    />
  ));
}

/** The sway only runs while the bunch is on or close to the screen. */
function swayNearScreen(el: HTMLDivElement | null) {
  if (!el) return;
  const seen = new IntersectionObserver(
    ([e]) => el.toggleAttribute("data-near", e.isIntersecting),
    { rootMargin: "120px" },
  );
  seen.observe(el);
  return () => seen.disconnect();
}

export function Bunch(props: {
  stems: Stems;
  holder?: Holder;
  sway?: boolean;
  shade?: boolean;
  label?: string;
}) {
  const { stems, holder = "jar", sway, shade = true, label } = props;
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the label only comes with role="img"
    <div
      className={s.bunch}
      ref={sway ? swayNearScreen : undefined}
      data-holder={holder}
      data-sway={sway || undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {shade && <Shade stems={stems} />}

      <svg className={s.back} viewBox="0 0 600 770" aria-hidden="true">
        {holder === "jar" ? (
          <g className={s.jarBack}>
            <path d="M234 492H366V530Q386 546 386 572V736Q386 754 368 754H232Q214 754 214 736V572Q214 546 234 530Z" />
            <path className={s.water} d="M214 610H386V736Q386 754 368 754H232Q214 754 214 736Z" />
            <Feet stems={stems} spread={0.95} to={738} />
          </g>
        ) : (
          <g>
            <Feet stems={stems} spread={holder === "kraft" ? 0.7 : 1.05} to={752} />
          </g>
        )}
      </svg>
      {holder === "kraft" && <span className={`${s.paper} ${s.sheetBack}`} />}

      {LEAVES.slice(0, stems.leaves).map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: places are fixed
        <Stem key={`leaf-${i}`} bloom="eucalyptus" {...p} i={i + 3} />
      ))}
      {stems.flowers.map(
        (bloom, i) =>
          // biome-ignore lint/suspicious/noArrayIndexKey: places are fixed
          bloom && <Stem key={`flower-${i}`} bloom={bloom} {...PLACES[i]} i={i} />,
      )}

      {holder === "jar" && (
        <svg className={s.front} viewBox="0 0 600 770" aria-hidden="true">
          <path
            className={s.glass}
            d="M234 492H366V530Q386 546 386 572V736Q386 754 368 754H232Q214 754 214 736V572Q214 546 234 530Z"
          />
          <path
            className={s.rim}
            d="M229 488H371Q376 488 376 494V508Q376 514 371 514H229Q224 514 224 508V494Q224 488 229 488Z"
          />
          <path className={s.gloss} d="M222 580Q222 560 240 548V742H232Q222 742 222 734Z" />
          <path className={s.gloss} d="M378 580Q378 560 364 550V742H370Q378 742 378 734Z" />
          <path
            className={s.shine}
            d="M229 586Q230 570 238 562Q236 580 236 600V706Q230 712 229 700Z"
          />
          <path className={s.shine} d="M371 600Q374 640 371 668Q367 640 371 600Z" />
          <path className={s.shine} d="M234 494H288V499H234Z" />
          <path className={s.thread} d="M226 501H374M226 507.500H374M236 522H364" />
          <path className={s.level} d="M215 610Q300 617 385 610" />
        </svg>
      )}
      {holder === "kraft" && (
        <>
          <span className={`${s.paper} ${s.sheetLeft}`} />
          <span className={`${s.paper} ${s.sheetRight}`} />
          <svg className={s.front} viewBox="0 0 600 770" aria-hidden="true">
            <path
              className={s.string}
              pathLength={1}
              d="M262 603Q300 616 340 602M261 611Q300 624 341 610"
            />
            <path
              className={s.string}
              pathLength={1}
              d="M302 612C262 560 214 578 226 604C236 624 280 622 302 612C344 566 392 574 382 602C372 624 326 622 302 612C290 640 270 664 262 694M302 612C318 640 334 660 350 684"
            />
          </svg>
        </>
      )}
      {holder === "ribbon" && (
        <svg className={s.front} viewBox="0 0 600 770" aria-hidden="true">
          <path
            className={s.ribbonDark}
            d="M322 560C372 610 330 668 392 724L426 716C378 660 398 600 340 540Z"
          />
          <path className={s.ribbon} d="M262 500H340L346 586H256Z" />
          <path className={s.ribbonLine} d="M261 520L342 512M259 542L344 534M258 564L345 556" />
          <path
            className={s.ribbon}
            d="M310 566C340 640 262 672 290 752L322 744C304 676 372 630 338 556Z"
          />
        </svg>
      )}
    </div>
  );
}
