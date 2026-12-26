"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { Cupboard, fireLine, Outcome, Page } from "./book";
import { blend, css, hexToLab, type Pigments } from "./colour";
import s from "./game-brew.module.css";
import { essences, ingredientOf, potionOf } from "./potions";
import { Shelf } from "./shelf";
import type { Stage, View } from "./stage";
import {
  type Brew,
  DRIPS_FROM,
  DROPS,
  dropKind,
  likeness,
  mixOf,
  POT_HOLDS,
  play,
  SHINE,
  start,
} from "./state";
import { Still } from "./still";

/* The same three as --sec-wild, --sec-bloom and --sec-ember in page.tsx. */
const pigments: Pigments = [hexToLab("#b8f02c"), hexToLab("#e62fc8"), hexToLab("#ffab1a")];

function advice(b: Brew) {
  if (b.phase === "done") return b.result?.potion ? "Hold it up to the light." : "Oh well.";
  if (b.phase === "drip") {
    if (b.temp < DRIPS_FROM) return "Too cold. Nothing climbs over the neck.";
    const kind = dropKind(b.drops.length);
    if (kind === "misty")
      return b.bottle
        ? "Those are misty. Take the bottle away."
        : "Misty drops first. Let them go.";
    if (kind === "shine")
      return b.bottle ? "Shining. Keep catching." : "They shine! Slide the bottle in.";
    return b.bottle ? "Dull now. Take the bottle away." : "Let the last ones go.";
  }
  if (!b.pot.length) return "The pot is empty. Drop something in.";
  const mix = mixOf(b.pot);
  const p = potionOf(b.page);
  const like = likeness(mix, p.parts);
  if (!b.known.includes(p.id))
    return like >= 0.8 ? "Something stirs. This could be it." : "Read the rumour and try.";
  if (like >= 0.96) {
    const [from, to] = p.heat;
    if (b.temp < from) return "That is the colour. Now a warmer fire.";
    if (b.temp > to) return "That is the colour. Now a cooler fire.";
    return "Colour and fire are right. Distil it.";
  }
  if (b.pot.length === POT_HOLDS) return "The pot is full. Take something back.";
  const sum = mix[0] + mix[1] + mix[2];
  const parts = p.parts[0] + p.parts[1] + p.parts[2];
  const lack = p.parts.map((n, i) => n / parts - mix[i] / sum);
  return `It wants more ${essences[lack.indexOf(Math.max(...lack))]}.`;
}

