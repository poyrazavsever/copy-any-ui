import type { CSSProperties } from "react";
import { DONE, jobs, SPARE, type Tint } from "./jobs";
import s from "./maintenance-marbles.module.css";
import type { Piece, Point, Rail, Track } from "./track";
import { World } from "./world";

/*
 * The run seen a little from the front and above: every rail is two wires, and the marbles roll
 * between the back one and the front one. That is all the depth there is.
 */
const DEEP: Point = [4.5, -5.5];

const round = (v: number) => Math.round(v * 10) / 10;
/** The line without the points it can do without: the rolling needs them, the drawing does not. */
const line = (pts: Point[]) => {
  let from = pts[0];
  const kept = pts.filter(([x, y], i) => {
    const next = pts[i + 1];
    if (!i || !next) return true;
    const [ax, ay] = [x - from[0], y - from[1]];
    const [bx, by] = [next[0] - from[0], next[1] - from[1]];
    if (Math.abs(ax * by - ay * bx) / Math.hypot(bx, by) < 0.05) return false;
    from = [x, y];
    return true;
  });
  return `M${kept.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`;
};

/** The two wires of a rail, further apart where small marbles have to fall through. */
function wires(rail: Rail) {
  const shown = rail.tube ? rail.pts.filter(([x]) => x > (rail.tube as number) + 6) : rail.pts;
  const gap = rail.wide;
  const right = shown[shown.length - 1][0] > shown[0][0];
  const apart = (x: number) => {
    if (gap === undefined) return 1;
    const past = right ? x - gap : gap - x;
    return 1 + Math.min(1, Math.max(0, (past + 30) / 50));
  };
  const at = (side: 1 | -1) =>
    shown.map(([x, y]): Point => {
      const by = apart(x) * side;
      return [x + DEEP[0] * by, y + DEEP[1] * by];
    });
  const [back, front] = [at(1), at(-1)];
  let ties = "";
  for (let i = 5; i < shown.length - 3; i += 13)
    ties += `M${round(back[i][0])} ${round(back[i][1])}L${round(front[i][0])} ${round(front[i][1])}`;
  return { back: line(back), front: line(front), ties };
}

/** Where a rail is held by the wall: a pin with a round foot. */
function pins(track: Track, rail: Rail) {
  if (rail.note !== undefined) return [];
  const n = rail.pts.length;
  if (track.kind === "compact" && rail.id === "home") return [];
  const shares =
    { plunge: [0.05, 0.27, 0.6, 0.97], hook: [0.12, 0.62, 0.94], start: [0.2, 0.86] }[
      rail.id as "plunge"
    ] ?? (rail.id === "back" ? [0.06, 0.5, 0.94] : [0.05, 0.2]);
  return shares.map((share) => rail.pts[Math.round((n - 1) * share)]);
}

const Pin = ({ at: [x, y] }: { at: Point }) => (
  <>
    <path className={s.tie} d={`M${round(x + 4)} ${round(y - 5)}l11 -13`} />
    <circle className={s.foot} cx={round(x + 16)} cy={round(y - 19)} r="5" />
  </>
);

const bars = (track: Track) => track.rails.filter((r) => r.note !== undefined);
const rails = (track: Track) => track.rails.filter((r) => r.note === undefined);
const box = (track: Track) => `0 0 ${track.width} ${track.height}`;

