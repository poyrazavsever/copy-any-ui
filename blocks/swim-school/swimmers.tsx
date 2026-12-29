import type { ReactNode } from "react";
import type { LevelId } from "./school";
import s from "./swim-school.module.css";

/*
 * Six swimmers, drawn from the same few parts. Water level is y = 0, everybody faces right.
 * Every moving part sits in its own translated group, so it always turns around 0,0: its joint.
 */

const NEAR = "#0b2550";
const FAR = "#1f4a82";
const CAP = "#ff7426";

function Joint({
  x,
  y,
  move,
  children,
}: {
  x: number;
  y: number;
  move?: string;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={move}>{children}</g>
    </g>
  );
}

/** Upright, looking right. Turn it by 90 to look down at the pool floor. */
function Head({ x, y, turn = 0, move }: { x: number; y: number; turn?: number; move?: string }) {
  return (
    <Joint x={x} y={y} move={move}>
      <g transform={`rotate(${turn})`}>
        <circle r="14.5" fill={NEAR} />
        <circle cx="13.5" cy="4" r="3.4" fill={NEAR} />
        <path d="M-16 5A16.4 16.4 0 1 1 15.4 -5.6Z" fill={CAP} />
        <rect x="5" y="-3.4" width="10" height="6.4" rx="3.2" fill="#fff" />
      </g>
    </Joint>
  );
}