export function Game() {
  const [brew, act] = useReducer(play, start);
  const stage = useRef<Stage | null>(null);
  const pot = useRef<HTMLDivElement>(null);

  /* Time only runs while something is warming up or dripping. */
  const moving = brew.phase === "drip" || brew.temp !== brew.flame;
  useEffect(() => {
    if (!moving) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      act({ type: "tick", seconds: Math.min(0.1, (now - last) / 1000) });
      last = now;
    }, 50);
    return () => clearInterval(t);
  }, [moving]);

  const mix = useMemo(() => mixOf(brew.pot), [brew.pot]);
  const kind = dropKind(brew.drops.length);
  const caught = brew.drops.filter(Boolean).length / (SHINE[1] - SHINE[0]);
  const view = useMemo<View>(
    () => ({
      mix,
      full: brew.phase === "done" ? 0.1 : brew.pot.length / POT_HOLDS,
      temp: brew.temp,
      flame: brew.flame,
      dripping: brew.phase === "drip" && brew.temp >= DRIPS_FROM,
      wait: brew.wait,
      kind,
      bottle: brew.bottle || brew.phase === "done",
      caught: Math.min(1, caught),
    }),
    [mix, brew, kind, caught],
  );

  /** The thing hops off the shelf, over the counter and into the pot. */
  const add = useCallback((id: string, from: Element | null, x = 0.5) => {
    act({ type: "add", id });
    const { gives } = ingredientOf(id);
    const to = pot.current?.querySelector("canvas:nth-of-type(2)")?.getBoundingClientRect();
    if (!from || !to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.current?.drop(gives, x);
      return;
    }
    const a = from.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = s.ghost;
    ghost.style.width = `${a.width}px`;
    ghost.append(from.cloneNode(true));
    pot.current?.append(ghost);
    const x0 = a.left + a.width / 2;
    const y0 = a.top + a.height / 2;
    const x1 = to.left + to.width / 2;
    const y1 = to.top + to.height * 0.42;
    const top = Math.min(y0, y1) - 90;
    const steps = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const px = x0 + (x1 - x0) * t;
      const py = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * top + t * t * y1;
      const size = t < 0.2 ? 1 + t * 0.6 : 1.12 - ((t - 0.2) / 0.8) * 0.5;
      return {
        transform: `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${t * 200 * Math.sign(x1 - x0 || 1)}deg) scale(${size})`,
        opacity: i === 12 ? 0 : 1,
      };
    });
    const fly = ghost.animate(steps, { duration: 560, easing: "cubic-bezier(.45,.05,.7,.8)" });
    fly.onfinish = () => {
      ghost.remove();
      stage.current?.drop(gives, 0.42 + ((x0 * 7) % 17) / 100);
    };
  }, []);

  const fire = fireLine(brew);
  const page = potionOf(brew.page);
  const band = brew.known.includes(page.id) ? page.heat : null;
  const suits = band && brew.temp >= band[0] && brew.temp <= band[1];

  return (
    <>
      <header className={s.top}>
        <h1>
          The still <span>room</span>
        </h1>
        <p role="status">{advice(brew)}</p>
      </header>

      <div ref={pot} className={s.stage}>
        <Still view={view} tint={css(blend(mix, pigments))} stage={stage} />
      </div>

      <div className={s.controls}>
        <label className={s.fire} data-suits={!!suits}>
          <span>
            Fire
            <b>
              {fire.word}, {fire.degrees}°
            </b>
          </span>
          <span className={s.track}>
            {band && (
              <i data-band style={{ left: `${band[0]}%`, width: `${band[1] - band[0]}%` }} />
            )}
            <i data-now style={{ transform: `scaleX(${brew.temp / 100})` }} />
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(brew.flame)}
              aria-valuetext={`Fire ${Math.round(brew.flame)}, pot ${fire.degrees} degrees`}
              disabled={brew.phase === "done"}
              onChange={(e) => act({ type: "flame", to: +e.target.value })}
            />
          </span>
        </label>

        {brew.phase === "mix" ? (
          <div className={s.buttons}>
            <button
              type="button"
              className={s.main}
              disabled={!brew.pot.length}
              onClick={() => act({ type: "distil" })}
            >
              Distil
            </button>
            <button
              type="button"
              className={s.plain}
              disabled={!brew.pot.length}
              onClick={() => act({ type: "back" })}
            >
              Take one back
            </button>
          </div>
        ) : (
          <div className={s.buttons}>
            <ol className={s.drops} aria-label={`${brew.drops.length} of ${DROPS} drops`}>
              {Array.from({ length: DROPS }, (_, i) => (
                <li
                  // biome-ignore lint/suspicious/noArrayIndexKey: the drops never change places
                  key={i}
                  data-kind={dropKind(i)}
                  data-fallen={i < brew.drops.length}
                  data-caught={brew.drops[i]}
                />
              ))}
            </ol>
            {brew.phase === "drip" && (
              <button
                type="button"
                className={s.main}
                aria-pressed={brew.bottle}
                onClick={() => act({ type: "bottle" })}
              >
                {brew.bottle ? "Take the bottle away" : "Slide the bottle in"}
              </button>
            )}
          </div>
        )}
      </div>

      <div className={s.book}>
        {brew.phase === "done" ? (
          <Outcome brew={brew} onCollect={() => act({ type: "collect" })} />
        ) : (
          <Page brew={brew} pigments={pigments} />
        )}
        <Cupboard brew={brew} pigments={pigments} onPick={(id) => act({ type: "page", id })} />
      </div>

      <div className={s.counter}>
        <Shelf
          stock={brew.stock}
          open={brew.phase === "mix" && brew.pot.length < POT_HOLDS}
          pot={() => pot.current}
          onAdd={add}
        />
        <button type="button" className={s.plain} onClick={() => act({ type: "gather" })}>
          Gather more
        </button>
      </div>
    </>
  );
}
