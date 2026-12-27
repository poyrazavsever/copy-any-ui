"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, memo, type PointerEvent, useMemo, useRef, useState } from "react";
import { freeOn, nightsOf, tentOn } from "./booking";
import s from "./campsite.module.css";
import { momentAt } from "./day";
import {
  FIELD,
  isEarly,
  isEvening,
  isLate,
  PITCHES,
  type Pitch,
  type SunDay,
  shadeOf,
  sleeps,
  sunDay,
  sunlit,
  TREES,
} from "./meadow";
import { broadTree, grass, shore } from "./scenery";
import { useStay } from "./stay";
import { clock, daylight, SEASONS, sunAt } from "./sun";
import type { TentKind } from "./tent";
import { smallTent, TentShapes } from "./tent-art";

/** Drawing units per metre along the ground, into the picture, and up. */
const M = 10;
const DEEP = 5.4;
const HIGH = 8.4;
const LEFT = 60;
const TOP = 78;
const W = FIELD.width * M + LEFT * 2;
const H = TOP + FIELD.depth * DEEP + 74;
const px = (x: number) => LEFT + x * M;
const py = (y: number) => TOP + y * DEEP;

const DAWN = 4;
const DUSK = 22.5;
const across = (hour: number) => 3 + ((hour - DAWN) / (DUSK - DAWN)) * 94;
const above = (altitude: number) => 84 - altitude * 1.16;

const filters: {
  id: string;
  label: string;
  test: (p: Pitch, day: SunDay, set: number) => boolean;
}[] = [
  { id: "all", label: "All 24", test: () => true },
  { id: "early", label: "Sun by seven", test: (_, day) => isEarly(day) },
  { id: "late", label: "Shade till half past eight", test: (_, day) => isLate(day) },
  { id: "evening", label: "Evening sun", test: (_, day, set) => isEvening(day, set) },
  { id: "lake", label: "By the water", test: (p) => p.lake },
  { id: "power", label: "Power", test: (p) => p.power },
];

const KINDS: TentKind[] = ["ridge", "bell", "tunnel"];
const CROWNS = [3, 14, 25].map((seed) => broadTree(seed, 0, 118, 100));

const Defs = memo(function Defs() {
  return (
    <defs>
      {CROWNS.map((tree, i) => (
        <g key={tree.dark} id={`camp-tree-${i}`}>
          <path d={tree.dark} className={s.leaf} />
          <path d={tree.light} className={s.leafLight} />
        </g>
      ))}
      <g id="camp-pine">
        <path d="M0-150C16-96 62-34 84-6 40 8-40 8-84-6-62-34-16-96 0-150Z" className={s.wood} />
        <path
          d="M0-96C20-36 80 40 104 74 50 92-50 92-104 74-80 40-20-36 0-96Z"
          className={s.wood}
        />
        <path
          d="M0-150C16-96 62-34 84-6 60 3 34 6 12 6 22-40 12-100 0-150ZM30 14C56 36 88 54 104 74 74 85 44 88 16 88 30 62 34 36 30 14Z"
          className={s.pineLight}
        />
      </g>
      {KINDS.map((kind) => (
        <g key={kind} strokeLinejoin="round" strokeLinecap="round">
          <g id={`camp-${kind}`}>
            <TentShapes shapes={smallTent(kind)} />
          </g>
          <g id={`camp-${kind}-lit`}>
            <TentShapes shapes={smallTent(kind, true)} />
          </g>
        </g>
      ))}
      <clipPath id="camp-field">
        <path
          d={`M-10 ${TOP - 8}C200 ${TOP - 20} 420 ${TOP + 4} 700 ${TOP - 8}S1200 ${TOP - 18} ${W + 10} ${TOP - 4}V${H + 10}H-10Z`}
        />
      </clipPath>
    </defs>
  );
});

