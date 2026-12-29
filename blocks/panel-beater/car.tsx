"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import s from "./panel-beater.module.css";
import { type Damage, PANELS } from "./prices";
import { useShop } from "./shop-context";
import { useSpring } from "./spring";
import type { Region, View } from "./views";

/** The reflection, bent where the metal is. Depth 1 is the full dent, 0 is a straight line. */
function bend([x0, y0, x1, y1]: [number, number, number, number], x: number, k: number, t: number) {
  const y = (at: number) => y0 + ((at - x0) / (x1 - x0)) * (y1 - y0);
  let d = `M${x0} ${y0.toFixed(1)}`;
  for (let u = -3; u <= 3; u += 0.25) {
    const at = x + u * 17 * k;
    if (at <= x0 || at >= x1) continue;
    const dip = 26 * k * t * Math.exp(-u * u) * (1 - 0.3 * u * u);
    d += `L${at.toFixed(1)} ${(y(at) + dip).toFixed(1)}`;
  }
  return `${d}L${x1} ${y1.toFixed(1)}`;
}

function Reflection({ region, dented }: { region: Region; dented: boolean }) {
  const line = region.line as [number, number, number, number];
  const x = region.at?.[0] ?? 0;
  const k = region.size ?? 1;
  const path = useRef<SVGPathElement>(null);
  const [first] = useState(() => bend(line, x, k, dented ? 1 : 0));
  useSpring(dented ? 1 : 0, (t) => path.current?.setAttribute("d", bend(line, x, k, t)));
  return <path ref={path} className={s.shine} d={first} />;
}

function Glyph({ region, damage, gone }: { region: Region; damage: Damage; gone: boolean }) {
  const [x, y] = region.at ?? [0, 0];
  return (
    <g
      className={s.glyph}
      data-gone={gone || undefined}
      transform={`translate(${x} ${y}) scale(${region.size ?? 1})`}
    >
      <g>
        {damage === "dent" && <path d="M-27 13C-14 15 -13 36 0 36S14 15 27 13" />}
        {damage === "scratch" && <path d="M-34 16L22 -12M-22 22L38 -8M-6 25L30 7" />}
        {damage === "crack" && (
          <path d="M-32 -14L-13 -4L-17 8L6 3L2 17L31 24M-13 -4L-2 -18M6 3L20 -8" />
        )}
      </g>
    </g>
  );
}

function Side() {
  return (
    <>
      <path
        className={s.shell}
        d="M52 236Q38 226 38 200L40 168Q42 146 64 132Q130 104 262 92L372 30Q400 14 480 12Q620 10 742 42Q760 47 766 58L796 112Q814 122 816 150L820 205Q820 232 800 238L720.6 240A68 68 0 1 0 589.4 240H230.6A68 68 0 1 0 99.4 240H70Z"
      />
      <path
        className={s.glass}
        d="M308 92L388 41Q410 29 476 27V88ZM488 27Q560 25 636 33V84L488 88ZM646 34L679 41L710 80Q712 84 704 84H646Z"
      />
      <path className={s.lamp} d="M50 143L112 124L122 150L98 160L41 166Q41 152 50 143Z" />
      <path className={s.lamp} d="M784 96L796 112Q812 120 815 146L768 152Q772 120 784 96Z" />
    </>
  );
}

