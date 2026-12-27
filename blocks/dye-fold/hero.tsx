"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./dye-fold.module.css";
import { COLS, type DyeId, type Kind, ROWS, SIZE } from "./dyeing";
import type { Colours } from "./gl";
import { type Phase, Studio } from "./studio";

const foldings: { id: Kind; name: string; icon: string }[] = [
  { id: "triangle", name: "Triangle", icon: "M4 24V5l19 19zM4 24l9.5-9.5" },
  { id: "square", name: "Square", icon: "M5 5h18v18H5zM5 14h18M14 5v18" },
  {
    id: "spiral",
    name: "Spiral",
    icon: "M14 14c0-2 3-2 3 .4 0 3.400-5.600 3.600-6.400-.2C9.600 9.600 15 7 18.600 9.200c4.600 2.800 4 10-1.200 12.400C10.600 24.600 4 19.800 4 13.400 4 8.400 8 4.400 13 4",
  },
];
const colours: { id: DyeId; name: string }[] = [
  { id: "indigo", name: "Indigo" },
  { id: "madder", name: "Madder" },
  { id: "weld", name: "Weld" },
];
const PRICE = 68;

const says: Record<Phase, string> = {
  hang: "Pick a fold and we hang up a white one.",
  fold: "Folding.",
  ready: "Pull the packet down into the dye. Deeper and longer means more colour.",
  dyed: "Dip it again, in another dye if you like, or open it.",
  open: "Opening, fold by fold.",
};

/** The cloths that hang here at first: three maps side by side, one colour channel for each dye. */
async function loadMaps(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  const canvas = document.createElement("canvas");
  canvas.width = COLS * 3;
  canvas.height = ROWS;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(picture, 0, 0);
  return [0, 1, 2].map((i) => {
    const map = new Uint8Array(SIZE * 4);
    map.set(ctx.getImageData(i * COLS, 0, COLS, ROWS).data);
    return map;
  });
}

function readColours(root: Element): Colours {
  const style = getComputedStyle(root);
  const rgb = (name: string) => {
    const hex = style.getPropertyValue(name).trim();
    // Never quite zero: a dye lets a little of every colour through.
    return [1, 3, 5].map((i) => Math.max(0.03, Number.parseInt(hex.slice(i, i + 2), 16) / 255)) as [
      number,
      number,
      number,
    ];
  };
  return { indigo: rgb("--sec-indigo"), madder: rgb("--sec-madder"), weld: rgb("--sec-weld") };
}

