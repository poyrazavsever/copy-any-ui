"use client";

import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { Fold, pose } from "./fold";
import s from "./rsvp-pop.module.css";
import { Cover, heights, type Sheet, Sheets, Sky, TableTop } from "./sheets";

/** How far each sheet is glued from the fold. A sheet never reaches past the edge when it is shut. */
const glued: Record<Sheet, number> = { trees: 112, hedge: 218, table: 318, meadow: 418 };
const names = Object.keys(glued) as Sheet[];

const hooks = Array.from({ length: 8 }, (_, i) => {
  const t = (i + 0.72) / 8.44;
  // The same curve as the string on the sheet with the trees.
  const at = (a: number, b: number, c: number) =>
    a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t ** 2;
  return { x: at(196, 440, 690), y: at(92, 214, 88) };
});
const guests = ["NK", "JP", "AO", "", "TR", "LS", "", "EV"];
const yours = 3;

export type Mine = { initials: string; lit: boolean };

function Lantern({
  at,
  text,
  lit,
  mine,
}: {
  at: number;
  text: string;
  lit: boolean;
  mine?: boolean;
}) {
  const { x, y } = hooks[at];
  return (
    <div
      className={s.lantern}
      data-lit={lit || undefined}
      data-mine={mine || undefined}
      style={{ "--x": x, "--y": y, "--share": 0.72 + ((at * 5) % 7) * 0.09 } as CSSProperties}
    >
      <svg viewBox="-32 0 64 92" aria-hidden="true">
        <path d="M0 0V17" stroke="var(--lilac)" strokeWidth="2.6" />
        <ellipse className={s.shell} cy="46" rx="29" ry="27" />
        <path className={s.ribs} d="M-14 23Q-25 46-14 69M14 23Q25 46 14 69" />
        <path fill="var(--lilac)" d="M-10 16H10V21H-10ZM-10 71H10V76H-10Z" />
        <path d="M0 76V88" stroke="var(--apricot)" strokeLinecap="round" strokeWidth="3" />
        <text y="53" textAnchor="middle">
          {text}
        </text>
      </svg>
    </div>
  );
}

export function Card({ mine, bird, wind }: { mine?: Mine; bird: boolean; wind: number }) {
  const view = useRef<HTMLDivElement>(null);
  const fold = useRef<Fold | null>(null);
  const hand = useRef<{ x: number; y: number; t: number; v: number } | null>(null);
  const [open, setOpen] = useState(90);

  useEffect(() => {
    if (!view.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const made = new Fold(view.current, still, setOpen, still ? 90 : 34);
    fold.current = made;
    // It arrives ajar and opens as soon as somebody can see it.
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        made.to(90);
      },
      { threshold: 0.35 },
    );
    seen.observe(view.current);
    return () => {
      seen.disconnect();
      made.close();
    };
  }, []);

  useEffect(() => {
    if (wind) fold.current?.breeze(wind % 2 ? 60 : -60);
  }, [wind]);

  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || !view.current) return;
    const per = 150 / view.current.clientWidth;
    const by = (e.clientX - h.x) * per * 0.8 - (e.clientY - h.y) * per * 1.25;
    const dt = Math.max(1, e.timeStamp - h.t) / 1000;
    hand.current = {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      v: h.v + (by / dt - h.v) * Math.min(1, dt * 20),
    };
    fold.current?.drag(by);
  };
  const drop = () => {
    if (!hand.current) return;
    fold.current?.release(hand.current.v);
    hand.current = null;
  };

  return (
    <div className={s.stage}>
      <Sheets />
      <input
        className={s.fold}
        type="range"
        min={0}
        max={90}
        step={5}
        value={Math.round(open)}
        aria-label="Fold the card"
        aria-valuetext={open < 5 ? "Shut" : open > 85 ? "Open" : `${Math.round(open)} degrees`}
        onChange={(e) => fold.current?.to(Number(e.target.value))}
      />
      <div
        ref={view}
        className={s.view}
        style={pose(90) as CSSProperties}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hand.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0 };
          fold.current?.grab();
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
        role="img"
        aria-label="A pop-up card: under a string of lanterns a long table is laid between trees, roses and meadow flowers."
      >
        <div className={s.scene}>
          <div className={s.ground} />
          <div className={s.lawn}>
            {names.map((name) => (
              <svg
                key={name}
                className={s.shadow}
                style={{ "--z": glued[name], "--h": heights[name] } as CSSProperties}
                viewBox={`0 0 880 ${heights[name]}`}
                aria-hidden="true"
              >
                <use href={`#pop-${name}`} />
              </svg>
            ))}
          </div>

          <div className={s.back}>
            <div className={s.face}>
              <Sky />
            </div>
            <div className={s.cover}>
              <Cover />
            </div>
            <i
              className={s.strip}
              style={{ "--x": 118, "--y": 246, "--h": 112 } as CSSProperties}
            />
            <i
              className={s.strip}
              style={{ "--x": 768, "--y": 246, "--h": 112 } as CSSProperties}
            />
          </div>

          {names.map((name) => (
            <div
              key={name}
              className={s.sheet}
              style={{ "--z": glued[name], "--h": heights[name] } as CSSProperties}
            >
              {name === "hedge" && (
                <div className={s.top}>
                  <TableTop />
                </div>
              )}
              <div className={s.paper}>
                <svg viewBox={`0 0 880 ${heights[name]}`} aria-hidden="true">
                  <use href={`#pop-${name}`} />
                </svg>
                {name === "trees" &&
                  guests.map((text, i) => text && <Lantern key={text} at={i} text={text} lit />)}
                {name === "trees" && mine && (
                  <Lantern at={yours} text={mine.initials} lit={mine.lit} mine />
                )}
                {name === "hedge" && bird && (
                  <svg className={s.sitting} viewBox="0 0 60 44" aria-hidden="true">
                    <path fill="var(--apricot)" d="M4 14L30 30L52 6L46 34L24 42Z" />
                    <path fill="var(--moon)" d="M30 30L52 6L46 34Z" />
                    <path fill="var(--moon)" d="M4 14L14 20L10 24Z" />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        className={s.toggle}
        onClick={() => fold.current?.to(open > 45 ? 0 : 90)}
      >
        {open > 45 ? "Fold it shut" : "Open the card"}
      </button>
    </div>
  );
}
