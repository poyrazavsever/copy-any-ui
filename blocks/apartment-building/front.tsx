"use client";

import { memo } from "react";
import s from "./apartment-building.module.css";
import {
  BALCONY_DEPTH,
  type Flat,
  flats,
  floorNames,
  HEAD,
  placed,
  pounds,
  statusWords,
} from "./flats";
import { useFlat, useHour } from "./home";
import { frontLight, nightAt, sunAt } from "./sun";

/* The street front, drawn to scale: 20 units are one metre. */
const M = 20;
const WIDE = 29.6;
const LEFT = 0.6;
const HIGH = 17.6;
const X = (x: number) => +((x + LEFT) * M).toFixed(1);
const Y = (z: number) => +((HIGH - z) * M).toFixed(1);
const HOUSE = 26.8;
const floorZ = (floor: number) => 3.9 + 3.1 * (floor - 1);

type Box = { x: number; z: number; w: number; h: number };
const boxPath = (b: Box) =>
  `M${X(b.x)} ${Y(b.z + b.h)}h${(b.w * M).toFixed(1)}v${(b.h * M).toFixed(1)}h${(-b.w * M).toFixed(1)}z`;

type Glass = Box & { flat: Flat; door: boolean };
const glass: Glass[] = flats.flatMap((flat) =>
  flat.kind.openings
    .filter((o) => o.wall === "street")
    .map((o) => ({
      flat,
      door: o.sill === 0,
      x: flat.x + placed(flat, o.at, o.w),
      z: floorZ(flat.floor) + Math.max(o.sill, 0.08),
      w: o.w,
      h: HEAD - Math.max(o.sill, 0.08),
    })),
);
const balconies: (Box & { id: number })[] = flats
  .filter((f) => f.floor < 4)
  .map((f) => ({
    id: f.id,
    x: f.x + placed(f, f.kind.outside.x, f.kind.outside.w),
    z: floorZ(f.floor) - 0.2,
    w: f.kind.outside.w,
    h: 0.2,
  }));
const stairs: Box[] = [6.4, 18].flatMap((x) =>
  [1, 2, 3].map((f) => ({ x: x + 0.7, z: floorZ(f) + 0.5, w: 1, h: 1.9 })),
);
const shop: Box = { x: 0.7, z: 0.45, w: 5, h: 2.35 };
const bikes: Box = { x: 21.1, z: 0.45, w: 5, h: 2.35 };
const lobbies: Box[] = [
  { x: 9.3, z: 0.9, w: 1.5, h: 1.9 },
  { x: 16, z: 0.9, w: 1.5, h: 1.9 },
];
const doors: Box[] = [6.9, 18.5].map((x) => ({ x, z: 0, w: 1.4, h: 2.8 }));
const awning: Box = { x: 0.4, z: 2.75, w: 5.6, h: 0.55 };

const wall = `M${X(0)} ${Y(13.5)}H${X(HOUSE)}V${Y(0)}H${X(0)}z`;
const attic = `M${X(1.5)} ${Y(16.3)}H${X(25.3)}V${Y(13.5)}H${X(1.5)}z`;
const passage = `M${X(11.9)} ${Y(0)}V${Y(1.7)}A${1.5 * M} ${1.5 * M} 0 0 1 ${X(14.9)} ${Y(1.7)}V${Y(0)}z`;
const neighbour = `M${X(HOUSE)} ${Y(0)}V${Y(10.4)}L${X(HOUSE + 3)} ${Y(12.6)}V${Y(0)}z`;
const shining = [...glass.filter((g) => g.flat.status === "free"), ...stairs, ...lobbies, shop];
const bulk = `M${X(0)} ${Y(0)}V${Y(13.3)}H${X(-0.12)}V${Y(13.62)}H${X(1.5)}V${Y(16.3)}H${X(1)}V${Y(16.58)}H${X(7)}V${Y(17.03)}h28V${Y(16.58)}H${X(18.4)}V${Y(17.03)}h28V${Y(16.58)}H${X(25.8)}V${Y(16.3)}H${X(25.3)}V${Y(13.62)}H${X(HOUSE + 0.12)}V${Y(13.3)}H${X(HOUSE)}V${Y(0)}z`;
const above = (b: Box): Box => (b.z > 13 ? { ...b, z: 13.62, h: b.z + b.h - 13.62 } : b);
const everything = bulk + shining.map((b) => boxPath(above(b))).join("");

