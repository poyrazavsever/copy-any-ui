"use client";

import { Maximize, Minus, Plus, RotateCcw } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { SPOTS } from "./board";
import { Card, Stars } from "./card";
import { Face, Icon, Shapes } from "./drawings";
import s from "./game-map.module.css";
import { Stage } from "./stage";
import { COUNT, LANDS, landOpen, landStars, reduce, SQUARES, START, status, total } from "./state";

/** Clouds over the two upper lands: land, place on the picture, width in hundredths of it, which picture, where they drift to. */
const CLOUDS = [
  [2, 0.55, 0.69, 19, 1, 60, 60],
  [2, 0.355, 0.6, 18, 2, -60, 60],
  [2, 0.295, 0.43, 15, 1, -90, 0],
  [2, 0.41, 0.275, 19, 1, -50, -70],
  [3, 0.62, 0.385, 18, 2, 90, -20],
  [3, 0.51, 0.505, 21, 1, 10, 80],
  [3, 0.415, 0.42, 13, 2, -80, 0],
] as const;
const PICTURE = {
  1: "/blocks/game-map/cloud-1.webp",
  2: "/blocks/game-map/cloud-2.webp",
} as const;
const pc = (v: number) => `${(v * 100).toFixed(2)}%`;
const SAY = {
  clouds: "under clouds",
  ahead: "not reached yet",
  shut: "a secret, still shut",
  open: "ready to play",
  done: "",
};

/** Bring the island back on screen when most of it is off, and call back once the page stands still. Returns a way to call it off. */
function withMap(root: HTMLElement, map: HTMLElement, calm: boolean, then: () => void) {
  const r = map.getBoundingClientRect();
  const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  if (seen >= Math.min(r.height, innerHeight) / 2) {
    then();
    return () => {};
  }
  root.scrollIntoView({ block: "start", behavior: calm ? "instant" : "smooth" });
  if (calm) {
    then();
    return () => {};
  }
  let last = Number.NaN;
  let still = 0;
  let raf = 0;
  const look = () => {
    const y = root.getBoundingClientRect().top;
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0;
    last = y;
    if (still > 8) then();
    else raf = requestAnimationFrame(look);
  };
  raf = requestAnimationFrame(look);
  return () => cancelAnimationFrame(raf);
}