/** A bar of the chimes: the marble rolls on its upper edge. */
function Bar({ rail, front }: { rail: Rail; front?: boolean }) {
  const [a, b] = [rail.pts[0], rail.pts[rail.pts.length - 1]];
  const at = (dx: number, dy: number) =>
    `M${round(a[0] + dx)} ${round(a[1] + dy)}L${round(b[0] + dx)} ${round(b[1] + dy)}`;
  if (front) return <path className={s.bar} data-note={rail.note} d={at(-3, 9)} />;
  const mid = (t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (
    <>
      <Pin at={mid(0.24)} />
      <Pin at={mid(0.76)} />
      <path className={s.barTop} d={at(1, 5)} />
    </>
  );
}

function Lift({ track }: { track: Track }) {
  const { x, low, high } = track.lift;
  const top = high - 44;
  return (
    <>
      <path className={s.wire} d={`M${x + 7} ${low + 22}V${top}M${x - 3} ${low + 22}V${top}`} />
      <circle className={s.wheel} cx={x + 2} cy={top - 2} r="11" />
      <circle className={s.foot} cx={x + 2} cy={top - 2} r="3.5" />
    </>
  );
}

function Tube({ track, front }: { track: Track; front?: boolean }) {
  const { x, y, to, yTo } = track.tube;
  const long = Math.hypot(to - x, yTo - y);
  const turn = (Math.atan2(yTo - y, to - x) * 180) / Math.PI;
  return (
    <g transform={`translate(${x} ${y}) rotate(${round(turn * 10) / 10})`}>
      {front ? (
        <>
          <path
            className={s.glassEdge}
            d={`M${long} -51H26a26 26.5 0 0 0 0 53H${long}`}
            fill="none"
          />
          <path className={s.gleam} d={`M24 -43H${long - 14}`} />
          <path className={s.gleamLow} d={`M30 -4H${long - 40}`} />
          <ellipse className={s.mouth} cx={long} cy="-24.5" rx="5" ry="27" />
          {[0.3, 0.72].map((t) => (
            <path key={t} className={s.clamp} d={`M${long * t - 4} -52q-7 27.5 0 55`} />
          ))}
        </>
      ) : (
        <>
          <path className={s.glass} d={`M${long} -51H26a26 26.5 0 0 0 0 53H${long}z`} />
          {[0.3, 0.72].map((t) => (
            <path key={t} className={s.clampBack} d={`M${long * t - 4} -52q9 27.5 0 55`} />
          ))}
        </>
      )}
    </g>
  );
}

/** Everything behind the marbles. */
export function Behind({ track }: { track: Track }) {
  const drawn = rails(track).map((rail) => ({ rail, ...wires(rail) }));
  return (
    <>
      <svg className={s.shadow} viewBox={box(track)} aria-hidden="true">
        {drawn.map(({ rail, back }) => (
          <path key={rail.id} d={back} />
        ))}
        {bars(track).map((r) => (
          <path key={r.id} className={s.barShadow} d={line([r.pts[0], r.pts[r.pts.length - 1]])} />
        ))}
        <circle cx={track.bell.x} cy={track.bell.y} r={track.bell.r} />
        <path d={`M${track.lift.x} ${track.lift.low + 20}V${track.lift.high - 50}`} />
      </svg>
      <svg className={s.layer} viewBox={box(track)} aria-hidden="true">
        <Tube track={track} />
        <Lift track={track} />
        {drawn.map(({ rail, back, ties }) => (
          <g key={rail.id}>
            {pins(track, rail).map((at) => (
              <Pin key={at.join()} at={at} />
            ))}
            <path className={s.wire} d={back} />
            <path className={s.tie} d={ties} />
          </g>
        ))}
        {bars(track).map((rail) => (
          <Bar key={rail.id} rail={rail} />
        ))}
        <g data-bell="">
          <circle className={s.bell} cx={track.bell.x} cy={track.bell.y} r={track.bell.r} />
          <circle className={s.bellRing} cx={track.bell.x} cy={track.bell.y} r={track.bell.r - 7} />
          <circle className={s.foot} cx={track.bell.x} cy={track.bell.y} r="4" />
        </g>
        <circle
          className={s.wave}
          data-wave=""
          cx={track.bell.x}
          cy={track.bell.y}
          r={track.bell.r}
        />
      </svg>
      {[...track.switches, track.seesaw].map((p) => (
        <Turning key={p.id} piece={p} track={track} />
      ))}
      <Cup track={track} />
    </>
  );
}

/** Everything in front of them. */
export function Before({ track }: { track: Track }) {
  return (
    <>
      <svg className={s.layer} viewBox={box(track)} aria-hidden="true">
        {rails(track).map((rail) => (
          <path key={rail.id} className={s.wireFront} d={wires(rail).front} />
        ))}
        {bars(track).map((rail) => (
          <Bar key={rail.id} rail={rail} front />
        ))}
        <Tube track={track} front />
      </svg>
      {[...track.switches, track.seesaw].map((p) => (
        <Turning key={p.id} piece={p} track={track} front />
      ))}
      <Cup track={track} front />
    </>
  );
}

export const place = (x: number, y: number) =>
  ({ "--x": round(x), "--y": round(y) }) as CSSProperties;

export const angleOf = (piece: Piece) =>
  "ends" in piece
    ? (piece as Track["switches"][0]).ends[(piece as Track["switches"][0]).start]
    : (piece as Track["seesaw"]).rest;

/** A switch or the seesaw: a short piece of rail on an axle. */
function Turning({ piece, front }: { piece: Piece; track: Track; front?: boolean }) {
  const { half, x, y, id } = piece;
  const [dx, dy] = front ? [-DEEP[0], -DEEP[1]] : DEEP;
  const ties = [-0.86, -0.5, 0.5, 0.86]
    .map((t) => `M${round(t * half + DEEP[0])} ${DEEP[1]}l${-2 * DEEP[0]} ${-2 * DEEP[1]}`)
    .join("");
  return (
    <svg
      className={s.piece}
      style={{ ...place(x, y), rotate: `${angleOf(piece)}deg` }}
      data-turn={id}
      viewBox="-100 -100 200 200"
      aria-hidden="true"
    >
      <path className={front ? s.wireFront : s.wire} d={`M${-half + dx} ${dy}H${half + dx}`} />
      {front ? (
        <>
          <path className={s.arm} d={id === "seesaw" ? "M-22 8L0 20L22 8" : "M-20 8L0 17L20 8"} />
          <circle className={s.foot} cy={id === "seesaw" ? 14 : 12} r="6" />
        </>
      ) : (
        <path className={s.tie} d={ties} />
      )}
    </svg>
  );
}

function Cup({ track, front }: { track: Track; front?: boolean }) {
  return (
    <svg
      className={s.piece}
      style={place(track.lift.x, track.lift.high)}
      data-cup=""
      viewBox="-100 -100 200 200"
      aria-hidden="true"
    >
      {front ? (
        <path className={s.wireFront} d="M-27 -9Q-25 6 -12 6H12Q25 6 27 -9" />
      ) : (
        <path className={s.wire} d="M-20 -19Q-18 -5 -5 -5H16Q31 -5 33 -19" />
      )}
    </svg>
  );
}

/** The ribbon inside the glass; it is what you see turning. */
const RIBBON =
  "M-8.6 -1.5C-4 -7.5 3 -6 4.5 -1.5S8 4.5 8.6 1.5C6 8.5 -1.5 7.5 -3 2.5S-7 -2.5 -8.6 -1.5Z";
const THREAD = "M-6.5 5.5C-3 9 4 9 7.5 4.5C4 7 -2 7 -6.5 5.5Z";

export function Marble({
  tint,
  big,
  at,
  turn = 0,
}: {
  tint: Tint;
  big?: boolean;
  at?: Point;
  turn?: number;
}) {
  return (
    <span
      className={s.marble}
      data-tint={tint}
      data-big={big || undefined}
      style={at && place(...at)}
    >
      <svg viewBox="-10 -10 20 20" style={{ rotate: `${Math.round(turn)}deg` }} aria-hidden="true">
        <path d={RIBBON} />
        <path d={THREAD} />
      </svg>
    </span>
  );
}

export const tints: Tint[] = ["red", "green", "yellow"];

/** The marbles as they lie when the page opens: the same world, not yet running. */
export function Still({ track }: { track: Track }) {
  const world = new World(track);
  world.fill(DONE, SPARE);
  world.ready();
  let job = 0;
  return world.balls.map((b) => (
    <Marble
      key={b.id}
      big={b.big}
      tint={b.big ? jobs[job++].tint : tints[b.id % 3]}
      at={[b.x, b.y]}
      turn={b.angle}
    />
  ));
}