/** The shadow a box standing out from the wall throws on it: the box swept along the light. */
function swept(b: Box, dx: number, dy: number) {
  const l = b.x;
  const r = b.x + b.w;
  const t = b.z + b.h;
  const points =
    dx >= 0
      ? [
          [l, t],
          [r, t],
          [r + dx, t - dy],
          [r + dx, b.z - dy],
          [l + dx, b.z - dy],
          [l, b.z],
        ]
      : [
          [l, t],
          [r, t],
          [r, b.z],
          [r + dx, b.z - dy],
          [l + dx, b.z - dy],
          [l + dx, t - dy],
        ];
  return `M${points.map(([x, z]) => `${X(x)} ${Y(z)}`).join("L")}z`;
}

/** The strip of shade a window niche keeps along its top and on the side of the sun. */
function niche(b: Box, dx: number, dy: number) {
  const d = Math.min(b.h, dy);
  const w = Math.min(b.w, Math.abs(dx));
  const top = boxPath({ x: b.x, z: b.z + b.h - d, w: b.w, h: d });
  const side = boxPath({ x: dx > 0 ? b.x : b.x + b.w - w, z: b.z, w, h: b.h - d });
  return top + side;
}

const Window = ({ box, lit, panes }: { box: Box; lit: boolean; panes: number }) => (
  <>
    <path d={boxPath(box)} fill={lit ? "url(#lh-lit)" : "url(#lh-glass)"} />
    {!lit && (
      <path
        fill="#f5f1ec"
        d={`M${X(box.x)} ${Y(box.z + box.h)}h${box.w * M * 0.3}q${-box.w * 2.4} ${box.h * 11} ${-box.w * 1.2} ${box.h * M}H${X(box.x)}zM${X(box.x + box.w)} ${Y(box.z + box.h)}h${-box.w * M * 0.3}q${box.w * 2.4} ${box.h * 11} ${box.w * 1.2} ${box.h * M}H${X(box.x + box.w)}z`}
      />
    )}
    <path
      fill="none"
      stroke="#fffdfa"
      strokeWidth="2"
      d={
        boxPath(box) +
        Array.from(
          { length: panes - 1 },
          (_, i) =>
            `M${(X(box.x) + ((i + 1) * box.w * M) / panes).toFixed(1)} ${Y(box.z + box.h)}v${(box.h * M).toFixed(1)}`,
        ).join("")
      }
    />
  </>
);

/** Bars of every balcony in one path; drawn once as iron and once as their own shadow. */
const bars = balconies
  .map((b) => {
    const count = Math.round(b.w / 0.2);
    const top = b.z + 1.2;
    const lines = Array.from(
      { length: count + 1 },
      (_, i) =>
        `M${(X(b.x + 0.05) + (i * (b.w - 0.1) * M) / count).toFixed(1)} ${Y(top)}V${Y(b.z + 0.2)}`,
    );
    return lines.join("");
  })
  .join("");
const rails = balconies.map((b) => `M${X(b.x)} ${Y(b.z + 1.2)}h${(b.w * M).toFixed(1)}`).join("");

/** One balcony in three is planted. */
const planted: [number, number, number][] = [
  [2, 0.2, 1.3],
  [5, 0.3, 1.5],
  [7, 1.2, 1.4],
  [9, 1.7, 1.4],
  [12, 0.2, 1.7],
  [4, 1.8, 1.3],
];

