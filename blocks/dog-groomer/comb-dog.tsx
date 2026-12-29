"use client";

import {
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./dog-groomer.module.css";
import { draw, growDog, START_X, startMess, type Tuft } from "./fur";
import { COATS, type Coat } from "./salon";
import { useSalon } from "./state";

/** Half the length of the comb, in units of the drawing. */
const REACH = 96;
const REST = { x: START_X + 14, y: 300 };
const HEAD = ["head", "muzzle", "ear"];
/** Three pulls from nose to tail, for people who would rather watch. */
const PULLS = [205, 375, 545];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Hair = { mess: number; want: number; bend: number; speed: number; awake: boolean };

const Coated = memo(function Coated({ tuft, coat }: { tuft: Tuft; coat: Coat }) {
  return (
    <g className={s[tuft.name]}>
      <path d={tuft.base} fill={`var(--fur-${tuft.shade})`} stroke="none" />
      {tuft.locks.map((lock) => (
        <path
          key={lock.id}
          data-lock={lock.id}
          d={draw(coat, lock, startMess(lock), 0)}
          fill={`var(--fur-${lock.tone})`}
          suppressHydrationWarning
        />
      ))}
    </g>
  );
});

const Paw = memo(function Paw({ x, far }: { x: number; far?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path
        d="M-50 634C-58 604-34 588-4 588C30 588 44 606 42 634Z"
        fill={`var(--fur-${far ? 3 : 1})`}
        stroke="var(--fur-line)"
      />
      {!far && <path d="M-28 632V616M-8 632V614" fill="none" stroke="var(--fur-line)" />}
    </g>
  );
});

export function CombDog() {
  const { coat, setCoat } = useSalon();
  const tufts = useMemo(() => growDog(coat), [coat]);
  const locks = useMemo(
    () => tufts.flatMap((tuft) => tuft.locks).sort((a, b) => a.id - b.id),
    [tufts],
  );
  const svg = useRef<SVGSVGElement>(null);
  const comb = useRef<SVGGElement>(null);
  const [tidy, setTidy] = useState(() =>
    Math.round((locks.filter((lock) => !startMess(lock)).length / locks.length) * 100),
  );
  const [spot, setSpot] = useState(50);
  const [happy, setHappy] = useState(false);
  const [held, setHeld] = useState(false);

  // Everything that changes per frame lives here, outside React.
  const sim = useRef({
    hair: [] as Hair[],
    paths: [] as SVGPathElement[],
    x: REST.x,
    y: REST.y,
    toX: REST.x,
    toY: REST.y,
    tilt: 0,
    frame: 0,
    last: 0,
    pull: -1,
    pullAt: 0,
    whole: false,
    combing: false,
    done: false,
  });
  const locksRef = useRef(locks);
  const coatRef = useRef(coat);

  const place = useCallback(() => {
    const m = sim.current;
    comb.current?.setAttribute(
      "transform",
      `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.tilt.toFixed(1)})`,
    );
  }, []);

  const count = useCallback(() => {
    const m = sim.current;
    const neat = m.hair.filter((hair) => hair.want === 0).length / m.hair.length;
    if (neat > 0.93 && !m.done) {
      m.done = true;
      for (const hair of m.hair) {
        hair.want = 0;
        hair.awake = true;
      }
      setHappy(true);
    }
    setTidy(m.done ? 100 : Math.round(neat * 100));
    setSpot(Math.round(Math.min(100, Math.max(0, (m.toX - 90) / 8.2))));
  }, []);

  const tick = useCallback(
    (now: number) => {
      const m = sim.current;
      const dt = Math.min(0.032, Math.max(0.001, (now - m.last) / 1000));
      m.last = now;

      if (m.pull >= 0) {
        m.pullAt += dt / 0.95;
        const t = Math.min(1, m.pullAt);
        const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        m.toX = 110 + eased * 810;
        m.toY = PULLS[m.pull] - (m.pull === 0 ? Math.sin(eased * Math.PI) * -60 : 0);
        m.combing = m.pullAt > 0.05;
        if (m.pullAt >= 1.12) {
          m.pull = m.pull + 1 < PULLS.length ? m.pull + 1 : -1;
          m.pullAt = 0;
          m.combing = false;
          if (m.pull < 0) {
            m.toX = REST.x;
            m.toY = REST.y;
          }
        }
      }

      const fromX = m.x;
      const fromY = m.y;
      const follow = 1 - Math.exp(-dt * 26);
      m.x += (m.toX - m.x) * follow;
      m.y += (m.toY - m.y) * follow;
      const vx = (m.x - fromX) / dt;
      const vy = (m.y - fromY) / dt;
      const speed = Math.hypot(vx, vy);
      const heading = Math.atan2(vy, vx);
      m.tilt += (Math.max(-14, Math.min(14, vx * 0.012)) - m.tilt) * (1 - Math.exp(-dt * 12));
      const left = Math.min(fromX, m.x) - 30;
      const right = Math.max(fromX, m.x) + 14;
      const reach = m.whole ? 1000 : REACH;

      let busy = m.pull >= 0 || speed > 2 || Math.abs(m.tilt) > 0.1;
      let changed = false;
      locksRef.current.forEach((lock, i) => {
        const hair = m.hair[i];
        if (m.combing && speed > 12 && Math.abs(lock.y + 14 - m.y) < reach) {
          const x = lock.x + Math.cos(lock.dir) * lock.len * 0.35;
          if (x > left && x < right) {
            if (hair.want === 1 && !m.done) {
              hair.want = 0;
              changed = true;
            }
            const angle = lock.dir + lock.off * hair.mess + hair.bend;
            hair.speed += Math.sin(heading - angle) * Math.min(1, speed / 700) * dt * 150;
            hair.awake = true;
          }
        }
        if (!hair.awake) return;
        hair.speed += (-190 * hair.bend - 11 * hair.speed) * dt;
        hair.bend = Math.max(-1.1, Math.min(1.1, hair.bend + hair.speed * dt));
        hair.mess += (hair.want - hair.mess) * (1 - Math.exp(-dt * 11));
        if (
          Math.abs(hair.bend) < 0.004 &&
          Math.abs(hair.speed) < 0.04 &&
          Math.abs(hair.want - hair.mess) < 0.004
        ) {
          hair.bend = 0;
          hair.speed = 0;
          hair.mess = hair.want;
          hair.awake = false;
        }
        m.paths[i]?.setAttribute("d", draw(coatRef.current, lock, hair.mess, hair.bend));
        busy = true;
      });
      place();
      if (changed) count();
      m.whole = m.whole && speed > 12;
      m.frame = busy ? requestAnimationFrame(tick) : 0;
    },
    [count, place],
  );

  const wake = useCallback(() => {
    const m = sim.current;
    if (m.frame) return;
    m.last = performance.now();
    m.frame = requestAnimationFrame(tick);
  }, [tick]);

  /** Puts every lock where it wants to be, without the way there. */
  const settle = useCallback(() => {
    const m = sim.current;
    m.x = m.toX;
    m.y = m.toY;
    m.tilt = 0;
    locksRef.current.forEach((lock, i) => {
      const hair = m.hair[i];
      Object.assign(hair, { mess: hair.want, bend: 0, speed: 0, awake: false });
      m.paths[i]?.setAttribute("d", draw(coatRef.current, lock, hair.mess, 0));
    });
    place();
  }, [place]);

  // A new coat means a new set of locks, a third of them already combed.
  useEffect(() => {
    const m = sim.current;
    const first = locksRef.current === locks;
    locksRef.current = locks;
    coatRef.current = coat;
    m.paths = [];
    for (const path of svg.current?.querySelectorAll<SVGPathElement>("[data-lock]") ?? [])
      m.paths[Number(path.dataset.lock)] = path;
    m.hair = locks.map((lock) => ({
      mess: startMess(lock),
      want: startMess(lock),
      bend: 0,
      speed: first ? 0 : lock.k[1] * 9,
      awake: !first,
    }));
    m.done = false;
    m.pull = -1;
    m.toX = REST.x;
    m.toY = REST.y;
    setHappy(false);
    count();
    if (still()) settle();
    else wake();
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, [locks, coat, count, settle, wake]);

  const aim = (event: PointerEvent) => {
    const box = svg.current;
    const matrix = box?.getScreenCTM();
    if (!box || !matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const m = sim.current;
    m.toX = Math.max(60, Math.min(950, point.x));
    m.toY = Math.max(60, Math.min(600, point.y));
  };

  /** With reduced motion there are no frames in between: comb what lies on the way at once. */
  const combStill = (reach: number) => {
    const m = sim.current;
    const left = Math.min(m.x, m.toX) - 30;
    const right = Math.max(m.x, m.toX) + 30;
    locksRef.current.forEach((lock, i) => {
      if (lock.x > left && lock.x < right && Math.abs(lock.y - m.toY) < reach) m.hair[i].want = 0;
    });
    count();
    settle();
  };

  const onDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const m = sim.current;
    m.pull = -1;
    m.combing = true;
    aim(event);
    setHeld(true);
    if (still()) combStill(REACH);
    else wake();
  };

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!held) return;
    aim(event);
    if (still()) combStill(REACH);
    else wake();
  };

  const onUp = () => {
    sim.current.combing = false;
    setHeld(false);
  };

  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 60, ArrowUp: 60, ArrowLeft: -60, ArrowDown: -60 }[event.key];
    const m = sim.current;
    if (step) m.toX = Math.max(90, Math.min(910, m.toX + step));
    else if (event.key === "Home") m.toX = 90;
    else if (event.key === "End") m.toX = 910;
    else return;
    event.preventDefault();
    m.pull = -1;
    m.toY = 330;
    m.whole = true;
    m.combing = true;
    count();
    if (still()) combStill(1000);
    else wake();
  };

  const combAll = () => {
    const m = sim.current;
    if (still()) {
      for (const hair of m.hair) hair.want = 0;
      count();
      settle();
      return;
    }
    m.pull = 0;
    m.pullAt = 0;
    m.toX = 110;
    m.toY = PULLS[0];
    m.combing = false;
    wake();
  };

  const tangle = () => {
    const m = sim.current;
    m.done = false;
    m.pull = -1;
    m.combing = false;
    m.toX = REST.x;
    m.toY = REST.y;
    m.hair.forEach((hair, i) => {
      hair.want = 1;
      hair.speed = locksRef.current[i].k[2] * 12;
      hair.awake = true;
    });
    setHappy(false);
    count();
    if (still()) settle();
    else wake();
  };

  return (
    <>
      <div className={s.stage}>
        <svg
          ref={svg}
          className={`${s.dog} ${s[coat]}`}
          viewBox="40 24 920 632"
          data-happy={happy || undefined}
          data-held={held || undefined}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <title>A fluffy dog on the grooming table, half of it combed</title>
          <ellipse cx="545" cy="634" rx="300" ry="14" className={s.shadow} />
          <g
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="var(--fur-line)"
          >
            <g className={s.farFront}>
              <Paw x={476} far />
            </g>
            <Paw x={646} far />
            <g className={s.nearFront}>
              <Paw x={366} />
            </g>
            <Paw x={756} />
            {tufts
              .filter((tuft) => !HEAD.includes(tuft.name))
              .map((tuft) => (
                <Coated key={tuft.name} tuft={tuft} coat={coat} />
              ))}
            <g className={s.face}>
              {tufts
                .filter((tuft) => HEAD.includes(tuft.name))
                .map((tuft) => (
                  <Coated key={tuft.name} tuft={tuft} coat={coat} />
                ))}
              <g stroke="none" fill="#2c1710">
                <path d="M84 184C84 168 98 162 114 164C130 166 137 176 132 189C127 202 114 210 102 206C90 202 84 196 84 184Z" />
                <ellipse cx="103" cy="175" rx="9" ry="4.5" fill="#fff" opacity="0.5" />
                <g className={s.open}>
                  <ellipse cx="203" cy="152" rx="13" ry="15" />
                  <circle cx="198" cy="146" r="4.5" fill="#fff" />
                </g>
                <path
                  className={s.shut}
                  d="M187 156Q203 136 219 156"
                  fill="none"
                  stroke="#2c1710"
                  strokeWidth="6"
                />
              </g>
            </g>
          </g>

          <g ref={comb} transform={`translate(${REST.x} ${REST.y})`}>
            <g
              className={s.comb}
              role="slider"
              tabIndex={0}
              aria-label="Comb, from nose to tail"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={spot}
              aria-valuetext={`${tidy}% of the coat is tidy`}
              onKeyDown={onKey}
            >
              <rect className={s.ring} x="-46" y="-112" width="98" height="318" rx="22" />
              <path
                d={Array.from({ length: 15 }, (_, i) => `M8 ${-88 + i * 12.6}H-32`).join("")}
                stroke="var(--page-fg)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M4-92Q4-102 14-102H20Q38-102 38-84V176Q38 196 21 196Q4 196 4 176Z"
                fill="var(--page-accent)"
                stroke="var(--page-fg)"
                strokeWidth="4"
              />
              <circle cx="21" cy="172" r="7" fill="var(--page-fg)" />
            </g>
          </g>
        </svg>
      </div>

      <div className={s.table}>
        <fieldset className={s.coats}>
          <legend className={s.srOnly}>Coat of the dog</legend>
          {COATS.map(({ id, name }) => (
            <label key={id}>
              <input
                type="radio"
                name="hero-coat"
                checked={coat === id}
                onChange={() => setCoat(id)}
              />
              <span className={s.pick}>{name}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.progress}>
          <p className={s.tidy} aria-hidden="true">
            <b>{tidy}%</b> tidy
          </p>
          <button className={s.plain} type="button" onClick={happy ? tangle : combAll}>
            {happy ? "Tangle it again" : "Comb it for me"}
          </button>
        </div>
        <p className={s.srOnly} role="status">
          {happy ? "The coat is tidy and the tail is wagging." : ""}
        </p>
      </div>
    </>
  );
}