export function Hero() {
  const [phase, setPhase] = useState<Phase>("hang");
  const [kind, setKind] = useState<Kind>("triangle");
  const [dye, setDye] = useState<DyeId>("indigo");
  const [ready, setReady] = useState(false);
  const [bag, setBag] = useState(0);
  const [ordered, setOrdered] = useState(false);

  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const thread = useRef<HTMLSpanElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const bath = useRef<HTMLDivElement>(null);
  const water = useRef<SVGPathElement>(null);
  const studio = useRef<Studio | null>(null);

  useEffect(() => {
    let gone = false;
    let made: Studio | null = null;
    const begin = async () => {
      const maps = await loadMaps("/blocks/dye-fold/cloths.webp");
      const el = scene.current;
      if (gone || !maps || !el || !canvas.current || !thread.current || !handle.current) return;
      if (!bath.current || !water.current) return;
      made = Studio.start(
        {
          scene: el,
          canvas: canvas.current,
          slots: [...el.querySelectorAll<HTMLElement>("[data-slot]")],
          thread: thread.current,
          handle: handle.current,
          bath: bath.current,
          water: water.current,
          drops: [...el.querySelectorAll<SVGCircleElement>("circle")],
        },
        readColours(el),
        [{ kind: "square" }, { kind: "triangle" }, { kind: "spiral" }],
        maps,
      );
      if (!made) return;
      studio.current = made;
      made.onPhase = setPhase;
      made.onDepth = (d) =>
        handle.current?.setAttribute("aria-valuenow", String(Math.round(d * 100)));
      setReady(true);
    };
    // Without the maps the pictures stay where they are.
    begin().catch(() => {});
    return () => {
      gone = true;
      made?.free();
      studio.current = null;
    };
  }, []);

  const fold = (k: Kind) => {
    setKind(k);
    setOrdered(false);
    void studio.current?.fold(k);
  };
  const pick = (d: DyeId) => {
    setDye(d);
    if (studio.current) {
      studio.current.dye = d;
      studio.current.wake();
    }
  };

  const hand = phase === "ready" || phase === "dyed";
  const grab = useRef({ y: 0, from: 0 });
  const down = (e: PointerEvent) => {
    const st = studio.current;
    if (!hand || e.button || !st) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    st.hold(true);
    grab.current = { y: e.clientY, from: st.deep };
  };
  const move = (e: PointerEvent) => {
    const st = studio.current;
    if (st && e.currentTarget.hasPointerCapture(e.pointerId))
      st.lower(grab.current.from + (e.clientY - grab.current.y) / st.travel);
  };
  const up = (e: PointerEvent) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    studio.current?.hold(false);
  };
  const type = (e: KeyboardEvent) => {
    const st = studio.current;
    const by: Record<string, number> = {
      ArrowDown: 0.1,
      ArrowUp: -0.1,
      PageDown: 0.3,
      PageUp: -0.3,
    };
    if (!st || !hand) return;
    if (by[e.key]) st.lower(Math.round((st.deep + by[e.key]) * 20) / 20);
    else if (e.key === "Home") st.lower(0);
    else if (e.key === "End") st.lower(1);
    else return;
    e.preventDefault();
  };

  const act: Record<Phase, { name: string; run: () => void }> = {
    hang: { name: "Fold a white one", run: () => fold(kind) },
    fold: { name: "Fold a white one", run: () => {} },
    ready: { name: "Dip it for me", run: () => void studio.current?.dip() },
    dyed: { name: "Open it", run: () => void studio.current?.open() },
    open: { name: "Open it", run: () => {} },
  };

  return (
    <section
      className={s.hero}
      aria-labelledby="dye-title"
      data-dye={dye}
      data-phase={phase}
      data-ready={ready || undefined}
      onPointerMove={(e) => studio.current?.breeze(Math.min(0.05, Math.abs(e.movementX) * 0.002))}
    >
      <header className={s.header}>
        <a href="#top">Foldwell</a>
        <span aria-live="polite">
          Bag <b>{bag}</b>
        </span>
      </header>

      <div className={s.scene} ref={scene}>
        <div className={s.rail}>
          {/* biome-ignore-start lint/performance/noImgElement: small pictures at their own size */}
          <div data-slot>
            <img
              src="/blocks/dye-fold/square.webp"
              alt="A scarf with a grid of white windows in madder pink"
            />
          </div>
          <div data-slot>
            <img
              src="/blocks/dye-fold/triangle.webp"
              alt="A scarf with a lattice of indigo stars"
            />
          </div>
          <div data-slot>
            <img
              src="/blocks/dye-fold/spiral.webp"
              alt="A scarf with a spiral in weld yellow and madder"
            />
          </div>
          {/* biome-ignore-end lint/performance/noImgElement: small pictures at their own size */}
        </div>
        <span className={s.thread} ref={thread} aria-hidden="true" />
        <div aria-hidden="true">
          <canvas ref={canvas} />
        </div>
        <div className={s.bath} ref={bath}>
          <svg aria-hidden="true">
            <path ref={water} d="" />
          </svg>
          <h1 id="dye-title">
            Nobody <span>has it yet</span>
          </h1>
        </div>
        <svg className={s.drops} aria-hidden="true">
          <circle r="4" />
          <circle r="4" />
          <circle r="4" />
          <circle r="4" />
        </svg>
        <div
          className={s.handle}
          ref={handle}
          role="slider"
          tabIndex={hand ? 0 : -1}
          hidden={!hand}
          aria-label="Depth in the dye"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={type}
          onBlur={() => studio.current?.lower(0)}
        />
      </div>

      <div className={s.panel}>
        <p className={s.lead}>
          Foldwell dyes a scarf after you order it. The fold makes the pattern, so yours will not
          look like ours.
        </p>
        <fieldset>
          <legend>Fold</legend>
          <div className={s.folds}>
            {foldings.map((f) => (
              <label key={f.id}>
                <input
                  type="radio"
                  name="fold"
                  checked={kind === f.id}
                  onChange={() => fold(f.id)}
                  onClick={() => kind === f.id && phase === "hang" && fold(f.id)}
                />
                <span>
                  <svg viewBox="0 0 28 28" aria-hidden="true">
                    <path d={f.icon} />
                  </svg>
                  {f.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Dye</legend>
          <div className={s.dyes}>
            {colours.map((c) => (
              <label key={c.id} data-dye={c.id}>
                <input type="radio" name="dye" checked={dye === c.id} onChange={() => pick(c.id)} />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.act}>
          <button
            type="button"
            className={s.button}
            aria-disabled={phase === "fold" || phase === "open" || undefined}
            onClick={act[phase].run}
          >
            {act[phase].name}
          </button>
          <button
            type="button"
            className={s.order}
            onClick={() => {
              if (!ordered) setBag(bag + 1);
              setOrdered(true);
            }}
          >
            {ordered ? "In your bag" : `Order one, £${PRICE}`}
          </button>
        </div>
        <p className={s.say} aria-live="polite">
          {ordered ? "We dye it on Thursday and post it on Friday." : says[phase]}
        </p>
      </div>
    </section>
  );
}