const Standing = memo(function Standing() {
  return (
    <>
      <path d={neighbour} fill="#e7d9d2" />
      <path
        d={`M${X(HOUSE)} ${Y(10.4)}L${X(HOUSE + 3)} ${Y(12.6)}v10L${X(HOUSE)} ${Y(9.9)}z`}
        fill="#b9aaa9"
      />
      {[1.1, 4.3, 7.4].map((z) => (
        <path
          key={z}
          d={boxPath({ x: HOUSE + 1, z, w: 1.2, h: 1.8 })}
          fill="#c6d3da"
          stroke="#fffdfa"
          strokeWidth="2"
        />
      ))}

      {/* top floor, set back behind its terrace */}
      <path d={attic} fill="#f3f1ec" />
      <path
        d={Array.from({ length: 47 }, (_, i) => `M${X(2 + i * 0.5)} ${Y(16.3)}V${Y(13.5)}`).join(
          "",
        )}
        stroke="#d8d8d2"
        strokeWidth="1"
      />
      {glass
        .filter((g) => g.flat.floor === 4)
        .map((g) => (
          <Window key={g.x} box={g} lit={g.flat.status === "free"} panes={Math.round(g.w / 0.9)} />
        ))}
      <path d={`M${X(7)} ${Y(16.6)}v-9h28v9zM${X(18.4)} ${Y(16.6)}v-9h28v9z`} fill="#d5d5cf" />
      <path d={boxPath({ x: 1, z: 16.3, w: 24.8, h: 0.28 })} fill="#1f4a3c" />

      {/* brick front */}
      <path d={wall} fill="#d08f80" />
      <path d={wall} fill="url(#lh-brick)" />
      <path d={boxPath({ x: 0, z: 0, w: HOUSE, h: 3.6 })} fill="#f1e6de" />
      <path d={boxPath({ x: 0, z: 3.6, w: HOUSE, h: 0.22 })} fill="#fffaf4" />
      <path d={boxPath({ x: 0, z: 0, w: HOUSE, h: 0.3 })} fill="#cfc0b7" />
      {glass
        .filter((g) => g.flat.floor < 4)
        .map((g) => (
          <g key={`${g.flat.id}-${g.x}`}>
            <path
              d={boxPath({ x: g.x - 0.14, z: g.z + g.h, w: g.w + 0.28, h: 0.24 })}
              fill="#eed9cd"
            />
            <Window box={g} lit={g.flat.status === "free"} panes={g.door ? 3 : 2} />
            {!g.door && (
              <path
                d={boxPath({ x: g.x - 0.1, z: g.z - 0.12, w: g.w + 0.2, h: 0.12 })}
                fill="#fffaf4"
              />
            )}
          </g>
        ))}
      {stairs.map((b) => (
        <Window key={`${b.x}-${b.z}`} box={b} lit={false} panes={1} />
      ))}

      {/* street level */}
      <path d={boxPath(shop)} fill="url(#lh-lit)" />
      <path
        fill="#8a5a3c"
        d={
          boxPath({ x: 1, z: 1.45, w: 4.4, h: 0.08 }) +
          boxPath({ x: 0.9, z: 0.45, w: 4.6, h: 0.38 })
        }
      />
      {[1.3, 2.05, 2.8, 3.55, 4.3].map((x, i) => (
        <path
          key={x}
          fill={i % 2 ? "#b9683d" : "#d99a58"}
          d={`M${X(x)} ${Y(1.53)}q${0.3 * M} ${-0.62 * M} ${0.6 * M} 0zM${X(x + 0.1)} ${Y(0.83)}q${0.25 * M} ${-0.5 * M} ${0.5 * M} 0z`}
        />
      ))}
      <path
        d={`${boxPath(shop)}M${X(2.35)} ${Y(2.8)}V${Y(0.45)}M${X(4.05)} ${Y(2.8)}V${Y(0.45)}`}
        fill="none"
        stroke="#1f4a3c"
        strokeWidth="3"
      />
      <path d={boxPath(bikes)} fill="url(#lh-glass)" />
      {[21.9, 23.6].map((x) => (
        <g key={x} fill="none" stroke="#44605a" strokeWidth="1.8">
          <circle cx={X(x)} cy={Y(0.86)} r="6.6" />
          <circle cx={X(x + 1.05)} cy={Y(0.86)} r="6.6" />
          <path
            d={`M${X(x)} ${Y(0.86)}l6.5 -11.5h11l3.5 11.5M${X(x) + 6.5} ${Y(0.86) - 11.5}l5 11.5 6 -11.5M${X(x) + 3.5} ${Y(0.86) - 13.5}h5M${X(x) + 17} ${Y(0.86) - 11.5}l-1 -4h4`}
          />
        </g>
      ))}
      <path
        d={`${boxPath(bikes)}M${X(22.75)} ${Y(2.8)}V${Y(0.45)}M${X(24.45)} ${Y(2.8)}V${Y(0.45)}`}
        fill="none"
        stroke="#1f4a3c"
        strokeWidth="3"
      />
      {lobbies.map((b) => (
        <Window key={b.x} box={b} lit={false} panes={2} />
      ))}
      {doors.map((b) => (
        <g key={b.x}>
          <path d={boxPath({ ...b, x: b.x - 0.15, w: 1.7, h: 2.95 })} fill="#fffaf4" />
          <path d={boxPath(b)} fill="#1f4a3c" />
          <path d={boxPath({ x: b.x + 0.3, z: 1.1, w: 0.8, h: 1.4 })} fill="#f7d98c" />
          <circle cx={X(b.x + 1.22)} cy={Y(0.85)} r="1.6" fill="#f7d98c" />
        </g>
      ))}
      {/* the passage, with the courtyard at its end */}
      <path d={passage} fill="#a9cfae" />
      <path d={`M${X(11.9)} ${Y(0)}v-9q30 -12 60 0v9z`} fill="#6ea47d" />
      <circle cx={X(13.7)} cy={Y(1.75)} r="15" fill="#3f7d5f" />
      <path d={`M${X(13.7)} ${Y(1.4)}V${Y(0.3)}`} stroke="#6b4a3c" strokeWidth="2.6" />
      <path d={passage} fill="none" stroke="#fffaf4" strokeWidth="5" />
    </>
  );
});

