"use client";

import { Leaf, RotateCcw, Undo2 } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Cone, Cup, Scoop, Tub } from "./art";
import {
  ALLERGENS,
  type Allergen,
  byId,
  FLAVOURS,
  type Flavour,
  hurry,
  list,
  MAX,
  PRICES,
  pounds,
  type Vessel,
} from "./data";
import s from "./ice-cream-parlour.module.css";

type Placed = { key: number; id: string };

const SAMPLE: Placed[] = [
  { key: 1, id: "pistachio" },
  { key: 2, id: "strawberry" },
  { key: 3, id: "fior" },
];
const LEAN = [0, 0, 3.5, 6, 8];
const STEP = 60;
const FLIGHT = 960;

/** Where scoop `i` of `n` rests: every scoop tips a little further than the one below. */
function rest(i: number, n: number) {
  let x = 160;
  let y = 236;
  for (let k = 1; k <= i; k++) {
    const a = (k * LEAN[n] * Math.PI) / 180;
    x += STEP * Math.sin(a);
    y -= STEP * Math.cos(a);
  }
  return { x, y, turn: i * LEAN[n] };
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Parlour() {
  const [vessel, setVessel] = useState<Vessel>("cone");
  const [stack, setStack] = useState<Placed[]>(SAMPLE);
  const [sample, setSample] = useState(true);
  const [sun, setSun] = useState(false);
  const [without, setWithout] = useState<Allergen[]>([]);
  const [vegan, setVegan] = useState(false);
  const [note, setNote] = useState("");
  const [ordered, setOrdered] = useState(false);

  const stage = useRef<SVGSVGElement>(null);
  const ghosts = useRef<SVGGElement>(null);
  const flying = useRef<{ key: number; tub: Element } | null>(null);
  const nextKey = useRef(10);

  const drip = useCallback((delay: number) => {
    const run = stage.current?.querySelector("[data-run]");
    const drop = stage.current?.querySelector("[data-drop]");
    if (!run || !drop || calm()) return;
    run.animate(
      [
        { transform: "scaleY(0)" },
        { transform: "scaleY(1.5)", offset: 0.55, easing: "ease-out" },
        { transform: "scaleY(1)" },
      ],
      { duration: 1500, delay, easing: "cubic-bezier(.5,0,.6,1)", fill: "backwards" },
    );
    drop.animate(
      [
        { transform: "translateY(-26px) scale(.4)", opacity: 0 },
        { transform: "translateY(10px) scale(1)", opacity: 1, offset: 0.42 },
        { transform: "translateY(24px) scale(1)", opacity: 1, offset: 0.6, easing: "ease-in" },
        { transform: "translateY(150px) scale(.8, 1.2)", opacity: 1, offset: 0.92 },
        { transform: "translateY(156px) scale(1.2, .3)", opacity: 0 },
      ],
      { duration: 1900, delay },
    );
  }, []);

  useEffect(() => drip(1300), [drip]);

  // The new scoop is already in its place on the cone; it plays the way there from the tub.
  useLayoutEffect(() => {
    const job = flying.current;
    const svg = stage.current;
    flying.current = null;
    if (!job || !svg || calm()) return;
    const index = stack.findIndex((p) => p.key === job.key);
    const el = svg.querySelector(`[data-scoop="${job.key}"]`);
    const matrix = svg.getScreenCTM();
    if (index < 0 || !el || !matrix) return;

    const box = job.tub.getBoundingClientRect();
    const from = new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(
      matrix.inverse(),
    );
    const to = rest(index, stack.length);
    const a = (-to.turn * Math.PI) / 180;
    const [gx, gy] = [from.x - to.x, from.y - to.y];
    const dx = gx * Math.cos(a) - gy * Math.sin(a);
    const dy = gx * Math.sin(a) + gy * Math.cos(a);
    const pull = (box.width / matrix.a) * 0.24;
    const part = (name: string) => el.querySelector(`[data-part="${name}"]`);
    const timing = { duration: FLIGHT, fill: "backwards" as const };

    part("x")?.animate(
      [
        { transform: `translateX(${dx - pull}px)`, easing: "ease-in-out" },
        {
          transform: `translateX(${dx + pull}px)`,
          offset: 0.38,
          easing: "cubic-bezier(.35,0,.6,1)",
        },
        { transform: "translateX(0)" },
      ],
      timing,
    );
    part("y")?.animate(
      [
        { transform: `translateY(${dy + 8}px)`, easing: "ease-in-out" },
        { transform: `translateY(${dy}px)`, offset: 0.38, easing: "cubic-bezier(.3,0,.25,1)" },
        { transform: "translateY(-58px)", offset: 0.8, easing: "cubic-bezier(.55,0,.9,.6)" },
        { transform: "translateY(0)" },
      ],
      timing,
    );
    part("roll")?.animate(
      [
        { transform: "rotate(-250deg) scale(.16)", easing: "cubic-bezier(.4,0,.4,1)" },
        { transform: "rotate(0deg) scale(.68)", offset: 0.38, easing: "ease-out" },
        { transform: "rotate(-14deg) scale(1)", offset: 0.75, easing: "ease-in" },
        { transform: "rotate(0deg) scale(1)" },
      ],
      timing,
    );
    part("curl")?.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.34 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }],
      timing,
    );

    const squash = (target: Element | null, hard: number, delay: number) =>
      target?.animate(
        [
          { transform: "scale(1)" },
          { transform: `scale(${1 + hard}, ${1 - hard * 1.5})`, offset: 0.2, easing: "ease-out" },
          { transform: `scale(${1 - hard * 0.4}, ${1 + hard * 0.5})`, offset: 0.5 },
          { transform: `scale(${1 + hard * 0.14}, ${1 - hard * 0.18})`, offset: 0.76 },
          { transform: "scale(1)" },
        ],
        { duration: 520, delay, easing: "ease-in-out" },
      );
    squash(part("squash"), 0.19, FLIGHT - 20);
    stack.slice(0, index).forEach((p, i) => {
      const below = svg.querySelector(`[data-scoop="${p.key}"] [data-part="squash"]`);
      squash(below, 0.09, FLIGHT + (index - 1 - i) * 30);
    });
    svg
      .querySelector("[data-vessel]")
      ?.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(6px)", offset: 0.25 },
          { transform: "translateY(0)" },
        ],
        { duration: 360, delay: FLIGHT, easing: "ease-out" },
      );
    if (index === 0) drip(FLIGHT + 520);
  }, [stack, drip]);

  /** Leaves a copy behind that hops off, so nothing just blinks away. */
  function hopOff(gone: Placed[]) {
    if (calm()) return;
    gone.forEach((p, i) => {
      const el = stage.current?.querySelector(`[data-scoop="${p.key}"]`);
      if (!el || !ghosts.current) return;
      const copy = el.cloneNode(true) as SVGGElement;
      copy.removeAttribute("data-scoop");
      const hop = document.createElementNS("http://www.w3.org/2000/svg", "g");
      hop.append(copy);
      ghosts.current.append(hop);
      const side = i % 2 ? 70 : -70;
      hop.animate(
        [
          { transform: "translate(0, 0)", opacity: 1 },
          { transform: `translate(${side * 0.6}px, -34px)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${side}px, 40px)`, opacity: 0 },
        ],
        { duration: 380, easing: "ease-out", fill: "forwards" },
      ).onfinish = () => hop.remove();
    });
  }

  function change(next: Placed[]) {
    hopOff(stack.filter((p) => !next.some((q) => q.key === p.key)));
    setStack(next);
    setSample(false);
    setOrdered(false);
    setNote("");
  }

  function add(id: string, tub: Element) {
    const mine = sample ? [] : stack;
    if (mine.length >= MAX) {
      setNote("Four is as high as we stack. Take one off first.");
      return;
    }
    const key = nextKey.current++;
    flying.current = { key, tub };
    change([...mine, { key, id }]);
    if (stage.current && stage.current.getBoundingClientRect().top < -60) {
      stage.current.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    }
  }

  const allowed = (f: Flavour, no: Allergen[], onlyVegan: boolean) =>
    (!onlyVegan || f.vegan) && !f.has.some((a) => no.includes(a));

  function filter(no: Allergen[], onlyVegan: boolean) {
    setWithout(no);
    setVegan(onlyVegan);
    if (no.includes("wheat")) setVessel("cup");
    const next = stack.filter((p) => allowed(byId(p.id), no, onlyVegan));
    if (next.length !== stack.length) change(next);
  }

  const ids = stack.map((p) => p.id);
  const n = ids.length;
  const time = n ? hurry(ids, vessel, sun) : null;
  const contains = ALLERGENS.filter(
    (a) => ids.some((id) => byId(id).has.includes(a)) || (a === "wheat" && vessel === "cone"),
  );
  const names = list(ids.map((id) => byId(id).name.toLowerCase()));

  return (
    <section className={s.hero} id="flavours" aria-labelledby="icp-title">
      <div className={s.top}>
        <h1 id="icp-title">
          <span className={s.left}>Three scoops,</span> <span className={s.right}>no regrets</span>
        </h1>

        <p className={s.intro}>
          Gelato made since five this morning at 9 Lido Steps, Thornsea Bay. One scoop{" "}
          {pounds(PRICES[0])}, three {pounds(PRICES[2])}. Open from noon, March to October.
        </p>

        <svg
          ref={stage}
          className={s.stage}
          viewBox="0 0 320 430"
          preserveAspectRatio="xMidYMax meet"
          role="img"
          aria-label={n ? `A ${vessel} with ${names}, bottom to top` : `An empty ${vessel}`}
        >
          <ellipse cx="160" cy="406" rx="92" ry="17" fill="var(--sec-sheet)" />
          <rect x="68" y="406" width="184" height="26" fill="var(--sec-sheet)" />
          {vessel === "cone" && <ellipse cx="160" cy="408" rx="27" ry="7" fill="var(--sec-fg)" />}
          <g data-vessel="">{vessel === "cone" ? <Cone /> : <Cup />}</g>
          {stack.map((p, i) => {
            const at = rest(i, n);
            const f = byId(p.id);
            return (
              <g
                key={p.key}
                data-scoop={p.key}
                className={s.scoop}
                style={{ transform: `translate(${at.x}px, ${at.y}px) rotate(${at.turn}deg)` }}
              >
                <g data-part="x">
                  <g data-part="y">
                    <g data-part="roll">
                      <g data-part="squash" className={s.squash}>
                        {i === 0 && (
                          <g transform="translate(-20 36)" fill={f.tones[1]}>
                            <g data-run="">
                              <path d="M-8-4H8V22A8 8 0 0 1-8 22Z" />
                            </g>
                            <g transform="translate(0 20)">
                              <path
                                data-drop=""
                                className={s.drop}
                                d="M0-13C5-4 8 0 8 5A8 8 0 0 1-8 5C-8 0-5-4 0-13Z"
                              />
                            </g>
                          </g>
                        )}
                        <Scoop {...f} />
                        <path
                          data-part="curl"
                          className={s.curl}
                          d="M52 2A52 46 0 1 0-4 44A40 38 0 1 0-32-14A27 26 0 1 0 20-4A14 14 0 1 0-6-2"
                          fill="none"
                          stroke={f.tones[2]}
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
          <g ref={ghosts} />
        </svg>

        <div className={s.order}>
          <div className={s.deal}>
            <p className={s.price}>{n ? pounds(PRICES[n - 1]) : "£0.00"}</p>
            <fieldset className={s.pick}>
              <legend className={s.srOnly}>Cone or cup</legend>
              {(["cone", "cup"] as const).map((v) => (
                <label key={v}>
                  <input
                    type="radio"
                    name="icp-vessel"
                    checked={vessel === v}
                    disabled={v === "cone" && without.includes("wheat")}
                    onChange={() => {
                      setVessel(v);
                      setOrdered(false);
                    }}
                  />
                  <span>{v === "cone" ? "Cone" : "Cup"}</span>
                </label>
              ))}
            </fieldset>
            <fieldset className={s.pick}>
              <legend className={s.srOnly}>Where you will eat it</legend>
              {[false, true].map((v) => (
                <label key={String(v)}>
                  <input
                    type="radio"
                    name="icp-sun"
                    checked={sun === v}
                    onChange={() => setSun(v)}
                  />
                  <span>{v ? "Sun" : "Shade"}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <div className={s.verdict} aria-live="polite">
            <p>
              <strong>{note || (time ? time.verdict : "Tap a tub to begin.")}</strong>{" "}
              {time &&
                (vessel === "cone"
                  ? `First drip in ${time.drips} min, eating takes ${time.eating}.`
                  : `Soup in ${time.drips} min, eating takes ${time.eating}.`)}
            </p>
            <p className={s.contains}>
              {ordered
                ? `Saved. Say “${byId(ids[0]).name.toLowerCase()} at the bottom” at the till and pay there.`
                : contains.length
                  ? `Contains ${list(contains)}.`
                  : n
                    ? "None of our five listed allergens inside."
                    : "Up to four scoops, any order."}
            </p>
          </div>

          <div className={s.actions}>
            <button
              type="button"
              className={s.button}
              disabled={!n || ordered}
              onClick={() => setOrdered(true)}
            >
              {ordered ? "Saved" : "Save for the till"}
            </button>
            <button
              type="button"
              className={s.icon}
              aria-label="Take the top scoop off"
              disabled={!n}
              onClick={() => change(stack.slice(0, -1))}
            >
              <Undo2 size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={s.icon}
              aria-label="Start again with nothing"
              disabled={!n}
              onClick={() => change([])}
            >
              <RotateCcw size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className={s.counter}>
        <div className={s.counterIn}>
          <div className={s.bar}>
            <h2>Today’s sixteen tubs</h2>
            <fieldset className={s.filters}>
              <legend className={s.srOnly}>Hide tubs you cannot eat</legend>
              <button type="button" aria-pressed={vegan} onClick={() => filter(without, !vegan)}>
                <Leaf size={16} aria-hidden="true" /> Vegan
              </button>
              {ALLERGENS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={without.includes(a)}
                  onClick={() =>
                    filter(
                      without.includes(a) ? without.filter((x) => x !== a) : [...without, a],
                      vegan,
                    )
                  }
                >
                  No {a}
                </button>
              ))}
            </fieldset>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: on phones this row scrolls sideways */}
          <ul className={s.tubs} tabIndex={0} aria-label="Tubs, tap one for a scoop">
            {FLAVOURS.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className={s.tub}
                  disabled={!allowed(f, without, vegan)}
                  data-scooped={!sample && ids.includes(f.id)}
                  onClick={(e) => add(f.id, e.currentTarget.firstElementChild ?? e.currentTarget)}
                >
                  <span className={s.tray}>
                    <Tub flavour={f} />
                  </span>
                  <span className={s.name}>
                    <span className={s.srOnly}>Add a scoop of </span>
                    {f.name}
                  </span>
                  <span className={s.marks}>
                    {f.vegan ? (
                      <>
                        <Leaf size={14} aria-hidden="true" /> vegan
                      </>
                    ) : (
                      f.has.join(", ")
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className={s.traces}>
            Cones contain wheat, cups do not. One counter and shared air: we rinse the scoop every
            time, but we cannot promise there are no traces. Tell us about an allergy before we
            start.
          </p>
        </div>
      </div>
    </section>
  );
}
