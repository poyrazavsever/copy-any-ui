import { memo } from "react";
import s from "./dash-solar.module.css";
import { height, hourAngle, hourLine, mod, SLOTS, sunAt } from "./sun";

/*
 * A flat dial with a style that points at the pole, seen from the south west. East is x, north is
 * y, up is z, the plate has radius 1. Everything is projected here, so the shadow is the true one.
 */

export const VIEW = { w: 1000, h: 800, x: 500, y: 452, r: 455 };
const TURN = (-27 * Math.PI) / 180;
const LEAN = (41 * Math.PI) / 180;
const cosT = Math.cos(TURN);
const sinT = Math.sin(TURN);
const across = Math.sin(LEAN);
const upward = Math.cos(LEAN);

type P = [number, number];
const n = (v: number) => Math.round(v * 10) / 10;

export function project(x: number, y: number, z = 0): P {
  return [
    n(VIEW.x + VIEW.r * (x * cosT - y * sinT)),
    n(VIEW.y - VIEW.r * ((x * sinT + y * cosT) * across + z * upward)),
  ];
}
/** From a point in the drawing back to the plate. */
export function unproject(px: number, py: number) {
  const u = (px - VIEW.x) / VIEW.r;
  const v = (VIEW.y - py) / VIEW.r / across;
  return { x: u * cosT + v * sinT, y: -u * sinT + v * cosT };
}

const line = (points: P[]) => `M${points.map((p) => p.join(" ")).join("L")}`;
const face = (points: P[]) => `${line(points)}Z`;
const ellipse = (r: number) => ({
  cx: VIEW.x,
  cy: VIEW.y,
  rx: n(VIEW.r * r),
  ry: n(VIEW.r * r * across),
});

/* The style: a fin on the noon line. At 45 degrees north it is as high as it is long. */
const FIN = 0.35;
const HALF = 0.017;
const FACE = 0.8;
/** Height of one kilowatt on the crown. */
const KW = 0.078;

const fin = {
  side: face([project(-HALF, 0), project(-HALF, FIN), project(-HALF, FIN, FIN)]),
  top: face([
    project(-HALF, 0),
    project(HALF, 0),
    project(HALF, FIN, FIN),
    project(-HALF, FIN, FIN),
  ]),
};

