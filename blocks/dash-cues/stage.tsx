"use client";

import { memo, type RefObject } from "react";
import s from "./dash-cues.module.css";
import type { Values } from "./mover";
import { figures, pieces } from "./pieces";
import { type Bar, barNames, type Cast, castNames, lampNames, type Picture, trims } from "./show";

/** Scenery behind the company and scenery in front of it, each from back to front. */
const behind = ["moon", "roofs", "kitchen"] as const;
const before = ["boat", "waves", "lanterns"] as const;

const grid = (i: number) => 13 + i * 3.6;
const shaft = (i: number) => 766 + i * 18;
/** One rope, one length: what the bar goes down, the weight goes up. */
const weightAt = (bar: Bar, y: number) => 512 - trims[bar].load - (y - trims[bar].out);

/** Where each colour falls (on the cloth and floor) and the beam it makes in the haze. */
const lights = {
  amber: { from: 168, beam: "M160 312H176L420 540H96Z", x: 232, y: 452, rx: 330, ry: 200 },
  cyan: { from: 592, beam: "M584 312H600L672 540H330Z", x: 520, y: 442, rx: 360, ry: 210 },
  rose: { from: 268, beam: "M262 312H274L560 540H300Z", x: 380, y: 540, rx: 460, ry: 220 },
  lime: { from: 492, beam: "M486 312H498L452 540H262Z", x: 356, y: 520, rx: 190, ry: 190 },
} as const;

/** Writes one moment of the show into the drawing. */
export function pose(svg: SVGSVGElement, v: Values, moving: Set<string>) {
  for (const el of svg.querySelectorAll<SVGElement>("[data-bar]")) {
    const bar = el.dataset.bar as Bar;
    el.setAttribute("transform", `translate(0 ${v[bar].toFixed(2)})`);
  }
  for (const el of svg.querySelectorAll<SVGElement>("[data-rig]")) {
    const bar = el.dataset.rig as Bar;
    el.toggleAttribute("data-moving", moving.has(bar));
    const top = weightAt(bar, v[bar]);
    for (const part of el.children) {
      const kind = (part as SVGElement).dataset.part;
      if (kind === "drop") part.setAttribute("y2", v[bar].toFixed(2));
      if (kind === "haul") part.setAttribute("y2", top.toFixed(2));
      if (kind === "weight") part.setAttribute("transform", `translate(0 ${top.toFixed(2)})`);
    }
  }
  for (const el of svg.querySelectorAll<SVGElement>("[data-lamp]"))
    el.setAttribute("opacity", Math.max(0, v[el.dataset.lamp as string]).toFixed(3));
  for (const el of svg.querySelectorAll<SVGElement>("[data-cast]")) {
    const who = el.dataset.cast as string;
    // A small bob at walking pace, only while somebody is on the way.
    const bob = moving.has(who) ? -Math.abs(Math.sin(v[who] / 9)) * 3 : 0;
    el.setAttribute("transform", `translate(${v[who].toFixed(2)} ${(532 + bob).toFixed(2)})`);
  }
}