const line = (color: string, width: number) => ({
  fill: "none",
  stroke: color,
  strokeWidth: width,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/** A leg that points backwards from the hip, with a knee that follows. */
function KickLeg({ far, thigh, shin }: { far?: boolean; thigh: string; shin: string }) {
  const color = far ? FAR : NEAR;
  return (
    <Joint x={-12} y={4} move={thigh}>
      <path d="M0 0H-38" {...line(color, 16)} />
      <Joint x={-38} y={0} move={shin}>
        <path d="M0 0H-34" {...line(color, 12)} />
        <path d="M-34 0L-47 3" {...line(color, 8)} />
      </Joint>
    </Joint>
  );
}

const Trunk = () => (
  <path
    d="M44 -8C30 -11 6 -8 -14 -3V11C6 14 30 17 46 11Q54 1 44 -8Z"
    {...line(NEAR, 4)}
    fill={NEAR}
  />
);

function Bubbles() {
  return (
    <g>
      <Joint x={0} y={34}>
        <path d="M0 0L-9 42L-12 82L4 84" {...line(FAR, 13)} />
        <path d="M0 0L5 42L3 82L20 84" {...line(NEAR, 14)} />
        <g className={s.bow}>
          <path d="M-9 0C-13 -24 -12 -44 -8 -58Q0 -66 9 -57C13 -40 11 -18 9 0Z" fill={NEAR} />
          <Head x={4} y={-79} />
          <Joint x={1} y={-52} move={s.reach}>
            <path d="M0 0L24 20L50 14" {...line(NEAR, 10)} />
          </Joint>
        </g>
      </Joint>
      <g className={s.blow} fill="none" stroke="#fff" strokeWidth="2.6">
        <circle cx="84" cy="34" r="5" />
        <circle cx="96" cy="30" r="8" />
        <circle cx="76" cy="40" r="3.4" />
        <circle cx="106" cy="38" r="4.4" />
        <circle cx="90" cy="46" r="6" />
      </g>
    </g>
  );
}

function Float() {
  return (
    <g className={s.drift}>
      <path d="M26 4L62 7L96 3" {...line(FAR, 13)} />
      <Joint x={-38} y={4}>
        <path d="M0 0L-26 18L-52 16" {...line(FAR, 9)} />
      </Joint>
      <path
        d="M-46 -7C-26 -13 6 -10 28 -3V11C6 13 -26 15 -46 9Q-52 1 -46 -7Z"
        {...line(NEAR, 4)}
        fill={NEAR}
      />
      <path d="M26 5L62 12L94 6L97 -5" {...line(NEAR, 13)} />
      <Head x={-68} y={1} turn={-90} />
      <Joint x={-32} y={6} move={s.scull}>
        <path d="M0 0L12 22L34 32" {...line(NEAR, 10)} />
      </Joint>
    </g>
  );
}

function Glide() {
  return (
    <g className={s.push}>
      <path d="M-12 2L-50 4L-96 5" {...line(FAR, 13)} />
      <path d="M40 0L76 -5L112 -3" {...line(FAR, 9)} />
      <Trunk />
      <path d="M-12 5H-50L-84 6L-98 8" {...line(NEAR, 13)} />
      <Head x={64} y={3} turn={96} />
      <path d="M40 6L78 14L114 3" {...line(NEAR, 10)} />
    </g>
  );
}

function Splash({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -4)`} fill="#fff" stroke="#25b7cd" strokeWidth="1.5">
      <circle className={s.drop} cx="0" cy="-10" r="4.5" />
      <circle className={s.drop} cx="-13" cy="-4" r="3.2" />
      <circle className={s.drop} cx="11" cy="-3" r="3.6" />
    </g>
  );
}

function Kick() {
  return (
    <g transform="translate(-14 0)">
      <g className={s.surge}>
        <KickLeg far thigh={s.thighB} shin={s.shinB} />
        <path d="M42 2L74 4L100 -5" {...line(FAR, 9)} />
        <Trunk />
        <KickLeg thigh={s.thighA} shin={s.shinA} />
        <Head x={62} y={-13} turn={22} />
        <rect x="76" y="-7" width="58" height="11" rx="5.5" fill="#fff" stroke={NEAR} />
        <path d="M42 6L72 12L98 -8" {...line(NEAR, 10)} />
        <Splash x={-92} />
      </g>
    </g>
  );
}

function CrawlArm({ far }: { far?: boolean }) {
  const color = far ? FAR : NEAR;
  return (
    <Joint x={40} y={3} move={`${s.arm} ${far ? s.other : ""}`}>
      <path d="M0 0H33" {...line(color, far ? 10 : 12)} />
      <Joint x={33} y={0} move={`${s.forearm} ${far ? s.other : ""}`}>
        <path d="M0 0H34" {...line(color, far ? 8 : 10)} />
      </Joint>
    </Joint>
  );
}

function Crawl() {
  return (
    <g className={s.surge}>
      <CrawlArm far />
      <KickLeg far thigh={`${s.thighB} ${s.six}`} shin={`${s.shinB} ${s.six}`} />
      <Trunk />
      <KickLeg thigh={`${s.thighA} ${s.six}`} shin={`${s.shinA} ${s.six}`} />
      <Head x={65} y={3} turn={88} move={s.breathe} />
      <CrawlArm />
      <Splash x={-92} />
    </g>
  );
}

function Tread() {
  const leg = (far: boolean) => (
    <Joint x={0} y={72} move={far ? s.cycleB : s.cycleA}>
      <path d="M0 0L16 36" {...line(far ? FAR : NEAR, 15)} />
      <Joint x={16} y={36} move={far ? s.whipB : s.whipA}>
        <path d="M0 0L-10 36L2 42" {...line(far ? FAR : NEAR, 11)} />
      </Joint>
    </Joint>
  );
  return (
    <g className={s.tread}>
      {leg(true)}
      <Joint x={-2} y={18} move={s.sweepB}>
        <path d="M0 0L-26 14L-50 4" {...line(FAR, 9)} />
      </Joint>
      <path d="M-11 18Q0 8 11 18C14 36 11 58 9 76H-9C-12 56 -14 36 -11 18Z" fill={NEAR} />
      {leg(false)}
      <Head x={2} y={-9} />
      <Joint x={2} y={20} move={s.sweepA}>
        <path d="M0 0L26 16L54 6" {...line(NEAR, 10)} />
      </Joint>
    </g>
  );
}

const SWIMMERS = { 1: Bubbles, 2: Float, 3: Glide, 4: Kick, 5: Crawl, 6: Tread };

export function Swimmer({ level }: { level: LevelId }) {
  const Drawing = SWIMMERS[level];
  return <Drawing />;
}

/** Somebody standing with straight legs, one unit high, feet at 0,0. */
export function Standing() {
  return (
    <g transform="scale(0.01)">
      <path d="M-1 -48L-2 -4H6" {...line(FAR, 9)} />
      <path d="M-7 -50C-9 -62 -9 -72 -7 -78Q0 -84 7 -78C9 -70 8 -60 7 -46Z" fill={NEAR} />
      <path d="M2 -48L1 -4H9" {...line(NEAR, 10)} />
      <path d="M0 -75L-3 -58L5 -44" {...line(FAR, 6.5)} />
      <g transform="translate(1.5 -90.4) scale(0.6)">
        <circle r="14.5" fill={NEAR} />
        <circle cx="13.5" cy="4" r="3.4" fill={NEAR} />
        <path d="M-16 5A16.4 16.4 0 1 1 15.4 -5.6Z" fill={CAP} />
        <rect x="5" y="-3.4" width="10" height="6.4" rx="3.2" fill="#fff" />
      </g>
    </g>
  );
}

/** A water surface that repeats every 240 units, so it can slide for ever. */
export function Wave({ width, depth, high = 6 }: { width: number; depth: number; high?: number }) {
  const count = Math.ceil(width / 240) + 2;
  const crests = Array.from({ length: count }, () => `q60 ${-high} 120 0t120 0`).join("");
  return <path d={`M-240 0${crests}V${depth}H-240Z`} />;
}
