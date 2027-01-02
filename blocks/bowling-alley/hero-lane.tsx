"use client";

import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./bowling-alley.module.css";
import {
  advance,
  BALL_R,
  type Ball,
  isSettled,
  LANE,
  newWorld,
  PIN_H,
  type Pin,
  project,
  SPOTS,
  standingPins,
  throwBall,
  unproject,
  type World,
} from "./lane-sim";

const ALL = SPOTS.map((spot) => spot.n);
const BACK_TO_FRONT = [...SPOTS].reverse();
const FIRST = { stand: 10, aim: 2 };
const RACK = newWorld(ALL, FIRST.stand);
const REACH = 15;
const LIFT = 46;

const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const two = (value: number) => Number(value.toFixed(2));
const clamp = (value: number, most: number) => Math.min(most, Math.max(-most, value));
const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Foot and head of a pin in the picture give its angle and how much it is foreshortened. */
function pinTransform(pin: Pin) {
  const flat = Math.sin(pin.tilt);
  const lift = pin.y + 2.2 * flat;
  const foot = project(pin.x, lift, pin.z);
  const head = project(
    pin.x + PIN_H * flat * Math.cos(pin.dir),
    lift + PIN_H * Math.cos(pin.tilt),
    pin.z + PIN_H * flat * Math.sin(pin.dir),
  );
  const dx = head.px - foot.px;
  const dy = head.py - foot.py;
  const long = Math.max(0.42, Math.hypot(dx, dy) / (PIN_H * foot.scale));
  const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return `translate(${two(foot.px)} ${two(foot.py)}) rotate(${two(angle)}) scale(${two(foot.scale)} ${two(foot.scale * long)})`;
}

function ballTransform(ball: Ball) {
  const at = project(ball.x, ball.y + BALL_R, ball.z);
  return `translate(${two(at.px)} ${two(at.py)}) scale(${two(BALL_R * at.scale)})`;
}

function shadowTransform(x: number, z: number, size: number) {
  const at = project(x, 0, z);
  return `translate(${two(at.px + size * 0.5 * at.scale)} ${two(at.py)}) scale(${two(size * at.scale)} ${two(size * 0.3 * at.scale)})`;
}

const HOLES = [
  { x: -0.17, turn: 0.1 },
  { x: 0.17, turn: 0.1 },
  { x: 0.02, turn: -0.32 },
];

function hole(index: number, turn: number) {
  const { x, turn: own } = HOLES[index];
  const angle = turn + own;
  const facing = Math.cos(angle);
  return {
    cx: x,
    cy: two(-Math.sin(angle) * 0.96),
    rx: 0.085,
    ry: two(Math.max(0.01, 0.085 * facing)),
    opacity: facing > 0.12 ? 1 : 0,
  };
}

const quad = (points: readonly (readonly [number, number])[]) =>
  `M${points
    .map(([x, z]) => {
      const at = project(x, 0, z);
      return `${two(at.px)} ${two(at.py)}`;
    })
    .join("L")}Z`;
const strip = (from: number, to: number, near = -185, far: number = LANE.deckEnd) =>
  quad([
    [from, far],
    [to, far],
    [to, near],
    [from, near],
  ]);

const opening = project(LANE.wall, 0, -4);
const rear = project(LANE.wall, 0, LANE.back);
const arrows = [-15, -10, -5, 0, 5, 10, 15].map((x) => {
  const z = -78 + (15 - Math.abs(x)) * 1.1;
  return quad([
    [x - 1, z - 5],
    [x, z + 5],
    [x + 1, z - 5],
  ]);
});
const boards = [-16.6, -12.45, -8.3, -4.15, 0, 4.15, 8.3, 12.45, 16.6].map((x) =>
  strip(x - 0.09, x + 0.09),
);

type Phase = "ready" | "rolling" | "setting";

function tell(standing: number[], before: number, firstBall: boolean) {
  const down = before - standing.length;
  if (standing.length === 0) {
    return firstBall ? "Strike. All ten, one ball." : "Spare. That tidied it up.";
  }
  const fell = down === 0 ? "No pins that time." : `${words[down]} down.`;
  const left =
    standing.length === 1
      ? `Only pin ${standing[0]} still stands.`
      : `${words[standing.length] ?? "Ten"} still stand.`;
  return `${fell} ${left}`;
}