export function Game() {
  const [state, act] = useReducer(reduce, START);
  const map = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const live = useRef(state);
  /** The square the camera already looks at. */
  const shown = useRef(START.look);
  const [spin, setSpin] = useState(0);
  const focus = useRef<"" | "square" | "dig" | "card" | "dice">("");
  const root = useRef<HTMLDivElement>(null);
  live.current = state;
  /** Lands without clouds: by the rules, and as the picture shows it. The picture waits until the map is in sight. */
  const open = LANDS.filter((_, i) => landOpen(state, i)).length;
  const [clear, setClear] = useState(open);

  useEffect(() => {
    if (!map.current || !view.current || !world.current) return;
    const st = new Stage(map.current, view.current, world.current, (n) => {
      if (n === live.current.look) return;
      shown.current = n;
      act({ type: "look", n });
    });
    stage.current = st;
    st.stand(live.current.at);
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      st.calm = m.matches;
    };
    set();
    m.addEventListener("change", set);
    return () => {
      m.removeEventListener("change", set);
      st.destroy();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    if (shown.current !== state.look) stage.current?.goTo(state.look);
    shown.current = state.look;
    if (focus.current === "square")
      world.current
        ?.querySelector<HTMLElement>(`[data-n="${state.look}"]`)
        ?.focus({ preventScroll: true });
    focus.current = "";
  }, [state.look]);

  // Buttons come and go in the card: the focus goes with the player.
  const phase = state.dig ? (state.dig.won ? "won" : "dig") : "card";
  const before = useRef(phase);
  useEffect(() => {
    if (before.current === phase) return;
    const from = before.current;
    before.current = phase;
    if (document.activeElement !== document.body) return;
    const to =
      phase === "dig"
        ? `.${s.grid} button`
        : phase === "won"
          ? "[data-done]"
          : from === "won" && live.current.ready
            ? "[data-dice]"
            : `.${s.play}`;
    root.current?.querySelector<HTMLElement>(to)?.focus({ preventScroll: true });
  }, [phase]);

  // The stage holds the walk; the rules hear about it when the last hop is down.
  useEffect(() => {
    if (!state.route.length || !root.current || !map.current) return;
    return withMap(root.current, map.current, stage.current?.calm ?? true, () =>
      stage.current?.hop(live.current.at, state.route, 2.1, () => act({ type: "landed" })),
    );
  }, [state.route]);

  useEffect(() => {
    if (open <= clear || !root.current || !map.current) {
      if (open < clear) setClear(open);
      return;
    }
    return withMap(root.current, map.current, stage.current?.calm ?? true, () => setClear(open));
  }, [open, clear]);

  // After "start again" the walker goes back to the beach.
  useEffect(() => {
    if (!live.current.route.length) stage.current?.stand(state.at);
  }, [state.at]);

  const throwDice = () => {
    if (!state.ready || state.route.length) return;
    const box = new Uint8Array(1);
    crypto.getRandomValues(box);
    setSpin((n) => n + 1);
    act({ type: "throw", value: 1 + (box[0] % 6) });
  };
  const keys = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: state.look + 1,
      ArrowUp: state.look + 1,
      ArrowLeft: state.look - 1,
      ArrowDown: state.look - 1,
      Home: 1,
      End: COUNT,
    }[e.key];
    if (!to || to > COUNT) return;
    e.preventDefault();
    focus.current = "square";
    act({ type: "look", n: to });
  };
  const moving = state.route.length > 0;
  const top = state.stars[COUNT - 1] > 0;
  const [mx, my] = SPOTS[START.at - 1];

  return (
    <div ref={root} className={s.game}>
      <Shapes />
      <div ref={map} className={s.map}>
        <div ref={view} className={s.view}>
          <div ref={world} className={s.world}>
            <img
              className={s.island}
              src="/blocks/game-map/island.webp"
              alt=""
              width={2400}
              height={1875}
              draggable={false}
            />
            <fieldset
              className={s.squares}
              aria-label="Thirty squares, arrow keys move from one to the next"
              onKeyDown={keys}
            >
              {SQUARES.map((q, i) => {
                const st = status(state, q.n);
                const got = state.stars[i];
                return (
                  <button
                    key={q.n}
                    type="button"
                    className={s.square}
                    style={{ left: pc(SPOTS[i][0]), top: pc(SPOTS[i][1]) }}
                    data-n={q.n}
                    data-state={st}
                    data-kind={q.kind}
                    data-land={q.land}
                    tabIndex={q.n === state.look ? 0 : -1}
                    aria-pressed={q.n === state.look}
                    aria-label={`Square ${q.n}${q.kind === "boss" ? ", a boss" : ""}, ${st === "done" ? `${got} of 3 stars` : SAY[st]}${q.n === state.at ? ", you are here" : ""}`}
                    onClick={() => act({ type: "look", n: q.n })}
                  >
                    <span className={s.slab} data-slab="">
                      <span
                        className={s.face}
                        style={{
                          backgroundPosition: `${(i % 6) * 20}% ${Math.floor(i / 6) * 25}%`,
                        }}
                      />
                      <span className={s.mark}>
                        {q.kind === "boss" && <Icon id="boss" className={s.boss} />}
                        <span>
                          {q.kind === "secret" && st !== "done" && st !== "open" ? "?" : q.n}
                        </span>
                        {got > 0 && <Stars got={got} />}
                      </span>
                    </span>
                  </button>
                );
              })}
            </fieldset>
            <div
              className={s.mole}
              data-mole=""
              data-side="front"
              data-turn="right"
              style={{ left: pc(mx), top: pc(my) }}
              aria-hidden="true"
            >
              <img
                className={s.front}
                src="/blocks/game-map/mole-front.webp"
                alt=""
                width={260}
                height={344}
                draggable={false}
              />
              <img
                className={s.back}
                src="/blocks/game-map/mole-back.webp"
                alt=""
                width={260}
                height={344}
                draggable={false}
              />
            </div>
            <div className={s.sky} aria-hidden="true">
              {CLOUDS.map(([land, x, y, w, pic, dx, dy], i) => (
                <div
                  key={`${x}-${y}`}
                  className={s.cloud}
                  data-cloud=""
                  data-x={x}
                  data-y={y}
                  data-lift={0.05 + (i % 3) * 0.03}
                  style={{ left: pc(x), top: pc(y), width: `${w}%` }}
                >
                  <img
                    src={PICTURE[pic]}
                    alt=""
                    width={720}
                    height={360}
                    draggable={false}
                    data-gone={land < clear || undefined}
                    style={
                      {
                        "--dx": `${dx}%`,
                        "--dy": `${dy}%`,
                        transitionDelay: `${(i % 6) * 0.09}s`,
                      } as CSSProperties
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <h1 className={s.title}>Thirty squares to the top</h1>

      <div className={s.side}>
        <Card state={state} act={act} />
        <div className={s.throw}>
          {top ? (
            <button type="button" className={s.dice} onClick={() => act({ type: "again" })}>
              <RotateCcw aria-hidden="true" className={s.again} />
              <span>
                <b>Start again</b>
                <small>You made it to the top</small>
              </span>
            </button>
          ) : (
            <button
              type="button"
              className={s.dice}
              data-dice=""
              data-ready={state.ready || undefined}
              aria-disabled={!state.ready}
              onClick={throwDice}
            >
              <span className={s.cubeBox} aria-hidden="true">
                <span
                  key={spin}
                  className={s.cube}
                  data-value={state.die}
                  data-spin={spin > 0 || undefined}
                >
                  {[1, 2, 3, 4, 5, 6].map((v) => (
                    <i key={v} data-face={v}>
                      <Face value={v} />
                    </i>
                  ))}
                </span>
              </span>
              <span>
                <b>{moving ? "On the way" : "Throw the dice"}</b>
                <small>
                  {moving
                    ? "Hold on to your hat"
                    : state.ready
                      ? "One throw is waiting"
                      : `Finish square ${state.at} first`}
                </small>
              </span>
            </button>
          )}
        </div>
        <p className={s.say} role="status">
          {state.say}
        </p>
      </div>

      <nav className={s.lands} aria-label="Lands">
        <ul>
          {LANDS.map((l, i) => {
            const open = landOpen(state, i);
            return (
              <li key={l.name}>
                <button
                  type="button"
                  className={s.land}
                  data-land={i}
                  disabled={moving}
                  aria-current={SQUARES[state.look - 1].land === i || undefined}
                  onClick={() =>
                    act({ type: "look", n: i === SQUARES[state.at - 1].land ? state.at : l.from })
                  }
                >
                  <b>{l.name}</b>
                  <span>
                    <Icon id={open ? "star" : "cloud"} />
                    {open ? `${landStars(state, i)} of ${(l.to - l.from + 1) * 3}` : "Under clouds"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={s.tools}>
        <p className={s.total}>
          <Icon id="star" />
          {total(state)}
          <span className={s.hide}>stars in all</span>
        </p>
        <button type="button" aria-label="Closer" onClick={() => stage.current?.zoom(1.3)}>
          <Plus aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Further away"
          onClick={() => stage.current?.zoom(1 / 1.3)}
        >
          <Minus aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="See the whole island"
          onClick={() => stage.current?.zoom(0)}
        >
          <Maximize aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