const Drawing = memo(function Drawing({ start }: { start: Values }) {
  const body = (bar: Bar) => (
    <g key={bar}>
      <g className={s.rig} data-rig={bar}>
        {pieces[bar].lines.map((x) => (
          <line
            key={x}
            data-part="drop"
            x1={x}
            x2={x}
            y1={grid(barNames.indexOf(bar))}
            y2={start[bar]}
          />
        ))}
      </g>
      <g data-bar={bar} transform={`translate(0 ${start[bar]})`}>
        <path className={s.batten} d={`M${pieces[bar].bar[0]} 0H${pieces[bar].bar[1]}`} />
        {pieces[bar].art}
      </g>
    </g>
  );
  // Light of its own is added on top of everything, so whatever stands in front covers it in black.
  const shine = (bar: Bar) => (
    <g key={bar} data-bar={bar} transform={`translate(0 ${start[bar]})`}>
      <path d={pieces[bar].shape} />
      {pieces[bar].glow}
    </g>
  );
  const person = (who: Cast) => (
    <g key={who} data-cast={who} transform={`translate(${start[who]} 532)`}>
      {figures[who]}
    </g>
  );
  return (
    <>
      <defs>
        {lampNames.map((l) => (
          <g key={l}>
            <radialGradient id={`cue-pool-${l}`}>
              <stop offset="0" stopColor={`var(--${l})`} />
              <stop offset=".45" stopColor={`var(--${l})`} stopOpacity=".72" />
              <stop offset="1" stopColor={`var(--${l})`} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`cue-beam-${l}`} x2="0" y2="1">
              <stop offset="0" stopColor={`var(--${l})`} stopOpacity=".62" />
              <stop offset=".5" stopColor={`var(--${l})`} stopOpacity=".18" />
              <stop offset="1" stopColor={`var(--${l})`} stopOpacity="0" />
            </linearGradient>
          </g>
        ))}
        <radialGradient id="cue-moon">
          <stop offset=".38" stopColor="#dfe6ff" stopOpacity=".5" />
          <stop offset="1" stopColor="#9fb4ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cue-fire">
          <stop offset="0" stopColor="#ff9d3c" stopOpacity=".55" />
          <stop offset="1" stopColor="#ff9d3c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="cue-house">
          <path d="M34 40H726V540H34Z" />
        </clipPath>
        <clipPath id="cue-open">
          <path d="M64 296H696V540H64Z" />
        </clipPath>
      </defs>

      <g clipPath="url(#cue-house)">
        <path className={s.house} d="M34 40H726V540H34Z" />
        <path className={s.cloth} d="M64 296H696V514H64Z" />
        <path className={s.floor} d="M64 514H696V540H64Z" />
        {behind.map(body)}
        {castNames.map(person)}
        {before.map(body)}
        <path className={s.dim} d="M34 40H726V296H34Z" />
        <g className={s.map} clipPath="url(#cue-open)">
          <path className={s.dark} d="M64 296H696V540H64Z" />
          {lampNames.map((l) => (
            <g key={l} className={s.add} data-lamp={l} opacity={start[l]}>
              <ellipse
                cx={lights[l].x}
                cy={lights[l].y}
                rx={lights[l].rx}
                ry={lights[l].ry}
                fill={`url(#cue-pool-${l})`}
              />
            </g>
          ))}
        </g>
        <g className={s.glow} clipPath="url(#cue-open)">
          {behind.map(shine)}
          <g className={s.black}>{castNames.map(person)}</g>
          {before.map(shine)}
          {lampNames.map((l) => (
            <path
              key={l}
              data-lamp={l}
              opacity={start[l]}
              d={lights[l].beam}
              fill={`url(#cue-beam-${l})`}
            />
          ))}
        </g>
      </g>

      {/* Masking at the sides, then the opening the audience looks through. */}
      <path className={s.leg} d="M34 296H72V540H34ZM688 296H726V540H688Z" />
      <path
        className={s.fold}
        d="M43 298V540M53 298V540M63 298V540M697 298V540M707 298V540M717 298V540"
      />
      <path className={s.edge} d="M72 540V296H688V540" />
      <path className={s.deck} d="M18 540H880V546H18Z" />

      {/* The lamps on their own bar. */}
      <path className={s.electric} d="M84 304H676" />
      {lampNames.map((l) => (
        <g key={l} transform={`translate(${lights[l].from} 304)`}>
          <path className={s.can} d="M-9 0H9L7 13H-7Z" />
          <ellipse className={s.lens} cy="13" rx="7" ry="2.4" />
          <ellipse data-lamp={l} opacity={start[l]} cy="13" rx="7" ry="2.4" fill={`var(--${l})`} />
        </g>
      ))}

      {/* Ropes: up from the bar, along the grid, down to the weight. */}
      <path className={s.beam} d="M18 36H34V546H18ZM726 36H742V546H726ZM864 36H880V546H864Z" />
      {barNames.map((bar, i) => {
        const [a, b] = pieces[bar].bar;
        const y = start[bar];
        const top = weightAt(bar, y);
        const load = trims[bar].load;
        return (
          <g key={bar} className={s.rig} data-rig={bar}>
            <path d={`M${pieces[bar].lines[0]} ${grid(i)}H${shaft(i)}`} />
            {pieces[bar].lines.map((x) => (
              <line key={x} className={s.busy} data-part="drop" x1={x} x2={x} y1={grid(i)} y2={y} />
            ))}
            <line data-part="haul" x1={shaft(i)} x2={shaft(i)} y1={grid(i)} y2={top} />
            {[...pieces[bar].lines, shaft(i)].map((x) => (
              <circle key={x} cx={x} cy={grid(i)} r="2.2" />
            ))}
            <g data-part="weight" transform={`translate(0 ${top})`}>
              <rect x={shaft(i) - 6} width="12" height={load} rx="2" />
              <path
                className={s.brick}
                d={Array.from(
                  { length: Math.floor(load / 8) - 1 },
                  (_, k) => `M${shaft(i) - 6} ${(k + 1) * 8}h12`,
                ).join("")}
              />
            </g>
            <path
              data-bar={bar}
              className={`${s.batten} ${s.busy}`}
              transform={`translate(0 ${y})`}
              d={`M${a} 0H${b}`}
            />
          </g>
        );
      })}
    </>
  );
});

/** Where things will be after the cue that stands by: dashed outlines of what comes in. */
function Ghost({ now, then }: { now: Picture; then: Picture }) {
  return (
    <g className={s.ghost}>
      {barNames
        .filter((b) => !now.bars[b] && then.bars[b])
        .map((b) => (
          <path key={b} transform={`translate(0 ${trims[b].in})`} d={pieces[b].shape} />
        ))}
    </g>
  );
}

export function Stage({
  svg,
  start,
  label,
  now,
  then,
  noise,
}: {
  svg: RefObject<SVGSVGElement | null>;
  start: Values;
  label: string;
  now: Picture;
  then?: Picture;
  /** Counts sound cues, so that every one draws its rings once. */
  noise: number;
}) {
  return (
    <svg ref={svg} className={s.stage} viewBox="17 4 864 543" role="img" aria-label={label}>
      <Drawing start={start} />
      {then && <Ghost now={now} then={then} />}
      {noise > 0 && (
        <g key={noise} className={s.rings}>
          <circle cx="72" cy="424" r="60" />
          <circle cx="72" cy="424" r="60" />
          <circle cx="72" cy="424" r="60" />
          <circle cx="688" cy="424" r="60" />
          <circle cx="688" cy="424" r="60" />
          <circle cx="688" cy="424" r="60" />
        </g>
      )}
    </svg>
  );
}
