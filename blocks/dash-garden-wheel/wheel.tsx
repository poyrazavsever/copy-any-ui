"use client";

import {
  memo,
  type PointerEvent,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import s from "./dash-garden-wheel.module.css";
import { CROPS, dateOf, JOBS, mod, PICKS, type Pick, shortDate, spans, WEEKS } from "./data";
import { Disc } from "./turn";

/*
 * Three discs on one pin and a lemon arm with three windows. Discs are drawn round 0 0 with the
 * reading line at nine o'clock; turning one clockwise brings up what comes later in the year.
 */

export type WheelHandle = { turnTo: (disc: DiscName, index: number) => void };
export type DiscName = "week" | "crop" | "job";

const NAMES: DiscName[] = ["week", "crop", "job"];
const COUNT = { week: WEEKS, crop: CROPS.length, job: PICKS.length };
const STEP = { week: 360 / WEEKS, crop: 360 / CROPS.length, job: 30 };
/** Outer edge of each disc in drawing units. */
const EDGE = { week: 500, crop: 356, job: 168 };
const HUB = 62;
const SLOT = { r: 190, wide: 20, half: 5.6, week: 2.8 };
export const JOB_NAME: Record<Pick, string> = {
  all: "All",
  sow: "Sow",
  plant: "Plant",
  pick: "Pick",
};

const n = (v: number) => Math.round(v * 100) / 100;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A point at `deg` clockwise from nine o'clock. */
const at = (r: number, deg: number) =>
  `${n(-r * Math.cos(rad(deg)))} ${n(-r * Math.sin(rad(deg)))}`;
const arc = (r: number, from: number, to: number) =>
  `M${at(r, from)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${at(r, to)}`;

const slotShape = (() => {
  const [out, inn] = [SLOT.r + SLOT.wide / 2, SLOT.r - SLOT.wide / 2];
  return `M${at(out, -SLOT.half)}A${out} ${out} 0 0 1 ${at(out, SLOT.half)}L${at(inn, SLOT.half)}A${inn} ${inn} 0 0 0 ${at(inn, -SLOT.half)}Z`;
})();

const WeekDisc = memo(function WeekDisc() {
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
      <circle r="499" className={s.leaf} />
      {Array.from({ length: WEEKS }, (_, week) => (
        <g
          key={shortDate(week)}
          transform={`rotate(${n(-week * STEP.week)})`}
          data-first={week % 4 === 0}
        >
          <path
            d={`M${at(499, STEP.week / 2)}L${at(week % 4 === 3 ? 356 : 484, STEP.week / 2)}`}
            transform={`rotate(${n(-STEP.week)})`}
            className={s.tick}
          />
          <text x="-474" y="0" dy="0.35em" className={s.date}>
            {shortDate(week)}
          </text>
        </g>
      ))}
    </svg>
  );
});

