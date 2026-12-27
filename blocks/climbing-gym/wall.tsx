"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { LIMBS } from "./body";
import { all, Climber, firstPose } from "./climber";
import s from "./climbing-gym.module.css";
import { Figure, paintFigure, shadowOf } from "./figure";
import { byColour, type Colour, ROW, type Route, routes, SHAPES, WALL } from "./routes";

const VOLUMES = [
  { x: 560, y: 610, size: 330, kind: 1, turn: 0 },
  { x: 1010, y: 545, size: 420, kind: 0, turn: 4 },
  { x: 1262, y: 648, size: 330, kind: 2, turn: 0 },
  { x: 1470, y: 400, size: 380, kind: 1, turn: 24 },
];

const firstShadow = shadowOf(firstPose);

/** Anything on the page can ask for a route: the list further down does. */
export const PICK = "halfpad:pick";

const orderOf = (route: Route, index: number) => {
  const sorted = route.holds.map((h, i) => ({ i, y: h[1] })).sort((a, b) => b.y - a.y);
  return sorted.findIndex((one) => one.i === index);
};

export function Wall({ children }: { children: React.ReactNode }) {
  const [picked, setPicked] = useState<Colour | null>(null);
  const [news, setNews] = useState("Four routes, one wall. Which one looks like you?");
  const [said, setSaid] = useState("");
  const [held, setHeld] = useState(-1);
  const world = useRef<HTMLDivElement>(null);
  const figure = useRef<SVGGElement>(null);
  const shadow = useRef<SVGGElement>(null);
  const handles = useRef<HTMLDivElement>(null);
  const climber = useRef<Climber | null>(null);
  const near = useRef(-1);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const calm = useRef(false);
  const touched = useRef(false);

  const pick = useCallback((colour: Colour) => {
    const route = byColour(colour);
    touched.current = true;
    setPicked(colour);
    setNews(route.note);
    setSaid(`${route.name}, ${colour}, grade ${route.grade}. ${route.note}`);
    climber.current?.climb(route, calm.current);
  }, []);

  useEffect(() => {
    const root = world.current;
    if (!root) return;
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cam = firstPose.hip.x;
    const one = new Climber(
      (pose) => {
        if (figure.current) paintFigure(figure.current, pose);
        const cast = shadowOf(pose);
        const paths = shadow.current?.children;
        paths?.[0].setAttribute("d", cast.limbs);
        paths?.[1].setAttribute("d", cast.trunk);
        paths?.[2].setAttribute("d", cast.head);
        const grips = handles.current?.children;
        if (grips) {
          pose.limbs.forEach((limb, i) => {
            const grip = grips[i] as HTMLElement;
            grip.style.setProperty("--x", limb.tip.x.toFixed(1));
            grip.style.setProperty("--y", limb.tip.y.toFixed(1));
          });
        }
        if (!drag.current) {
          cam += (pose.hip.x - cam) * (calm.current ? 1 : 0.09);
          root.style.setProperty("--cam", cam.toFixed(1));
        }
      },
      (what) => {
        if (what.kind === "step") {
          const { step, total, limb } = what;
          setNews(`Move ${step} of ${total}, ${limb}`);
        }
        if (what.kind === "top") {
          setNews("That is the top. Jump down, the mat is soft.");
          setSaid("The climber is at the top.");
        }
      },
    );
    climber.current = one;
    const sight = new IntersectionObserver(([entry]) =>
      one.pause(!entry.isIntersecting || document.hidden),
    );
    sight.observe(root);
    const hidden = () => one.pause(document.hidden);
    document.addEventListener("visibilitychange", hidden);
    const asked = (e: Event) => pick((e as CustomEvent<Colour>).detail);
    window.addEventListener(PICK, asked);
    const begin = setTimeout(() => {
      if (!calm.current && !touched.current) one.climb(routes[1]);
    }, 1400);
    return () => {
      clearTimeout(begin);
      sight.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener(PICK, asked);
      one.stop();
    };
  }, [pick]);

  const mark = (index: number) => {
    if (near.current === index) return;
    const holds = world.current?.querySelectorAll<HTMLElement>("[data-hold]");
    if (near.current >= 0) holds?.[near.current].removeAttribute("data-near");
    if (index >= 0) holds?.[index].setAttribute("data-near", "");
    near.current = index;
  };

  const place = (e: React.PointerEvent) => {
    const box = world.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    const u = box.width / WALL.width;
    return { x: (e.clientX - box.left) / u, y: (e.clientY - box.top) / u };
  };

  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    setHeld(-1);
    mark(-1);
    const limb = LIMBS[held] ?? "hand";
    const to = climber.current?.drop() ?? -1;
    if (to < 0) {
      setNews("Too far. Move a foot up first, then try again.");
      return;
    }
    const colours = new Set(climber.current?.grip.filter((g) => g >= 0).map((g) => all[g].route));
    const { route, index } = all[to];
    const grip = climber.current?.grip;
    if (grip && all[grip[0]]?.index === route.top && grip[0] === grip[1]) {
      setNews(colours.size > 1 ? "Top! In more than one colour, but top." : "Top! All yours.");
    } else if (colours.size > 1) {
      setNews(`The ${limb} is on ${route.colour}. Mixing colours is allowed on Sundays.`);
    } else {
      setNews(
        `${limb[0].toUpperCase()}${limb.slice(1)} on ${route.colour}, hold ${index + 1} of ${route.holds.length}`,
      );
    }
  };

  return (
    <section className={s.hero} id="wall" aria-label="This week's wall">
      <div className={s.heroText}>{children}</div>
      <div className={s.stage}>
        <div className={s.world} ref={world} data-on={picked ?? undefined}>
          <div className={s.panels} aria-hidden="true" />
          {VOLUMES.map((v) => (
            <span
              key={v.x}
              className={s.volume}
              aria-hidden="true"
              style={
                {
                  "--x": v.x,
                  "--y": v.y,
                  "--s": v.size,
                  "--k": v.kind,
                  "--r": `${v.turn}deg`,
                } as CSSProperties
              }
            />
          ))}
          {all.map(({ route, index, hold: [x, y, shape, size, turn] }) => (
            <span
              key={`${route.colour}-${x}-${y}`}
              className={s.hold}
              aria-hidden="true"
              data-hold={route.colour}
              style={
                {
                  "--x": x,
                  "--y": y,
                  "--s": size,
                  "--r": `${turn}deg`,
                  "--cx": SHAPES[shape].column,
                  "--cy": ROW[route.colour],
                  "--n": orderOf(route, index),
                } as CSSProperties
              }
            >
              <i />
              <b />
            </span>
          ))}
          <svg className={s.shadow} viewBox={`0 0 ${WALL.width} ${WALL.height}`} aria-hidden="true">
            <g ref={shadow}>
              <path d={firstShadow.limbs} strokeWidth="20" />
              <path d={firstShadow.trunk} strokeWidth="58" />
              <path d={firstShadow.head} strokeWidth="40" />
            </g>
          </svg>
          <svg className={s.figure} viewBox={`0 0 ${WALL.width} ${WALL.height}`} aria-hidden="true">
            <g ref={figure}>
              <Figure pose={firstPose} />
            </g>
          </svg>
          <div ref={handles} aria-hidden="true">
            {firstPose.limbs.map((limb, i) => (
              <span
                key={LIMBS[i]}
                className={s.handle}
                data-held={held === i ? "" : undefined}
                style={
                  { "--x": limb.tip.x.toFixed(1), "--y": limb.tip.y.toFixed(1) } as CSSProperties
                }
                onPointerDown={(e) => {
                  if (e.button || drag.current || !climber.current?.grab(i)) return;
                  e.preventDefault();
                  touched.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const at = place(e);
                  drag.current = {
                    id: e.pointerId,
                    dx: Number(e.currentTarget.style.getPropertyValue("--x")) - at.x,
                    dy: Number(e.currentTarget.style.getPropertyValue("--y")) - at.y,
                  };
                  setHeld(i);
                  setNews(`You have the ${LIMBS[i]}. Put it on a hold.`);
                }}
                onPointerMove={(e) => {
                  if (drag.current?.id !== e.pointerId) return;
                  const at = place(e);
                  climber.current?.drag({ x: at.x + drag.current.dx, y: at.y + drag.current.dy });
                  mark(climber.current?.near() ?? -1);
                }}
                onPointerUp={release}
                onPointerCancel={release}
              />
            ))}
          </div>
        </div>
      </div>
      <div className={s.mat}>
        <fieldset className={s.grades}>
          <legend className={s.hiddenText}>Pick a route by grade</legend>
          {routes.map((route) => (
            <button
              key={route.colour}
              type="button"
              aria-pressed={picked === route.colour}
              data-colour={route.colour}
              onClick={() => pick(route.colour)}
            >
              <strong>{route.grade}</strong>
              <span>{route.name}</span>
            </button>
          ))}
        </fieldset>
        <p className={s.news}>{news}</p>
        <p className={s.hiddenText} aria-live="polite">
          {said}
        </p>
      </div>
    </section>
  );
}