const Ground = memo(function Ground() {
  return (
    <>
      <rect width={W} height="12" fill="var(--hill-mid)" />
      <path d={shore(9, -10, W, 2, 20)} fill="var(--hill-near)" />
      <rect y="6" width={W} height={TOP + 14} fill="var(--lake-far)" />
      <rect y={TOP - 46} width={W} height="66" fill="var(--lake-near)" opacity="0.7" />
      <g clipPath="url(#camp-field)">
        <rect width={W} height={H + 10} fill="var(--grass-far)" />
        {[0, 2, 4, 6].map((i) => (
          <rect
            key={i}
            y={TOP + i * 58}
            width={W}
            height="58"
            fill="var(--grass-mid)"
            opacity="0.42"
          />
        ))}
        <path
          className={s.track}
          d={`M${px(43)} ${H + 20}C${px(41)} ${py(60)} ${px(43)} ${py(50)} ${px(41)} ${py(45)}S${px(27)} ${py(33)} ${px(26)} ${py(24)} ${px(30)} ${py(10)} ${px(46)} ${py(4)}M${px(41)} ${py(45)}C${px(52)} ${py(46)} ${px(64)} ${py(46)} ${px(76)} ${py(45)}S${px(98)} ${py(42)} ${px(102)} ${py(40)}M${px(76)} ${py(45)}C${px(78)} ${py(32)} ${px(72)} ${py(20)} ${px(70)} ${py(4)}`}
        />
      </g>
      <g className={s.jetty}>
        <path d={`M${px(45)} ${TOP + 8}V${TOP - 48}h22V${TOP + 8}Z`} />
        <path
          className={s.boards}
          d={`M${px(45)} ${TOP - 38}h22m-22 10h22m-22 10h22m-22 10h22m-22 10h22`}
        />
      </g>
      <path d={grass(8, 110, 0, W, TOP - 4, 13)} fill="var(--grass-mid)" />
    </>
  );
});

interface Upright {
  key: string;
  y: number;
  node: React.ReactNode;
}

const forest: Upright[] = TREES.map((tree, i) => {
  const size = (tree.r * M) / 100;
  const foot = py(tree.y);
  const middle = foot - tree.h * HIGH;
  return {
    key: `tree-${tree.x}-${tree.y}`,
    y: tree.y,
    node: tree.pine ? (
      <use href="#camp-pine" transform={`translate(${px(tree.x)} ${foot - 52}) scale(0.4 0.52)`} />
    ) : (
      <>
        {!tree.bush && (
          <path
            className={s.trunk}
            d={`M${px(tree.x) - 4} ${foot}L${px(tree.x) - 2.5} ${middle}h5L${px(tree.x) + 4} ${foot}Z`}
          />
        )}
        <use
          href={`#camp-tree-${i % 3}`}
          transform={`translate(${px(tree.x)} ${middle}) scale(${size} ${size * (tree.bush ? 0.8 : 0.98)})`}
        />
      </>
    ),
  };
});

/** The time of the landscape palette that matches a height of the sun. */
function paletteHour(altitude: number, morning: boolean) {
  const steps: [number, number][] = morning
    ? [
        [-1, 5.8],
        [8, 6.6],
        [24, 9],
        [45, 13.5],
      ]
    : [
        [-1, 21.5],
        [4, 20.6],
        [18, 18.6],
        [45, 13.5],
      ];
  if (altitude <= steps[0][0]) return steps[0][1];
  for (let i = 1; i < steps.length; i++) {
    const [[a0, h0], [a1, h1]] = [steps[i - 1], steps[i]];
    if (altitude < a1) return h0 + ((h1 - h0) * (altitude - a0)) / (a1 - a0);
  }
  return 13.5;
}

const length = (hours: number) => {
  const minutes = Math.round((hours % 1) * 60);
  return minutes ? `${Math.floor(hours)} h ${minutes} min` : `${hours} hours`;
};