/** Outline round a handful of points. */
function hull(points: P[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P[]) => {
    const out: P[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const softness = [0.034, 0.022, 0.011, 0];

/** The shadow of the fin: sharp at the foot, softer the further it falls. */
function shadow(decl: number, angle: number) {
  const sun = sunAt(decl, angle);
  if (sun.up <= 0.004) return null;
  const far = Math.min(FIN / sun.up, 9);
  const tip = { x: -sun.east * far, y: FIN - sun.north * far };
  const length = Math.hypot(tip.x, tip.y - FIN);
  const side = { x: (tip.y - FIN) / length, y: -tip.x / length };
  return {
    tip,
    layers: softness.map((soft) => {
      const wide = HALF + soft * length;
      return face(
        hull([
          project(-HALF, 0),
          project(HALF, 0),
          project(-HALF, FIN),
          project(HALF, FIN),
          project(tip.x + side.x * wide, tip.y + side.y * wide),
          project(tip.x - side.x * wide, tip.y - side.y * wide),
        ]),
      );
    }),
  };
}

/** The path the tip of the shadow draws over the plate on one day. */
function season(decl: number) {
  const points: P[] = [];
  for (let angle = -110; angle <= 110; angle += 2.5) {
    const sun = sunAt(decl, angle);
    if (sun.up < 0.03) continue;
    const x = (-sun.east * FIN) / sun.up;
    const y = FIN - (sun.north * FIN) / sun.up;
    if (Math.hypot(x, y) < 1.3) points.push(project(x, y));
  }
  return points.length > 1 ? line(points) : "";
}

const ringAt = (angle: number, r: number, z = 0) => {
  const l = hourLine(angle);
  return project(l.x * r, l.y * r, z);
};

/** The plate itself never changes, so it is drawn once. */
const Plate = memo(function Plate() {
  const [left, right] = [VIEW.x - VIEW.r, VIEW.x + VIEW.r];
  const ry = n(VIEW.r * across);
  return (
    <>
      <defs>
        <linearGradient id="solar-side" x1="0" x2="1">
          <stop offset="0" stopColor="#fff6dd" />
          <stop offset="0.35" stopColor="#d9cdf0" />
          <stop offset="1" stopColor="#a997d6" />
        </linearGradient>
        <linearGradient id="solar-face" x1="0.1" y1="0.9" x2="0.9" y2="0.1">
          <stop offset="0" stopColor="#fffefa" />
          <stop offset="1" stopColor="#fbf2e2" />
        </linearGradient>
        <radialGradient id="solar-floor">
          <stop offset="0.72" stopColor="#4a2c93" stopOpacity="0.42" />
          <stop offset="1" stopColor="#4a2c93" stopOpacity="0" />
        </radialGradient>
        <clipPath id="solar-clip">
          <ellipse {...ellipse(FACE)} />
        </clipPath>
      </defs>
      <ellipse
        cx={VIEW.x + 14}
        cy={VIEW.y + 62}
        rx={n(VIEW.r * 1.07)}
        ry={n(ry * 1.09)}
        fill="url(#solar-floor)"
      />
      <path
        d={`M${left} ${VIEW.y}V${VIEW.y + 34}A${VIEW.r} ${ry} 0 0 0 ${right} ${VIEW.y + 34}V${VIEW.y}Z`}
        fill="url(#solar-side)"
      />
      <ellipse {...ellipse(1)} fill="url(#solar-face)" />
      <ellipse {...ellipse(0.996)} fill="none" stroke="#fff" strokeWidth="2.5" />
    </>
  );
});

type Props = {
  decl: number;
  ahead: number;
  minute: number;
  /** Kilowatts in every slot of the day. */
  made: number[];
  used: number[];
};

export function Dial({ decl, ahead, minute, made, used }: Props) {
  const now = hourAngle(minute, ahead);
  const up = sunAt(decl, now).up;
  const alt = height(up);
  const night = Math.min(1, Math.max(0, (5 - alt) / 11));
  const shade = shadow(decl, now);
  const at = (i: number) => hourAngle(((i + 0.5) * 1440) / SLOTS, ahead);

  /* Every second slot is one bar of the crown. */
  const bars: [string[], string[]] = [[], []];
  for (let i = 0; i < SLOTS; i += 2) {
    const kw = (made[i] + made[i + 1]) / 2;
    if (kw < 0.03) continue;
    const angle = hourAngle(((i + 1) * 1440) / SLOTS, ahead);
    const bar = `M${ringAt(angle, 0.965).join(" ")}L${ringAt(angle, 0.965, kw * KW).join(" ")}`;
    bars[((i + 1) * 1440) / SLOTS <= minute ? 0 : 1].push(bar);
  }
  const need = `${line(used.map((kw, i) => ringAt(at(i), 0.965, kw * KW)))}Z`;

  /* The part of the ring without sun. */
  const dark: P[] = [];
  const inner: P[] = [];
  const half = Math.acos(
    Math.min(
      1,
      Math.max(-1, -Math.tan((decl * Math.PI) / 180) * Math.tan(45.03 * (Math.PI / 180))),
    ),
  );
  const set = (half * 180) / Math.PI;
  for (let i = 0; i <= 60; i++) {
    const angle = set + ((360 - 2 * set) * i) / 60;
    dark.push(ringAt(angle, 0.93));
    inner.push(ringAt(angle, FACE));
  }

  const hours = Array.from({ length: 24 }, (_, hour) => {
    const angle = hourAngle(hour * 60, ahead);
    return { hour, angle, lit: Math.abs(mod(angle + 180, 360) - 180) < set };
  });
  const [kx, ky] = ringAt(now, 0.865);

  return (
    <svg className={s.dialArt} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
      <Plate />
      <path d={face([...dark, ...inner.reverse()])} fill="var(--sec-shadow)" />
      <ellipse {...ellipse(FACE)} fill="var(--sec-shadow)" opacity={n(night * 0.86 * 10) / 10} />
      <g clipPath="url(#solar-clip)">
        <path
          d={hours.map(({ angle }) => line([ringAt(angle, 0.09), ringAt(angle, FACE)])).join("")}
          stroke={night > 0.5 ? "#b8a2ef" : "#cfc2ea"}
          strokeWidth="1.5"
        />
        <path
          d={season(decl)}
          fill="none"
          stroke="#d99a00"
          strokeWidth="4"
          strokeDasharray="0.1 10"
          strokeLinecap="round"
          opacity={n((1 - night) * 10) / 10}
        />
        {shade && (
          <g opacity={n(Math.min(1, alt / 4) * 10) / 10}>
            {shade.layers.map((d, i) => (
              <path
                key={softness[i]}
                d={d}
                fill="var(--sec-shadow)"
                opacity={[0.22, 0.32, 0.45, 0.72][i]}
              />
            ))}
          </g>
        )}
      </g>
      <path d={fin.side} fill="var(--sec-accent)" />
      <path
        d={fin.side}
        fill="#8a3d00"
        opacity={
          n(Math.min(0.42, Math.max(0, 0.16 + sunAt(decl, now).east * 0.4 + night * 0.4)) * 100) /
          100
        }
      />
      <path d={fin.top} fill="#fff0a8" />
      <path d={fin.top} fill="#8a3d00" opacity={n(night * 0.4 * 100) / 100} />
      {hours.map(({ hour, angle, lit }) => {
        const [x, y] = ringAt(angle, 0.865);
        const near = Math.abs(mod(angle - now + 180, 360) - 180) < 9;
        return (
          <text
            key={hour}
            transform={`matrix(1 0 0 0.8 ${x} ${y})`}
            className={s.hour}
            data-main={hour % 3 === 0}
            data-lit={lit}
            opacity={near ? 0 : 1}
          >
            {hour}
          </text>
        );
      })}
      <path d={bars[1].join("")} className={s.later} />
      <path d={bars[0].join("")} className={s.sooner} />
      <path d={need} className={s.need} />
      <g transform={`translate(${kx} ${ky})`}>
        <ellipse cy="9" rx="33" ry="24" fill="#2b1060" opacity="0.35" />
        <ellipse cy="4" rx="33" ry="25" fill="#c98f00" />
        <ellipse rx="33" ry="25" fill="var(--sec-accent)" />
        <ellipse cy="-1.5" rx="28" ry="20" fill="#ffe27a" opacity="0.7" />
        <ellipse rx="8" ry="6" fill="var(--sec-shadow)" />
      </g>
    </svg>
  );
}

/** Where the knob sits, in shares of the drawing, for the real slider laid over it. */
export function knob(minute: number, ahead: number) {
  const [x, y] = ringAt(hourAngle(minute, ahead), 0.865);
  return { left: `${n((x / VIEW.w) * 100)}%`, top: `${n((y / VIEW.h) * 100)}%` };
}