const CropDisc = memo(function CropDisc({ frost, only }: { frost: number; only: Pick }) {
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
      <defs>
        <clipPath id="gw-slot">
          <path d={slotShape} />
        </clipPath>
      </defs>
      <circle r={EDGE.crop} className={s.beet} />
      {CROPS.map((crop, k) => (
        <g key={crop.id} transform={`rotate(${-k * STEP.crop})`}>
          {k % 6 === 0 && (
            <path
              d={`M${at(EDGE.crop, STEP.crop / 2)}L${at(EDGE.job, STEP.crop / 2)}`}
              className={s.fold}
            />
          )}
          <text x="-338" y="0" dy="0.35em" className={s.crop}>
            {crop.name}
          </text>
          <path d={slotShape} className={s.slot} />
          <g clipPath="url(#gw-slot)">
            <g data-strip="">
              {JOBS.map((job, i) =>
                only !== "all" && only !== job
                  ? null
                  : spans(crop, job, frost).flatMap(([from, to]) => {
                      const last = from + mod(to - from);
                      return [-WEEKS, 0, WEEKS].map((year) => (
                        <path
                          key={`${job}${from}${year}`}
                          d={arc(
                            only === "all" ? SLOT.r + 7 - i * 7 : SLOT.r,
                            -(from + year - 0.5) * SLOT.week,
                            -(last + year + 0.5) * SLOT.week,
                          )}
                          data-job={job}
                          strokeWidth={only === "all" ? 7 : 22}
                        />
                      ));
                    }),
              )}
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
});

/** The four jobs, three times round. */
const JOB_TURNS = Array.from({ length: 12 }, (_, k) => k * STEP.job);

const JobDisc = memo(function JobDisc() {
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
      <circle r={EDGE.job} className={s.carrot} />
      {JOB_TURNS.map((turn) => (
        <text
          key={turn}
          x="-150"
          y="0"
          dy="0.35em"
          transform={`rotate(${-turn})`}
          className={s.job}
        >
          {JOB_NAME[PICKS[(turn / STEP.job) % 4]]}
        </text>
      ))}
    </svg>
  );
});

/** The windows in the arm: left edge and width in drawing units. */
const WINDOWS: Record<DiscName, [number, number]> = {
  week: [-486, 122],
  crop: [-350, 176],
  job: [-160, 82],
};
const HIGH = 66;

function armPath() {
  const [h, r] = [46, 60];
  const y = n(Math.sqrt(HUB * HUB - (h - 14) ** 2));
  let d = `M-512 ${-h}H${-y - 14}Q${-y} ${-h} ${-y + 4} ${-h + 10}A${HUB} ${HUB} 0 1 1 ${-y + 4} ${h - 10}Q${-y} ${h} ${-y - 14} ${h}H-512Q-526 ${h} -526 ${h - 14}V${-h + 14}Q-526 ${-h} -512 ${-h}Z`;
  for (const [x, w] of Object.values(WINDOWS)) {
    const c = 9;
    d += `M${x + c} ${-HIGH / 2}h${w - 2 * c}q${c} 0 ${c} ${c}v${HIGH - 2 * c}q0 ${c} ${-c} ${c}h${-(w - 2 * c)}q${-c} 0 ${-c} ${-c}v${-(HIGH - 2 * c)}q0 ${-c} ${c} ${-c}z`;
  }
  return `${d}M${r * 0.16} 0a${r * 0.16} ${r * 0.16} 0 1 0 ${-r * 0.32} 0a${r * 0.16} ${r * 0.16} 0 1 0 ${r * 0.32} 0z`;
}

const Arm = memo(function Arm() {
  return (
    <svg viewBox="-530 -530 1060 1060" className={s.arm} aria-hidden="true">
      <path d={armPath()} fillRule="evenodd" />
    </svg>
  );
});

type Props = {
  value: Record<DiscName, number>;
  frost: number;
  onTurn: (disc: DiscName, index: number) => void;
  handle: RefObject<WheelHandle | null>;
};

export function Wheel({ value, frost, onTurn, handle }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const layers = useRef<Partial<Record<DiscName, HTMLDivElement | null>>>({});
  const discs = useRef<Record<DiscName, Disc> | null>(null);
  const run = useRef<() => void>(() => {});
  const drag = useRef<{ id: number; disc: DiscName; last: number; moved: number } | null>(null);
  const tell = useRef(onTurn);
  tell.current = onTurn;
  const start = useRef(value);

  useEffect(() => {
    const from = start.current;
    const set = {
      week: new Disc(STEP.week, from.week, 1.6),
      crop: new Disc(STEP.crop, from.crop, 1.2),
      job: new Disc(STEP.job, from.job, 0.7),
    };
    discs.current = set;
    const told = { ...from };
    const beside: Record<DiscName, Disc[]> = {
      week: [set.crop],
      crop: [set.week, set.job],
      job: [set.crop],
    };
    let frame = 0;
    let before = 0;

    const paint = () => {
      for (const name of NAMES) {
        const layer = layers.current[name];
        if (layer) layer.style.transform = `rotate(${n(set[name].shown)}deg)`;
        const index = mod(set[name].index, COUNT[name]);
        if (index !== told[name]) {
          told[name] = index;
          tell.current(name, index);
        }
      }
      const slide = mod(set.week.shown / STEP.week) * SLOT.week;
      for (const strip of layers.current.crop?.querySelectorAll("[data-strip]") ?? []) {
        strip.setAttribute("transform", `rotate(${n(slide)})`);
      }
    };
    const tick = (now: number) => {
      const time = Math.min(0.04, before ? (now - before) / 1000 : 1 / 60);
      before = now;
      const parts = Math.max(1, Math.ceil(time / 0.005));
      for (let i = 0; i < parts; i++) {
        for (const name of NAMES) set[name].move(time / parts, beside[name]);
      }
      paint();
      frame = NAMES.every((name) => set[name].still) ? 0 : requestAnimationFrame(tick);
    };
    run.current = () => {
      if (frame) return;
      before = 0;
      frame = requestAnimationFrame(tick);
    };
    paint();
    return () => cancelAnimationFrame(frame);
  }, []);

  /** Shortest way round to a value. */
  const turnTo = (name: DiscName, index: number) => {
    const disc = discs.current?.[name];
    if (!disc) return;
    const count = COUNT[name];
    const way = mod(index - disc.aim + count / 2, count) - count / 2;
    const goal = disc.aim + way;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) disc.jump(goal);
    else disc.turnTo(goal);
    run.current();
  };
  useImperativeHandle(handle, () => ({ turnTo }));

  /** Where the pointer is, seen from the pin. */
  const read = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return null;
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return { far: (Math.hypot(x, y) / r.width) * 1000, deg: (Math.atan2(-y, -x) * 180) / Math.PI };
  };
  const down = (e: PointerEvent) => {
    const p = read(e);
    if (!p || p.far > EDGE.week || e.button !== 0 || drag.current) return;
    const disc = p.far > EDGE.crop ? "week" : p.far > EDGE.job ? "crop" : "job";
    drag.current = { id: e.pointerId, disc, last: p.deg, moved: 0 };
    discs.current?.[disc].grab();
    box.current?.setPointerCapture(e.pointerId);
    box.current?.setAttribute("data-hold", "");
    run.current();
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    const p = read(e);
    if (!d || d.id !== e.pointerId || !p) return;
    const by = mod(p.deg - d.last + 180, 360) - 180;
    d.last = p.deg;
    d.moved += Math.abs(by) * (p.far / 100);
    discs.current?.[d.disc].pull(by);
  };
  const up = (e: PointerEvent, tap: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    box.current?.removeAttribute("data-hold");
    const disc = discs.current?.[d.disc];
    if (!disc) return;
    disc.release();
    if (tap && d.moved < 6) {
      const goal = disc.index - Math.round(d.last / disc.step);
      turnTo(d.disc, mod(goal, COUNT[d.disc]));
    }
    run.current();
  };

  const label = { week: "Week", crop: "Vegetable", job: "Job" };
  const text = {
    week: dateOf(value.week),
    crop: CROPS[value.crop].name,
    job: value.job === 0 ? "All jobs" : JOB_NAME[PICKS[value.job]],
  };

  return (
    <div
      ref={box}
      className={s.wheel}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => up(e, true)}
      onPointerCancel={(e) => up(e, false)}
    >
      {NAMES.map((name) => (
        <div
          key={name}
          ref={(el) => {
            layers.current[name] = el;
          }}
          className={s.disc}
          data-disc={name}
          style={{ transform: `rotate(${start.current[name] * STEP[name]}deg)` }}
        >
          {name === "week" && <WeekDisc />}
          {name === "crop" && <CropDisc frost={frost} only={PICKS[value.job]} />}
          {name === "job" && <JobDisc />}
        </div>
      ))}
      <Arm />
      {NAMES.map((name) => (
        <div
          key={name}
          role="slider"
          tabIndex={0}
          aria-label={label[name]}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={COUNT[name] - 1}
          aria-valuenow={value[name]}
          aria-valuetext={text[name]}
          className={s.grip}
          style={{
            left: `${50 + WINDOWS[name][0] / 10}%`,
            width: `${WINDOWS[name][1] / 10}%`,
          }}
          onKeyDown={(e) => {
            const leap = name === "week" ? 4 : name === "crop" ? 6 : 1;
            const by: Record<string, number> = {
              ArrowUp: 1,
              ArrowRight: 1,
              ArrowDown: -1,
              ArrowLeft: -1,
              PageUp: leap,
              PageDown: -leap,
            };
            const aim = discs.current?.[name].aim ?? value[name];
            const ends: Record<string, number> = { Home: 0, End: COUNT[name] - 1 };
            const to = e.key in by ? aim + by[e.key] : ends[e.key];
            if (to === undefined) return;
            e.preventDefault();
            turnTo(name, mod(to, COUNT[name]));
          }}
        />
      ))}
    </div>
  );
}