export function Pitches() {
  const { pitch, choosePitch, from, nights, shownTent } = useStay();
  const [season, setSeason] = useState(SEASONS[1]);
  const [hour, setHour] = useState(8.25);
  const [filter, setFilter] = useState(filters[0]);
  const sky = useRef<HTMLDivElement>(null);
  const spots = useRef<HTMLDivElement>(null);
  const [rise, set] = daylight(season.day);
  const now = Math.max(rise, Math.min(set, hour));
  const sun = sunAt(season.day, now);
  const moment = momentAt(paletteHour(sun.altitude, now < 13.2));

  const arc = useMemo(() => {
    const points: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const h = rise + ((set - rise) * i) / 48;
      points.push(`${across(h).toFixed(2)} ${above(sunAt(season.day, h).altitude).toFixed(2)}`);
    }
    return `M${points.join("L")}`;
  }, [rise, set, season]);

  const free = useMemo(() => new Set(freeOn(from, nights).map((p) => p.id)), [from, nights]);
  const fitting = useMemo(
    () =>
      new Set(PITCHES.filter((p) => filter.test(p, sunDay(p, season.day), set)).map((p) => p.id)),
    [filter, season, set],
  );
  const standing = PITCHES.flatMap((p) => {
    if (p.id === pitch.id && free.has(p.id)) return [{ pitch: p, kind: shownTent, yours: true }];
    const kind = nightsOf(from, nights)
      .map((night) => tentOn(p.id, night))
      .find(Boolean);
    return kind ? [{ pitch: p, kind, yours: false }] : [];
  });

  const uprights = [
    ...forest,
    ...standing.map((tent) => {
      const at = `translate(${px(tent.pitch.x + 0.6)} ${py(tent.pitch.y + 0.6)}) scale(0.74)`;
      return {
        key: `tent-${tent.pitch.id}-${tent.kind}-${tent.yours}`,
        y: tent.pitch.y,
        node: (
          <g transform={at}>
            <g className={tent.yours ? s.rising : undefined}>
              <use href={`#camp-${tent.kind}`} />
              {moment.light.lantern > 0 && (
                <use href={`#camp-${tent.kind}-lit`} className={s.lit} />
              )}
            </g>
          </g>
        ),
      };
    }),
  ].sort((a, b) => a.y - b.y);

  const day = sunDay(pitch, season.day);
  const bright = sunlit(pitch, season.day, now);
  const isFree = free.has(pitch.id);
  const move = (next: number) => setHour(Math.round(Math.max(rise, Math.min(set, next)) * 12) / 12);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const share = ((event.clientX - box.left) / box.width) * 100;
    move(DAWN + ((share - 3) / 94) * (DUSK - DAWN));
  };

  const sunKeys = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowRight: 0.25,
      ArrowUp: 0.25,
      ArrowLeft: -0.25,
      ArrowDown: -0.25,
      PageUp: 1,
      PageDown: -1,
    };
    if (event.key === "Home") move(rise);
    else if (event.key === "End") move(set);
    else if (steps[event.key]) move(now + steps[event.key]);
    else return;
    event.preventDefault();
  };

  const pick = (next: Pitch, focus = false) => {
    choosePitch(next.id);
    const button = spots.current?.querySelector<HTMLButtonElement>(`[data-pitch="${next.id}"]`);
    if (focus) button?.focus({ preventScroll: true });
    // On a phone the meadow is wider than the screen: bring the pitch into view sideways only.
    const scroller = spots.current?.closest<HTMLElement>("[data-scroller]");
    if (button && scroller && scroller.scrollWidth > scroller.clientWidth) {
      const left = button.offsetLeft + button.offsetWidth / 2 - scroller.clientWidth / 2;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
    }
  };

  /** Arrow keys walk to the nearest pitch in that direction. */
  const walk = (event: KeyboardEvent) => {
    const ways: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const way = ways[event.key];
    if (!way) return;
    event.preventDefault();
    let best: Pitch | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const other of PITCHES) {
      const dx = other.x - pitch.x;
      const dy = other.y - pitch.y;
      const ahead = dx * way[0] + dy * way[1];
      if (ahead < 3) continue;
      const cost = ahead + 2.4 * Math.abs(dx * way[1] + dy * way[0]);
      if (cost < least) [best, least] = [other, cost];
    }
    if (best) pick(best, true);
  };

  /** Previous or next among the pitches that fit the filter. */
  const step = (by: number) => {
    const list = PITCHES.filter((p) => fitting.has(p.id));
    if (!list.length) return;
    const at = list.findIndex((p) => p.id === pitch.id);
    const next =
      at < 0
        ? by > 0
          ? (list.find((p) => p.id > pitch.id) ?? list[0])
          : ([...list].reverse().find((p) => p.id < pitch.id) ?? list[list.length - 1])
        : list[(at + by + list.length) % list.length];
    pick(next);
  };

  return (
    <section className={s.pitches} id="pitches" aria-labelledby="pitches-title">
      <div className={s.pitchesHead}>
        <h2 id="pitches-title">Drag the sun, watch the shade</h2>
        <fieldset className={s.seasons}>
          <legend className={s.hidden}>Day of the year</legend>
          {SEASONS.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name="season"
                checked={season === item}
                onChange={() => setSeason(item)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <fieldset className={s.filters}>
        <legend className={s.hidden}>Show pitches with</legend>
        {filters.map((item) => (
          <label key={item.id}>
            <input
              type="radio"
              name="light"
              checked={filter === item}
              onChange={() => setFilter(item)}
            />
            <span>{item.label}</span>
          </label>
        ))}
        <output>
          {fitting.size
            ? `${fitting.size} ${fitting.size === 1 ? "pitch" : "pitches"}, ${[...fitting].filter((id) => free.has(id)).length} free on your nights`
            : "None on this day. The sun clears the wood later."}
        </output>
      </fieldset>

      <div className={s.scene} style={moment.vars}>
        <div className={s.sky} ref={sky} onPointerDown={drag} onPointerMove={drag}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={arc} className={s.arc} />
          </svg>
          <div
            className={s.sunHandle}
            style={{ left: `${across(now)}%`, top: `${above(sun.altitude)}%` }}
            role="slider"
            tabIndex={0}
            aria-label="Time of day"
            aria-valuemin={Math.round(rise * 60)}
            aria-valuemax={Math.round(set * 60)}
            aria-valuenow={Math.round(now * 60)}
            aria-valuetext={`${clock(now)}, sun ${Math.max(0, Math.round(sun.altitude))} degrees high`}
            onKeyDown={sunKeys}
          >
            <span />
          </div>
          <output
            className={s.sunTime}
            style={{
              left: `clamp(38px, ${across(now)}%, calc(100% - 38px))`,
              top: `${above(sun.altitude)}%`,
            }}
            aria-hidden="true"
          >
            {clock(now)}
          </output>
          <svg
            className={s.skyHills}
            viewBox="0 0 1400 90"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="var(--hill-far)"
              d="M0 40C120 20 240 34 360 42S620 6 780 14 1000 44 1120 34 1300 2 1400 10V90H0Z"
            />
            <path
              fill="var(--hill-mid)"
              d="M0 66C160 52 300 66 460 60S740 40 900 50 1180 66 1400 42V90H0Z"
            />
          </svg>
        </div>
        <section
          className={s.scroller}
          data-scroller
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a wide map that scrolls sideways on phones
          tabIndex={0}
          aria-label="Map of the meadow, looking south over the lake"
        >
          <div className={s.map}>
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              <Defs />
              <Ground />
              {PITCHES.map((p) => (
                <rect
                  key={p.id}
                  x={px(p.x - p.w / 2)}
                  y={py(p.y - p.d / 2)}
                  width={p.w * M}
                  height={p.d * DEEP}
                  rx="9"
                  className={s.plot}
                  data-dim={!fitting.has(p.id)}
                  data-on={p.id === pitch.id}
                />
              ))}
              <g clipPath="url(#camp-field)">
                <g transform={`translate(${LEFT} ${TOP}) scale(${M} ${DEEP})`} className={s.shades}>
                  {[
                    ...TREES,
                    ...standing.map((t) => ({
                      x: t.pitch.x,
                      y: t.pitch.y,
                      r: t.kind === "bell" ? 2.4 : 1.7,
                      h: 1.1,
                    })),
                  ].map((tree) => {
                    const shade = shadeOf(tree, season.day, now);
                    if (!shade) return null;
                    return (
                      <g key={`${tree.x}-${tree.y}`}>
                        <ellipse
                          rx={Math.min(shade.long, 190)}
                          ry={shade.wide}
                          transform={`translate(${shade.x.toFixed(2)} ${shade.y.toFixed(2)}) rotate(${shade.turn.toFixed(2)})`}
                        />
                        <path
                          d={`M${tree.x} ${tree.y}L${shade.x.toFixed(2)} ${shade.y.toFixed(2)}`}
                        />
                      </g>
                    );
                  })}
                </g>
              </g>
              {uprights.map((item) => (
                <g key={item.key}>{item.node}</g>
              ))}
            </svg>
            <div ref={spots} className={s.spots}>
              {PITCHES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-pitch={p.id}
                  data-dim={!fitting.has(p.id)}
                  data-taken={!free.has(p.id)}
                  aria-pressed={p.id === pitch.id}
                  aria-label={`Pitch ${p.id}, ${p.size}${free.has(p.id) ? "" : ", taken on your nights"}`}
                  tabIndex={p.id === pitch.id ? 0 : -1}
                  style={{
                    left: `${(px(p.x - p.w / 2) / W) * 100}%`,
                    top: `${(py(p.y - p.d / 2) / H) * 100}%`,
                    width: `${((p.w * M) / W) * 100}%`,
                    height: `${((p.d * DEEP) / H) * 100}%`,
                  }}
                  onClick={() => pick(p)}
                  onKeyDown={walk}
                >
                  <span>{p.id}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <article className={s.plate} aria-label={`Pitch ${pitch.id}`}>
        <div className={s.plateName}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous pitch">
            <ChevronLeft aria-hidden="true" />
          </button>
          <p aria-live="polite">
            <span className={s.hidden}>Pitch </span>
            {pitch.id}
          </p>
          <button type="button" onClick={() => step(1)} aria-label="Next pitch">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
        <div className={s.plateFacts}>
          <h3>{day.spans.length ? `First sun at ${clock(day.spans[0][0])}` : "Shade all day"}</h3>
          <p>
            {pitch.w} by {pitch.d} metres, up to {sleeps(pitch.size)} people
            {pitch.power ? ", with power" : ""}
            {pitch.lake ? ", on the water" : ""}
          </p>
        </div>
        <div className={s.plateSun}>
          <div
            className={s.bar}
            role="img"
            aria-label={`In the sun ${day.spans.map(([a, b]) => `from ${clock(a)} to ${clock(b)}`).join(", ") || "never"}`}
          >
            {day.spans.map(([a, b]) => (
              <i key={a} style={{ left: `${across(a)}%`, width: `${across(b) - across(a)}%` }} />
            ))}
            <b style={{ left: `${across(now)}%` }} data-bright={bright > 0.5} />
          </div>
          <div className={s.barHours} aria-hidden="true">
            {[6, 10, 14, 18, 22].map((h) => (
              <span key={h} style={{ left: `${across(h)}%` }}>
                {h}
              </span>
            ))}
          </div>
          <p>
            {length(day.hours)} of sun on a clear day. At {clock(now)} it is{" "}
            {bright > 0.8
              ? "in full sun"
              : bright > 0.5
                ? "mostly in the sun"
                : bright > 0.15
                  ? "mostly in the shade"
                  : "in the shade"}
            .
          </p>
        </div>
        <div className={s.platePrice}>
          <p>
            <b>£{pitch.price}</b> a night
          </p>
          <a href="#nights" className={s.button} data-quiet={!isFree}>
            {isFree ? "Choose nights" : "Taken, see nights"}
          </a>
        </div>
      </article>
    </section>
  );
}
