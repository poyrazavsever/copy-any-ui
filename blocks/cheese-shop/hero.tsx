"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./cheese-shop.module.css";
import {
  angleFor,
  type Cheese,
  cheeseOf,
  gramsAt,
  mostPieces,
  type Piece,
  pounds,
  priceOf,
  weight,
} from "./cheeses";
import { calm, useShop } from "./shop";
import { FRONT, R, Solid } from "./solid";

/** The side of the wheel that is already open. The next wedge starts here. */
const EDGE = -50;
const LEAST = 6;
const MOST = 90;
/** How far the wheel is open when it is fresh, and when we fetch a new one. */
const OPEN = 38;
const WIDEST = 88;

const quick = ["long-alder", "saffron-ditch", "nightjar"];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Runs a tween; starting a new one ends the old one. */
function useTween() {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return useCallback((ms: number, step: (t: number) => void) => {
    cancelAnimationFrame(frame.current);
    if (calm()) {
      step(1);
      return;
    }
    let begin = 0;
    const tick = (now: number) => {
      begin ||= now;
      const t = clamp((now - begin) / ms, 0, 1);
      step(t);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);
}

/* The board */

const BOARD = { width: 600, height: 216, apex: 168 };

/** Lays the pieces side by side and shrinks them together when it gets tight. */
function layOut(pieces: Piece[]) {
  const spans = pieces.map((p) => {
    const angle = Math.min(100, angleFor(cheeseOf(p.cheese), p.grams));
    // A very wide wedge also reaches a little to the left of its point.
    const left = Math.max(0, -Math.cos(((FRONT - angle) * Math.PI) / 180) * R);
    return { angle, left, width: left + R };
  });
  const gap = 44;
  const total = spans.reduce((all, x) => all + x.width, 0) + gap * Math.max(0, pieces.length - 1);
  const scale = Math.min(0.42, (BOARD.width - 50) / Math.max(1, total));
  let x = 26;
  return spans.map(({ angle, left, width }) => {
    const spot = { x: x + left * scale, y: BOARD.apex, scale, angle, left, width };
    x += (width + gap) * scale;
    return spot;
  });
}

type Point = { x: number; y: number; scale: number; middle: number };
type Trip = { key: string; cheese: Cheese; angle: number; start: Point; end: Point };

/** The signature: a wedge leaves the wheel, turns in the air and lands on the board. */
function Flight({ trip, onLand }: { trip: Trip; onLand: (key: string) => void }) {
  const [t, setT] = useState(0);
  const land = useRef(onLand);
  land.current = onLand;
  useEffect(() => {
    let frame = 0;
    let begin = 0;
    const tick = (now: number) => {
      begin ||= now;
      const next = Math.min(1, (now - begin) / 980);
      setT(next);
      if (next < 1) frame = requestAnimationFrame(tick);
      else land.current(trip.key);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [trip.key]);

  const { start, end, angle } = trip;
  const out = easeOut(clamp(t / 0.45, 0, 1)) * 120 * start.scale;
  const go = easeInOut(clamp((t - 0.2) / 0.8, 0, 1));
  const lift = Math.sin(Math.PI * go);
  const way = (start.middle * Math.PI) / 180;
  const x = mix(start.x + Math.cos(way) * out, end.x, go);
  const y = mix(start.y + Math.sin(way) * out, end.y, go) - lift * 70 * start.scale;
  const scale = mix(start.scale, end.scale, go) * (1 + lift * 0.14);
  const middle = mix(start.middle, end.middle, go);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Solid
        from={middle - angle / 2}
        to={middle + angle / 2}
        look={trip.cheese.look}
        shadow={1 + lift * 3}
      />
    </g>
  );
}

export function Hero() {
  const { wheel, setWheel, pieces, add, remove, sum } = useShop();
  const cheese = cheeseOf(wheel);
  const [angle, setAngle] = useState(30);
  const [gap, setGap] = useState({ from: OPEN, to: OPEN });
  /** How much the wheel still has to turn: 1 right after a cut, 0 at rest. */
  const [turn, setTurn] = useState({ left: 0, by: 0 });
  const [trips, setTrips] = useState<Trip[]>([]);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLElement>(null);
  const wheelSvg = useRef<SVGSVGElement>(null);
  const boardSvg = useRef<SVGSVGElement>(null);
  const grab = useRef<number | null>(null);
  const spin = useTween();
  const move = useTween();

  const grams = gramsAt(cheese, angle);
  const price = priceOf(cheese, grams);
  const full = pieces.length >= mostPieces;
  const spots = layOut(pieces);

  const turnWheel = useCallback(
    (by: number, wait = 0) =>
      spin(620 + wait, (t) => {
        const gone = clamp((t * (620 + wait) - wait) / 620, 0, 1);
        setTurn({ left: 1 - easeInOut(gone), by });
      }),
    [spin],
  );

  // A new wheel comes in from the map or the short list: it turns into place.
  const last = useRef(wheel);
  useEffect(() => {
    if (last.current === wheel) return;
    last.current = wheel;
    setGap({ from: OPEN, to: OPEN });
    turnWheel(30);
  }, [wheel, turnWheel]);

  const angleAt = (e: PointerEvent) => {
    const m = wheelSvg.current?.getScreenCTM();
    if (!m) return angle;
    const raw = (Math.atan2(e.clientY - m.f, e.clientX - m.e) * 180) / Math.PI - EDGE;
    return raw < -135 ? raw + 360 : raw;
  };

  const onKnifeDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    move(1, () => {});
    grab.current = angleAt(e) - angle;
  };
  const onKnifeMove = (e: PointerEvent<SVGGElement>) => {
    if (grab.current === null) return;
    setAngle(clamp(angleAt(e) - grab.current, LEAST, MOST));
  };
  const onKnifeKey = (e: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
      Home: -MOST,
      End: MOST,
    };
    if (!(e.key in steps)) return;
    e.preventDefault();
    setAngle((v) => clamp(Math.round(v) + steps[e.key], LEAST, MOST));
  };
  const onWheelClick = (e: PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) => {
    const to = angleAt(e as PointerEvent);
    if (to < 0 || to > MOST + 12) return;
    const from = angle;
    move(320, (t) => setAngle(mix(from, clamp(to, LEAST, MOST), easeOut(t))));
  };

  const cut = () => {
    const a = wheelSvg.current?.getScreenCTM();
    const b = boardSvg.current?.getScreenCTM();
    const box = root.current?.getBoundingClientRect();
    if (full || !a || !b || !box) return;
    move(1, () => {});
    const key = add(wheel, grams);
    const open = gap.to + angle;
    setGap({ from: gap.to, to: open > WIDEST ? OPEN : open });
    setSaid(`${weight(grams)} of ${cheese.name}, ${pounds(price)}, is on your board.`);
    if (calm()) return;
    const index = pieces.length;
    const spot = layOut([...pieces, { key, cheese: wheel, grams }])[index];
    setTrips((all) => [
      ...all,
      {
        key,
        cheese,
        angle,
        start: { x: a.e - box.left, y: a.f - box.top, scale: a.a, middle: EDGE + angle / 2 },
        end: {
          x: b.e + spot.x * b.a - box.left,
          y: b.f + spot.y * b.d - box.top,
          scale: spot.scale * b.a,
          middle: FRONT - spot.angle / 2,
        },
      },
    ]);
    setTurn({ left: 1, by: angle });
    turnWheel(angle, 420);
    boardSvg.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  const land = useCallback(
    (key: string) => setTrips((all) => all.filter((trip) => trip.key !== key)),
    [],
  );

  const near = EDGE + turn.left * turn.by;
  const far = EDGE - mix(gap.to, gap.from, turn.left);
  const knife = EDGE + angle;
  const nudge = ((near + knife) / 2) * (Math.PI / 180);

  return (
    <section className={s.hero} ref={root} aria-labelledby="cs-title">
      <div className={s.words}>
        <h1 id="cs-title">
          Say <span>when.</span>
        </h1>
        <p>Cheese cut to order at 8 Weighhouse Row. Move the knife until it looks right.</p>
      </div>

      <div className={s.wheelBox}>
        {/* biome-ignore lint/a11y/useSemanticElements: a drawing cannot be a fieldset */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a tap is a shortcut, the knife itself is the slider */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: the knife takes the keys */}
        <svg
          ref={wheelSvg}
          className={s.wheel}
          viewBox="-376 -385 900 866"
          role="group"
          aria-label={`A wheel of ${cheese.name} from above`}
          onClick={onWheelClick}
        >
          <Solid from={knife} to={far + 360} look={cheese.look} />
          <g transform={`translate(${Math.cos(nudge) * 16} ${Math.sin(nudge) * 16})`}>
            <Solid from={near} to={knife} look={cheese.look} />
          </g>
          <g className={s.scales} fill={cheese.look.ink} textAnchor="middle">
            <text x={-182} y={8} fontSize={48}>
              {weight(grams)}
            </text>
            <text x={-182} y={106} fontSize={98}>
              {pounds(price)}
            </text>
          </g>
          <g
            className={s.knife}
            transform={`rotate(${knife})`}
            role="slider"
            tabIndex={0}
            aria-label="Knife"
            aria-valuemin={gramsAt(cheese, LEAST)}
            aria-valuemax={gramsAt(cheese, MOST)}
            aria-valuenow={grams}
            aria-valuetext={`${weight(grams)}, ${pounds(price)}`}
            onPointerDown={onKnifeDown}
            onPointerMove={onKnifeMove}
            onPointerUp={() => {
              grab.current = null;
            }}
            onPointerCancel={() => {
              grab.current = null;
            }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKnifeKey}
          >
            <rect x={R - 40} y={-62} width={200} height={124} fill="transparent" />
            <path d={`M-14 0L10 -6H${R + 24}V6H10Z`} fill="#eef2fa" />
            <path d={`M-14 0L10 6H${R + 24}V0Z`} fill="#93a0c2" />
            <rect className={s.handle} x={R + 18} y={-19} width={128} height={38} rx={15} />
            <circle cx={R + 52} r={5} fill="#f47a20" />
            <circle cx={R + 112} r={5} fill="#f47a20" />
          </g>
        </svg>
      </div>

      <div className={s.controls}>
        <fieldset className={s.quick}>
          <legend className={s.hidden}>Wheel under the knife</legend>
          {(quick.includes(wheel) ? quick : [...quick.slice(0, 2), wheel]).map((id) => {
            const c = cheeseOf(id);
            return (
              <label key={id}>
                <input
                  type="radio"
                  name="cs-wheel"
                  checked={id === wheel}
                  onChange={() => setWheel(id)}
                />
                <span>
                  <b>{c.name}</b>
                  <small>
                    {c.style}, £{c.kilo} a kilo
                  </small>
                </span>
              </label>
            );
          })}
        </fieldset>
        <button type="button" className={s.button} onClick={cut} disabled={full}>
          {full ? "The board is full" : "Cut it there"}
        </button>
      </div>

      <div className={s.plank}>
        {/* biome-ignore lint/a11y/useSemanticElements: a drawing cannot be a fieldset */}
        <svg
          ref={boardSvg}
          viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
          preserveAspectRatio="xMinYMax meet"
          role="group"
          aria-label="Your board"
        >
          {pieces.map((p, i) => {
            const c = cheeseOf(p.cheese);
            const spot = spots[i];
            const flying = trips.some((trip) => trip.key === p.key);
            return (
              // biome-ignore lint/a11y/useSemanticElements: a drawing cannot hold a button element
              <g
                key={p.key}
                className={s.laid}
                style={{ transform: `translate(${spot.x}px, ${spot.y}px) scale(${spot.scale})` }}
                role="button"
                tabIndex={flying ? -1 : 0}
                aria-label={`Take ${c.name} off, ${weight(p.grams)}`}
                data-flying={flying}
                onClick={() => remove(p.key)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  remove(p.key);
                }}
              >
                <title>{`${c.name}, ${weight(p.grams)}`}</title>
                <rect
                  x={-spot.left}
                  y={-R}
                  width={spot.width}
                  height={R + 110}
                  fill="transparent"
                />
                {!flying && (
                  <g className={p.key.startsWith("cut") ? s.landed : undefined}>
                    <Solid from={FRONT - spot.angle} to={FRONT} look={c.look} />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        <p>
          {pieces.length ? (
            <>
              <b>{pounds(sum.pence)}</b> for {weight(sum.grams)}. Tap a piece to take it off.
            </>
          ) : (
            "An empty board. That is easy to fix."
          )}
        </p>
      </div>

      <svg className={s.sky} aria-hidden="true">
        {trips.map((trip) => (
          <Flight key={trip.key} trip={trip} onLand={land} />
        ))}
      </svg>
      <p className={s.hidden} role="status">
        {said}
      </p>
    </section>
  );
}