const Outside = memo(function Outside() {
  return (
    <>
      {planted.map(([id, x, w]) => {
        const b = balconies.find((one) => one.id === id);
        if (!b) return null;
        const left = X(b.x + x);
        const base = Y(b.z + 0.2);
        const n = Math.round(w / 0.32);
        return (
          <g key={id}>
            {Array.from({ length: n }, (_, i) => `p${i}`).map((key, i) => (
              <path
                key={key}
                fill={i % 2 ? "#2f6b52" : "#4c8a68"}
                d={`M${left + i * 6.4} ${base}q${-6 + (i % 3) * 2} -14 ${1 + (i % 2) * 3} ${-25 - (i % 3) * 5}q9 13 4 ${25 + (i % 3) * 5}z`}
              />
            ))}
          </g>
        );
      })}
      <path d={bars} stroke="#1f4a3c" strokeWidth="1.3" />
      <path d={rails} stroke="#1f4a3c" strokeWidth="2.6" />
      <path d={balconies.map(boxPath).join("")} fill="#fffaf4" />
      {/* terrace rail on the brick front */}
      <path d={boxPath({ x: -0.12, z: 13.3, w: HOUSE + 0.24, h: 0.32 })} fill="#fffaf4" />
      {[9.25, 15.95].map((x, i) => (
        <path
          key={x}
          fill={i % 2 ? "#4c8a68" : "#2f6b52"}
          d={`M${X(x)} ${Y(13.6)}q-9 -11 1 -17q2 -11 13 -7q11 -6 15 5q11 6 2 19z`}
        />
      ))}
      <path
        d={`M${X(0.1)} ${Y(14.35)}H${X(HOUSE - 0.1)}${Array.from({ length: 23 }, (_, i) => `M${X(0.1 + (i * 26.6) / 22)} ${Y(14.35)}V${Y(13.6)}`).join("")}`}
        stroke="#1f4a3c"
        strokeWidth="1.5"
      />
      {/* awning */}
      <path d={`M${X(0.7)} ${Y(3.3)}H${X(5.7)}L${X(6)} ${Y(2.75)}H${X(0.4)}z`} fill="#2d6650" />
      <path
        fill="#fffaf4"
        d={[1, 3, 5, 7]
          .map(
            (i) =>
              `M${(X(0.7) + i * 11.11).toFixed(1)} ${Y(3.3)}h11.1L${(X(0.4) + (i + 1) * 12.44).toFixed(1)} ${Y(2.75)}h-12.44z`,
          )
          .join("")}
      />
    </>
  );
});

