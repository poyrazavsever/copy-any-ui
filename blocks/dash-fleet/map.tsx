import { memo, type RefObject, useLayoutEffect, useRef } from "react";
import s from "./dash-fleet.module.css";
import { LATE, lateness, nextOf, type Van, type Visit, whereIs } from "./data";
import {
  block,
  lanes,
  lengthOf,
  nodes,
  type Point,
  pathOf,
  river,
  roadsOut,
  streets,
} from "./town";

/** What has to fit on the screen, and its middle. */
const TOWN = { x: 862, y: 364, wide: 1060, high: 830 };
/** The list floats over the left side of the map. */
const PANEL = 372;
const view = (w: number, h: number) => {
  const left = w > 900 ? PANEL : 0;
  const z = Math.min((w - left) / TOWN.wide, h / TOWN.high);
  return { x: TOWN.x - left / 2 / z, y: TOWN.y, z };
};
type Camera = { x: number; y: number; z: number };
const place = (c: Camera, w: number, h: number) =>
  `translate(${w / 2 - c.x * c.z} ${h / 2 - c.y * c.z}) scale(${c.z})`;

export function TownMap({
  vans,
  days,
  chosen,
  stop,
  now,
  clock,
  follow,
  running,
  onChoose,
}: {
  vans: Van[];
  days: Record<string, Visit[]>;
  chosen: string | null;
  /** The stop that is being looked at. */
  stop: string | null;
  now: number;
  /** The same clock as `now`, but exact, for drawing. */
  clock: RefObject<number>;
  follow: boolean;
  running: boolean;
  onChoose: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const world = useRef<SVGGElement>(null);
  const marks = useRef<Record<string, HTMLButtonElement | null>>({});
  const camera = useRef<Camera | null>(null);

  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    const draw = (time: number) => {
      const el = box.current;
      if (!el) return;
      const dt = Math.min(0.05, last ? (time - last) / 1000 : 0);
      last = time;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const at = vans.map((v) => ({ id: v.id, ...whereIs(v, days[v.id], clock.current) }));
      const goal = view(w, h);
      const lead = follow && at.find((v) => v.id === chosen);
      if (lead) {
        goal.z *= 2;
        goal.x = lead.at[0] - (w > 900 ? PANEL / 2 / goal.z : 0);
        goal.y = lead.at[1];
      }
      const c = camera.current ?? goal;
      const k = still || !dt ? 1 : 1 - Math.exp(-dt * 5);
      camera.current = {
        x: c.x + (goal.x - c.x) * k,
        y: c.y + (goal.y - c.y) * k,
        z: c.z + (goal.z - c.z) * k,
      };
      const cam = camera.current;
      world.current?.setAttribute("transform", place(cam, w, h));
      // Stops keep a readable size on a small map and do not grow on a near one.
      world.current?.style.setProperty("--keep", `${0.88 / cam.z}`);
      for (const v of at) {
        const mark = marks.current[v.id];
        if (!mark) continue;
        const x = w / 2 + (v.at[0] - cam.x) * cam.z;
        const y = h / 2 + (v.at[1] - cam.y) * cam.z;
        mark.style.transform = `translate(${x}px, ${y}px)`;
        mark.style.setProperty("--turn", `${v.angle}deg`);
      }
      // With the clock standing still there is nothing to draw once the view has settled.
      const calm =
        Math.hypot(goal.x - cam.x, goal.y - cam.y) < 0.2 && Math.abs(goal.z - cam.z) < 0.001;
      frame = running || !calm ? requestAnimationFrame(draw) : 0;
    };
    draw(0);
    const size = new ResizeObserver(() => {
      if (!frame) draw(0);
    });
    if (box.current) size.observe(box.current);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [vans, days, chosen, clock, follow, running]);

  const van = vans.find((v) => v.id === chosen);
  const day = van ? days[van.id] : [];
  const next = nextOf(day, now);
  const late = lateness(day, now) >= LATE;
  const first = view(1440, 710);

  return (
    <section
      className={s.map}
      ref={box}
      data-chosen={Boolean(van)}
      data-late={late}
      aria-label="Map"
    >
      <svg aria-hidden="true">
        <g ref={world} transform={place(first, 1440, 710)}>
          <Town />
          {van && (
            <g key={`${van.id} ${van.stops.length}`}>
              <path className={s.been} d={day.map((v) => pathOf(v.way)).join("")} />
              {next >= 0 && (
                <path className={s.route} pathLength={1} d={ahead(van, day, next, now)} />
              )}
              {day.map((v, i) => {
                const [x, y] = nodes.get(v.node) as Point;
                return (
                  <g
                    key={v.id}
                    className={s.door}
                    data-done={v.arrives <= now}
                    data-on={v.id === stop}
                    transform={`translate(${x} ${y})`}
                  >
                    <circle r="15" />
                    <text y="6">{i + 1}</text>
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
      {vans.map((v) => (
        <button
          key={v.id}
          type="button"
          tabIndex={-1}
          ref={(el) => {
            marks.current[v.id] = el;
          }}
          className={s.van}
          data-late={lateness(days[v.id], now) >= LATE}
          data-on={v.id === chosen}
          aria-label={`${v.driver}'s van`}
          onClick={() => onChoose(v.id)}
        >
          <svg viewBox="-18 -18 36 36" aria-hidden="true">
            <path d="M15 0L-11 -12L-6 0L-11 12Z" />
          </svg>
          {v.id === chosen && <b>{v.driver}</b>}
        </button>
      ))}
    </section>
  );
}

/** The way that is still ahead, from where the van is now. */
const ahead = (van: Van, day: Visit[], next: number, now: number) => {
  const here = whereIs(van, day, now).at;
  const { way, long, arrives } = day[next];
  const before = next ? day[next - 1].goes : van.leaves;
  const gone = long * Math.max(0, (now - before) / Math.max(0.01, arrives - before));
  const rest = way.filter((_, i) => lengthOf(way.slice(0, i + 1)) > gone);
  const line = [here, ...rest, ...day.slice(next + 1).flatMap((v) => v.way)];
  return pathOf(line.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]));
};

const Town = memo(function Town() {
  return (
    <>
      <g className={s.ground}>
        <path className={s.park} d={block(2, 4, 8, 9)} />
        <path className={s.park} d={block(3, 4, 2, 3)} />
        <path className={s.water} d={pathOf(river)} />
        <path className={s.rail} d="M-400 250L470 318Q690 336 742 250T960 -260" />
        <rect
          className={s.station}
          x="-30"
          y="-11"
          width="60"
          height="22"
          rx="3"
          transform="translate(696 292) rotate(-28)"
        />
      </g>
      <g className={s.streets}>
        {lanes.map((line) => (
          <path key={line.join()} d={pathOf(line)} strokeWidth="4" />
        ))}
        {roadsOut.map((line) => (
          <path key={line.join()} d={pathOf(line)} strokeWidth="9" />
        ))}
        {streets.map((street) => (
          <path
            key={street.id}
            d={pathOf(street.line)}
            strokeWidth={street.ring === 4 ? 17 : street.ring ? 8 : 10}
          />
        ))}
      </g>
      <g className={s.names}>
        <text x="858" y="130">
          Lowmere
        </text>
        <text x="858" y="150">
          Park
        </text>
        <text x="894" y="690">
          The Common
        </text>
        <text x="604" y="559">
          River Ash
        </text>
      </g>
    </>
  );
});