function SideTop() {
  return (
    <>
      <path className={s.detail} d="M436 108H470M596 104H628" />
      <path
        className={s.shell}
        d="M322 98V85Q323 73 340 72L357 73Q363 74 363 82V88Q362 95 354 95Z"
      />
      <Wheel x={165} />
      <Wheel x={655} />
    </>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 222)`}>
      <circle className={s.tyre} r="58" />
      <circle className={s.rim} r="39" />
      <path
        className={s.spokes}
        d="M0 -10V-37M9.5 -3.1L35.2 -11.4M5.9 8.1L21.7 29.9M-5.9 8.1L-21.7 29.9M-9.5 -3.1L-35.2 -11.4"
      />
      <circle className={s.hub} r="8" />
    </g>
  );
}

function End({ rear }: { rear?: boolean }) {
  return (
    <>
      <path
        className={s.tyre}
        d="M42 220H88V280H50Q42 280 42 272ZM292 220H338V272Q338 280 330 280H292Z"
      />
      <path
        className={s.shell}
        d="M112 32Q120 14 150 13H230Q260 14 268 32L306 95Q334 102 342 124L352 170V225Q350 246 330 246H50Q30 246 28 225V170L38 124Q46 102 74 95Z"
      />
      <path
        className={s.glass}
        d={
          rear
            ? "M122 40Q190 32 258 40L286 90Q190 98 94 90Z"
            : "M118 38Q190 28 262 38L296 91Q190 81 84 91Z"
        }
      />
      <path
        className={s.shell}
        d="M72 92L46 90Q34 90 34 79Q34 70 46 70L62 72Q74 75 78 86ZM308 92L334 90Q346 90 346 79Q346 70 334 70L318 72Q306 75 302 86Z"
      />
    </>
  );
}

function EndTop({ rear }: { rear?: boolean }) {
  return rear ? (
    <path className={s.plate} d="M144 136H236V157H144Z" />
  ) : (
    <>
      <path className={s.grille} d="M118 155Q190 160 262 155L258 166H122Z" />
      <path className={s.plate} d="M142 184H238V205H142Z" />
      <path className={s.grille} d="M112 216H268L260 233H120Z" />
    </>
  );
}

/** The bare drawing, without panels to press. */
export function PlainSide() {
  return (
    <>
      <Side />
      <path
        className={s.seams}
        d="M64 132Q130 104 262 92L285 97Q185 104 112 119M40 168L98 160L104 192M300 101L298 240M300 101L642 90Q646 130 622 162.5M482 95L484 208M298 208H588M764 156L816 150M768 152L717 194M716 87L684 38"
      />
      <path className={s.shine} d="M124 138L769 126" />
      <SideTop />
    </>
  );
}

export function CarView({ view, shown }: { view: View; shown: boolean }) {
  const { marks, active, repaired, tap } = useShop();
  const isSide = view.width === 860;
  const markOf = (id: string) => marks.find((mark) => mark.id === id);

  const target = (region: Region) => {
    const mark = markOf(region.id);
    return {
      onClick: () => tap(region.id),
      ...(region.echo
        ? { "aria-hidden": true as const }
        : {
            role: "button",
            tabIndex: 0,
            "aria-pressed": Boolean(mark),
            "aria-label": PANELS[region.id].name + (mark ? `, ${mark.damage}` : ""),
            onKeyDown: (event: KeyboardEvent) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              tap(region.id);
            },
          }),
    };
  };

  return (
    <figure className={s.view} data-view={view.id} data-shown={shown || undefined}>
      {/* biome-ignore lint/a11y/useSemanticElements: an svg cannot be a fieldset */}
      <svg viewBox={`0 0 ${view.width} 290`} role="group" aria-label={`Car, ${view.name}`}>
        <path className={s.ground} d={`M0 280.5H${view.width}`} />
        <g transform={view.mirror ? "translate(860 0) scale(-1 1)" : undefined}>
          {isSide ? <Side /> : <End rear={view.id === "rear"} />}
          {view.regions.map((region) => (
            <g
              key={`${region.id}-${region.d.length}`}
              className={s.panel}
              data-marked={(markOf(region.id) && !repaired) || undefined}
              data-active={region.id === active || undefined}
              {...target(region)}
            >
              <path d={region.d} />
              {region.hit && <path className={s.hit} d={region.hit} />}
            </g>
          ))}
          <g className={s.marks}>
            {view.regions.map((region) => {
              const mark = markOf(region.id);
              if (region.echo) return null;
              return (
                <g key={region.id}>
                  {region.line && (
                    <Reflection region={region} dented={mark?.damage === "dent" && !repaired} />
                  )}
                  {mark && <Glyph region={region} damage={mark.damage} gone={repaired} />}
                </g>
              );
            })}
            {isSide ? <SideTop /> : <EndTop rear={view.id === "rear"} />}
          </g>
        </g>
      </svg>
      <figcaption>{view.name}</figcaption>
    </figure>
  );
}