export function HeroLane({ children }: { children: ReactNode }) {
  const [stand, setStand] = useState(FIRST.stand);
  const [aim, setAim] = useState(FIRST.aim);
  const [look, setLook] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [note, setNote] = useState("Ten pins up. Press one, or drag the ball.");
  const [second, setSecond] = useState(false);

  const svg = useRef<SVGSVGElement>(null);
  const pit = useRef<SVGGElement>(null);
  const deck = useRef<SVGGElement>(null);
  const pinNodes = useRef(new Map<number, SVGUseElement>());
  const shadeNodes = useRef(new Map<number, SVGEllipseElement>());
  const ballNode = useRef<SVGGElement>(null);
  const ballShade = useRef<SVGEllipseElement>(null);
  const holeNodes = useRef<(SVGEllipseElement | null)[]>([]);
  const rake = useRef<SVGGElement>(null);
  const world = useRef<World>(newWorld(ALL, FIRST.stand));
  const standing = useRef<number[]>(ALL);
  const frame = useRef(0);
  const drag = useRef<number | null>(null);

  /** Puts the world into the picture: places first, then who stands in front of whom. */
  const draw = useCallback(() => {
    const { pins, ball } = world.current;
    const order: { z: number; node: SVGElement; inPit: boolean }[] = [];
    for (const pin of pins) {
      const node = pinNodes.current.get(pin.n);
      const shade = shadeNodes.current.get(pin.n);
      if (!node || !shade) continue;
      const hidden = pin.gone || pin.y < -60;
      node.style.visibility = hidden ? "hidden" : "visible";
      shade.style.visibility =
        hidden || pin.y > 1 || pin.y < -1 || pin.z > 32 || Math.abs(pin.x) > LANE.half
          ? "hidden"
          : "visible";
      node.setAttribute("transform", pinTransform(pin));
      shade.setAttribute("transform", shadowTransform(pin.x, pin.z, 2.4));
      order.push({ z: pin.z, node, inPit: pin.z > LANE.deckEnd });
    }
    if (ballNode.current && ballShade.current) {
      ballNode.current.setAttribute("transform", ballTransform(ball));
      ballNode.current.style.visibility = ball.y < -40 ? "hidden" : "visible";
      ballShade.current.setAttribute("transform", shadowTransform(ball.x, ball.z, BALL_R));
      ballShade.current.style.visibility = ball.y < -0.5 ? "hidden" : "visible";
      order.push({ z: ball.z, node: ballNode.current, inPit: ball.z > LANE.deckEnd });
    }
    holeNodes.current.forEach((node, index) => {
      if (!node) return;
      const { cy, ry, opacity } = hole(index, ball.turn);
      node.setAttribute("cy", String(cy));
      node.setAttribute("ry", String(ry));
      node.style.opacity = String(opacity);
    });
    order.sort((a, b) => b.z - a.z);
    for (const parent of [pit.current, deck.current]) {
      if (!parent) continue;
      const wanted = order.filter((item) => item.inPit === (parent === pit.current));
      wanted.forEach(({ node }, index) => {
        if (parent.children[index] !== node) {
          parent.insertBefore(node, parent.children[index] ?? null);
        }
      });
    }
  }, []);

  const drawRake = useCallback((lift: number, z: number) => {
    const at = project(0, lift, z);
    rake.current?.setAttribute("transform", `translate(0 ${two(at.py)}) scale(${two(at.scale)})`);
    if (rake.current) rake.current.style.visibility = lift > 44 ? "hidden" : "visible";
  }, []);

  /** A fresh set of pins on the same spots, the ball back where you stand. */
  const setUp = useCallback(
    (ballX: number) => {
      world.current = newWorld(standing.current, ballX);
      drawRake(LIFT, 0);
      draw();
    },
    [draw, drawRake],
  );

  const run = useCallback((step: (seconds: number) => boolean) => {
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const loop = (now: number) => {
      const seconds = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (step(seconds)) frame.current = requestAnimationFrame(loop);
    };
    frame.current = requestAnimationFrame(loop);
  }, []);

  /** The machine: standing pins go up, the bar sweeps, pins come down again. */
  const reset = useCallback(
    (ballX: number, next: number[]) => {
      setPhase("setting");
      const old = world.current;
      let time = 0;
      let swapped = false;
      run((seconds) => {
        time += seconds;
        if (time < 1.25) {
          const up = ease(time / 0.45) * LIFT;
          const sweep = -9 + ease((time - 0.4) / 0.6) * 48;
          const bar = LIFT * (1 - ease((time - 0.08) / 0.32)) + LIFT * ease((time - 1) / 0.25);
          for (const pin of old.pins) {
            if (pin.gone) continue;
            if (!pin.down) pin.y = up;
            else if (time > 0.4) {
              if (pin.z < sweep + 3) pin.z = sweep + 3;
              if (pin.z > LANE.deckEnd) pin.y -= 130 * seconds;
            }
          }
          drawRake(bar, sweep);
          draw();
          return true;
        }
        if (!swapped) {
          swapped = true;
          standing.current = next;
          world.current = newWorld(next, ballX);
          drawRake(LIFT, 0);
        }
        const fresh = world.current;
        const t = (time - 1.25) / 0.6;
        for (const pin of fresh.pins) pin.y = LIFT * (1 - ease(t));
        fresh.ball.z = LANE.start - 75 * (1 - ease(t));
        fresh.ball.turn = 0.5 - (1 - ease(t)) * 9;
        draw();
        if (t < 1) return true;
        setPhase("ready");
        return false;
      });
    },
    [draw, drawRake, run],
  );

  const roll = useCallback(
    (from: number, to: number) => {
      const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // A roll during the clean-up does not wait for the machine.
      if (phase === "rolling") return;
      const firstBall = !second;
      if (world.current.time > 0) {
        standing.current = second ? standingPins(world.current) : ALL;
      }
      cancelAnimationFrame(frame.current);
      setUp(from);
      const before = standing.current.length;
      throwBall(world.current, to);
      setPhase("rolling");
      setLook(null);

      const finish = () => {
        const left = standingPins(world.current);
        const again = firstBall && left.length > 0;
        setNote(tell(left, before, firstBall));
        setSecond(again);
        if (quiet) setPhase("ready");
        else reset(from, again ? left : ALL);
      };
      if (quiet) {
        while (!isSettled(world.current)) advance(world.current, 0.05);
        world.current.ball = newWorld([], from).ball;
        for (const pin of world.current.pins) if (pin.down) pin.gone = true;
        draw();
        finish();
        return;
      }
      run((seconds) => {
        advance(world.current, seconds);
        draw();
        if (!isSettled(world.current)) return true;
        finish();
        return false;
      });
    },
    [draw, phase, reset, run, second, setUp],
  );

  const moveTo = useCallback(
    (x: number) => {
      const place = Math.round(clamp(x, REACH));
      setStand(place);
      if (phase === "ready") {
        world.current.ball.x = place;
        draw();
      }
    },
    [draw, phase],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const inPicture = (event: MouseEvent | PointerEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return { px: 0, py: 0 };
    return {
      px: (event.clientX - matrix.e) / matrix.a,
      py: (event.clientY - matrix.f) / matrix.d,
    };
  };

  /** The line from the ball through the pointer, followed up to the head pin. */
  const aimThrough = (event: MouseEvent | PointerEvent) => {
    const { px, py } = inPicture(event);
    // Above the head pin's foot the pointer is on a pin: aim at what it touches.
    if (py < 200) return clamp(px / project(0, 0, 12).scale, 24);
    const { x, z } = unproject(px, py);
    const share = Math.max(0.25, (z - LANE.start) / -LANE.start);
    return clamp(stand + (x - stand) / share, 24);
  };

  const shownAim = look ?? aim;
  const from = project(stand, 0, LANE.start + 14);
  const to = project(shownAim, 0, -5);
  const settingOrReady = phase !== "rolling";

  return (
    <div className={s.stage}>
      <svg
        ref={svg}
        className={s.lane}
        viewBox="-250 0 500 560"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="-3000" y={two(opening.py)} width="6000" height="2000" className={s.floorFill} />
        <rect x="-3000" y="-900" width="6000" height={two(900 + opening.py)} className={s.wall} />
        <rect
          x={two(-opening.px)}
          y="-900"
          width={two(opening.px * 2)}
          height={two(900 + opening.py)}
          className={s.pitSide}
        />
        <rect
          x={two(-rear.px)}
          y="-900"
          width={two(rear.px * 2)}
          height={two(900 + rear.py)}
          className={s.pitBack}
        />
        <path className={s.pitBack} d={strip(-LANE.wall, LANE.wall, LANE.deckEnd, LANE.back)} />
        <g ref={pit} />
        <path className={s.edge} d={strip(-35, 35)} />
        <path className={s.gutter} d={strip(-LANE.wall, LANE.wall)} />
        <path className={s.boards} d={strip(-LANE.half, LANE.half)} />
        <path className={s.deck} d={strip(-LANE.half, LANE.half, -14)} />
        <path className={s.seam} d={boards.join("")} />
        <path className={s.mark} d={arrows.join("")} />
        <path className={s.mark} d={strip(-LANE.half, LANE.half, -104, -102.6)} />
        <line
          className={s.aim}
          data-on={settingOrReady}
          x1={two(from.px)}
          y1={two(from.py)}
          x2={two(to.px)}
          y2={two(to.py)}
        />
        <g className={s.shade}>
          {BACK_TO_FRONT.map((spot) => (
            <ellipse
              key={spot.n}
              ref={(node) => {
                if (node) shadeNodes.current.set(spot.n, node);
              }}
              rx="1"
              ry="1"
              transform={shadowTransform(spot.x, spot.z, 2.4)}
            />
          ))}
          <ellipse
            ref={ballShade}
            rx="1"
            ry="1"
            transform={shadowTransform(FIRST.stand, LANE.start, BALL_R)}
          />
        </g>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a pointer shortcut, the inputs beside it do the same */}
        <path
          className={s.press}
          d={`M-235 -20H235V200L420 575H-420L-235 200Z`}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse") setLook(aimThrough(event));
          }}
          onPointerLeave={() => setLook(null)}
          onClick={(event) => {
            const to = aimThrough(event);
            setAim(Math.round(to));
            roll(stand, to);
          }}
        />
        <g ref={deck} className={s.things}>
          {[...RACK.pins].reverse().map((pin) => (
            <use
              key={pin.n}
              ref={(node) => {
                if (node) pinNodes.current.set(pin.n, node);
              }}
              href="#pinfold-pin"
              transform={pinTransform(pin)}
            />
          ))}
          <g ref={ballNode} transform={ballTransform(RACK.ball)}>
            <circle r="1" className={s.ball} />
            <path className={s.ballShade} d="M.5-.866A1 1 0 1 1-.866 .5A1.25 1.25 0 0 0 .5-.866Z" />
            {HOLES.map((item, index) => {
              const { opacity, ...rest } = hole(index, 0.5);
              return (
                <ellipse
                  key={`${item.x}`}
                  ref={(node) => {
                    holeNodes.current[index] = node;
                  }}
                  className={s.hole}
                  style={{ opacity }}
                  {...rest}
                />
              );
            })}
          </g>
        </g>
        <circle
          className={s.grab}
          cx={two(project(stand, 0, LANE.start).px)}
          cy={two(project(0, BALL_R, LANE.start).py)}
          r="92"
          onPointerDown={(event) => {
            if (phase === "rolling") return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = inPicture(event).px - project(stand, 0, LANE.start).px;
          }}
          onPointerMove={(event) => {
            if (drag.current === null) return;
            const { px, py } = inPicture(event);
            // Sideways carries the ball, up the lane points it.
            if (py > 320) {
              moveTo((px - drag.current) / project(0, 0, LANE.start).scale);
              setLook(null);
            } else setLook(aimThrough(event));
          }}
          onPointerUp={() => {
            if (drag.current === null) return;
            drag.current = null;
            if (look !== null) setAim(Math.round(look));
            roll(stand, look ?? aim);
          }}
          onPointerCancel={() => {
            drag.current = null;
            setLook(null);
          }}
        />
        <g ref={rake} style={{ visibility: "hidden" }}>
          <rect x="-20.4" y="-8" width="40.8" height="7.6" className={s.rake} />
          <rect x="-20.4" y="-1.6" width="40.8" height="1.2" className={s.rakeEdge} />
          <rect x="-16" y="-60" width="1.4" height="52" className={s.rakeEdge} />
          <rect x="14.6" y="-60" width="1.4" height="52" className={s.rakeEdge} />
        </g>
      </svg>

      <div className={s.controls}>
        <p className={s.note} role="status">
          {note}
        </p>
        <label className={s.slide}>
          <span>Stand</span>
          <input
            type="range"
            min={-REACH}
            max={REACH}
            value={stand}
            aria-valuetext={sideways(stand)}
            onChange={(event) => moveTo(Number(event.target.value))}
          />
        </label>
        <label className={s.slide}>
          <span>Aim</span>
          <input
            type="range"
            min={-24}
            max={24}
            value={aim}
            aria-valuetext={sideways(aim)}
            onChange={(event) => setAim(Number(event.target.value))}
          />
        </label>
        <button
          type="button"
          className={s.button}
          aria-disabled={phase === "rolling"}
          onClick={() => roll(stand, aim)}
        >
          {second ? "Roll the second ball" : "Roll the ball"}
        </button>
      </div>
      {children}
    </div>
  );
}

const sideways = (inches: number) =>
  inches === 0
    ? "middle"
    : `${Math.abs(inches)} ${Math.abs(inches) === 1 ? "inch" : "inches"} ${inches < 0 ? "left" : "right"}`;