function Shade() {
  const { shown } = useHour();
  const sun = sunAt(shown);
  const light = frontLight(sun);
  if (light === 0) return null;
  const facing = Math.max(0.08, sun.y);
  const dx = -sun.x / facing;
  const dy = sun.slope / facing;
  const cast = (d: number): [number, number] => [dx * d, dy * d];
  const [bx, by] = cast(BALCONY_DEPTH);
  return (
    <g clipPath="url(#lh-wall)" style={{ opacity: light }}>
      <g className={s.shadow}>
        <path
          d={
            balconies.map((b) => swept(b, bx, by)).join("") +
            swept(awning, ...cast(1.3)) +
            swept({ x: -0.12, z: 13.3, w: HOUSE + 0.24, h: 0.3 }, ...cast(0.3))
          }
        />
      </g>
      <g className={s.shadow}>
        <path
          d={[...glass.filter((g) => g.flat.floor < 4), ...stairs, ...lobbies]
            .map((g) => niche(g, ...cast(0.22)))
            .join("")}
        />
      </g>
      <g
        transform={`translate(${(bx * M).toFixed(1)} ${(by * M).toFixed(1)})`}
        className={s.barShadow}
      >
        <path d={bars} strokeWidth="1.3" />
        <path d={rails} strokeWidth="2.4" />
      </g>
    </g>
  );
}

function Evening() {
  const { shown } = useHour();
  const sun = sunAt(shown);
  const night = nightAt(sun);
  const dull = (1 - frontLight(sun)) * (1 - night);
  return (
    <>
      <path d={neighbour} className={s.dusk} style={{ opacity: night * 0.8 }} />
      <path d={everything} fillRule="evenodd" className={s.dull} style={{ opacity: dull * 0.5 }} />
      <path
        d={everything}
        fillRule="evenodd"
        className={s.dusk}
        style={{ opacity: night * 0.86 }}
      />
      <g style={{ opacity: night }}>
        <path d={[...stairs, ...lobbies].map(boxPath).join("")} fill="url(#lh-lit)" />
        {shining.map((b) => (
          <ellipse
            key={`${b.x}-${b.z}`}
            cx={X(b.x + b.w / 2)}
            cy={Y(b.z + b.h / 2)}
            rx={b.w * M * 0.5 + 24}
            ry={b.h * M * 0.5 + 24}
            fill="url(#lh-halo)"
          />
        ))}
        <path d={bars} stroke="#16271f" strokeWidth="1.3" />
        <path d={rails} stroke="#16271f" strokeWidth="2.6" />
      </g>
    </>
  );
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

export function Front() {
  const { flat, pick } = useFlat();
  return (
    <div className={s.front}>
      <svg
        viewBox={`0 0 ${WIDE * M} ${HIGH * M}`}
        role="img"
        aria-label="The street front of Linnet House: a rose brick building with a bakery below, three floors of balconies and a white top floor"
      >
        <defs>
          <linearGradient id="lh-lit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe9a9" />
            <stop offset="1" stopColor="#fbc75f" />
          </linearGradient>
          <linearGradient id="lh-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a9c6d4" />
            <stop offset="1" stopColor="#7c9daf" />
          </linearGradient>
          <radialGradient id="lh-halo">
            <stop offset="0" stopColor="#ffd27a" stopOpacity="0.42" />
            <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
          </radialGradient>
          <pattern id="lh-brick" width="12" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M0 .5H12M0 4.5H12M3 .5v4M9 4.5v4"
              stroke="#b87567"
              strokeWidth=".7"
              opacity=".5"
            />
          </pattern>
          <clipPath id="lh-wall">
            <path d={wall} />
          </clipPath>
        </defs>
        <Standing />
        <Shade />
        <Outside />
        <Evening />
      </svg>
      {/* biome-ignore lint/a11y/useSemanticElements: a group of picture buttons, not a form */}
      <div className={s.picks} role="group" aria-label="Pick a flat on the front">
        {flats.map((f) => (
          <button
            key={f.id}
            type="button"
            className={s.pick}
            aria-pressed={f.id === flat.id}
            aria-label={`Flat ${f.id}, ${floorNames[f.floor].toLowerCase()} floor, ${f.kind.name.toLowerCase()}, ${f.status === "free" ? pounds(f.price) : statusWords[f.status].toLowerCase()}`}
            onClick={() => pick(f.id)}
            style={{
              left: pct(f.x + LEFT, WIDE),
              top: pct(HIGH - floorZ(f.floor) - 2.95, HIGH),
              width: pct(f.kind.width, WIDE),
              height: pct(3.1, HIGH),
            }}
          >
            <span aria-hidden="true">{f.id}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
