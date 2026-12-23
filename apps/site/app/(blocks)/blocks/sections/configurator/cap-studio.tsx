"use client";

import { Droplet, Layers2, Sticker, Type } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./configurator.module.css";
import { createDye, type Dye } from "./dye";
import { PATCHES, Patch, type PatchId } from "./patch";
import { createSewing, type Sewing } from "./stitch";
import { Arc, type Bead, bend, Wire } from "./wire";

const MODES = [
  { id: "material", name: "Material", title: "Choose the cloth", icon: Layers2 },
  { id: "colour", name: "Colour", title: "Choose the dye", icon: Droplet },
  { id: "patch", name: "Patch", title: "Sew on a patch", note: "+ €6", icon: Sticker },
  { id: "text", name: "Text", title: "Stitch a word on it", note: "+ €4", icon: Type },
] as const;

const CLOTHS = [
  { id: "twill", name: "Twill", extra: 0 },
  { id: "corduroy", name: "Corduroy", extra: 5 },
  { id: "linen", name: "Linen", extra: 4 },
  { id: "suede", name: "Suede", extra: 9 },
] as const;

const DYES = [
  { id: "chalk", name: "Chalk" },
  { id: "marigold", name: "Marigold" },
  { id: "clay", name: "Clay" },
  { id: "moss", name: "Moss" },
  { id: "lake", name: "Lake" },
  { id: "plum", name: "Plum" },
  { id: "ink", name: "Ink" },
] as const;

const PATCH_NAMES: Record<PatchId, string> = {
  none: "No patch",
  sun: "Noon",
  peak: "Ridge",
  wave: "Tide",
  fern: "Fern",
};

type Mode = (typeof MODES)[number]["id"];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Reads a dye token from the block root, so a brand file can replace it. */
function rgb(el: Element, id: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const g = c.getContext("2d");
  if (!g) return [255, 255, 255];
  g.fillStyle = getComputedStyle(el).getPropertyValue(`--sec-${id}`).trim();
  g.fillRect(0, 0, 1, 1);
  const d = g.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
}

export function CapStudio() {
  const [mode, setMode] = useState<Mode>("colour");
  const [cloth, setCloth] = useState("twill");
  const [dye, setDye] = useState("clay");
  const [patch, setPatch] = useState<PatchId>("none");
  const [thread, setThread] = useState("chalk");
  const [word, setWord] = useState("Saturday");
  const [bought, setBought] = useState(false);

  const cap = useRef<HTMLDivElement>(null);
  const vat = useRef<HTMLCanvasElement>(null);
  const cloths = useRef<HTMLCanvasElement>(null);
  const loose = useRef<SVGPathElement>(null);
  const dyer = useRef<Dye | null>(null);
  const sewer = useRef<Sewing | null>(null);
  const firstWord = useRef(true);

  useEffect(() => {
    const el = vat.current;
    if (!el) return;
    dyer.current = createDye(el, rgb(el, "clay"));
    return () => dyer.current?.stop();
  }, []);

  // sew the word again whenever it, its thread or its place changes
  useEffect(() => {
    const el = cloths.current;
    const end = loose.current;
    if (!el || !end) return;
    let live = true;
    const family = getComputedStyle(el).getPropertyValue("--font-thread");
    const wait = firstWord.current ? 250 : 320;
    const id = window.setTimeout(async () => {
      await document.fonts.load(`400 100px ${family}`, word || "a");
      if (!live) return;
      firstWord.current = false;
      sewer.current ??= createSewing(el, end);
      sewer.current?.write(word, rgb(el, thread), family, !calm());
    }, wait);
    return () => {
      live = false;
      window.clearTimeout(id);
      sewer.current?.stop();
    };
  }, [word, thread]);

  const pour = (id: string, clientX: number, clientY: number) => {
    const el = cap.current;
    setDye(id);
    setBought(false);
    if (!el || !vat.current || id === dye) return;
    const c = rgb(vat.current, id);
    if (calm()) return dyer.current?.fill(c);
    const r = el.getBoundingClientRect();
    const clamp = (v: number) => Math.max(0.03, Math.min(0.97, v));
    dyer.current?.pour(clamp((clientX - r.left) / r.width), clamp((clientY - r.top) / r.height), c);
  };

  const touch = (e: PointerEvent) => {
    const i = DYES.findIndex((d) => d.id === dye);
    const next = DYES[(i + 1) % DYES.length];
    if (!next) return;
    setMode("colour");
    pour(next.id, e.clientX, e.clientY);
  };

  const at = MODES.find((m) => m.id === mode) ?? MODES[1];
  const price =
    38 +
    (CLOTHS.find((c) => c.id === cloth)?.extra ?? 0) +
    (patch === "none" ? 0 : 6) +
    (word.trim() ? 4 : 0);

  const beads: Record<Mode, Bead[]> = {
    material: CLOTHS.map((c) => ({
      id: c.id,
      name: c.name,
      note: c.extra ? `+ €${c.extra}` : undefined,
      face: (
        <i
          className={s.swatch}
          style={{ backgroundImage: `url(/sections/configurator/${c.id}.webp)` }}
        />
      ),
    })),
    colour: DYES.map((d) => ({
      id: d.id,
      name: d.name,
      face: <i className={s.drop} style={{ background: `var(--sec-${d.id})` }} />,
    })),
    patch: PATCHES.map((p) => ({ id: p, name: PATCH_NAMES[p], face: <Patch id={p} /> })),
    text: ["chalk", "marigold", "clay", "lake", "ink"].map((t) => ({
      id: t,
      name: DYES.find((d) => d.id === t)?.name ?? t,
      face: <i className={s.spool} style={{ background: `var(--sec-${t})` }} />,
    })),
  };
  const value = { material: cloth, colour: dye, patch, text: thread }[mode];

  const pick = (id: string, from: { x: number; y: number }) => {
    setBought(false);
    if (mode === "material") setCloth(id);
    if (mode === "colour") pour(id, from.x, from.y);
    if (mode === "patch") setPatch(id as PatchId);
    if (mode === "text") setThread(id);
  };

  return (
    <div className={s.studio} style={{ "--dye": `var(--sec-${dye})` } as CSSProperties}>
      <h2 id="configurator-title" aria-live="polite">
        {at.title}
      </h2>

      <fieldset className={s.modes}>
        <legend>What to change</legend>
        <Arc />
        {MODES.map((m, i) => {
          const a = (i - 1.5) * 112;
          return (
            <label
              key={m.id}
              style={{ "--a": a.toFixed(1), "--c": bend(a).toFixed(1) } as CSSProperties}
            >
              <input
                type="radio"
                name="mode"
                checked={mode === m.id}
                onChange={() => setMode(m.id)}
              />
              <span className={s.modeName}>
                {m.name}
                {"note" in m && <small>{m.note}</small>}
              </span>
              <span className={s.node}>
                <m.icon size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className={s.capBox}>
        <div
          className={s.cap}
          ref={cap}
          onPointerUp={touch}
          role="img"
          aria-label={`${dye} ${cloth} cap${word.trim() ? `, "${word}" stitched in ${thread}` : ""}${patch === "none" ? "" : `, ${PATCH_NAMES[patch]} patch`}`}
        >
          <canvas className={s.vat} ref={vat} />
          {/* Photo: personalgraphic.com on Unsplash (photo-1691256676359-20e5c6d4bc92), cut out and split into shading maps. */}
          <div className={s.folds}>
            {CLOTHS.map((c) => (
              // biome-ignore lint/performance/noImgElement: shading map multiplied over the dye
              <img
                key={c.id}
                className={s.cloth}
                data-on={c.id === cloth}
                src={`/sections/configurator/${c.id}.webp`}
                alt=""
                draggable={false}
              />
            ))}
          </div>
          {patch !== "none" && (
            <div className={s.badge} key={patch}>
              <Patch id={patch} sewn />
            </div>
          )}
          <div className={s.sewn} data-low={patch !== "none"}>
            <canvas ref={cloths} />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path ref={loose} />
            </svg>
          </div>
        </div>
      </div>

      <Wire set={mode} label={at.title} beads={beads[mode]} value={value} onPick={pick} />

      <div className={s.aside}>
        {mode === "text" ? (
          <label className={s.write}>
            <span>Your word</span>
            <input
              value={word}
              maxLength={12}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setWord(e.target.value);
                setBought(false);
              }}
            />
          </label>
        ) : (
          <p>Or tap the cap: the next dye soaks in there.</p>
        )}
      </div>

      <div className={s.buy}>
        <output aria-label="Price">€{price}</output>
        <button type="button" onClick={() => setBought(true)} aria-live="polite">
          {bought ? "It’s in your bag" : "Buy this cap"}
        </button>
      </div>
    </div>
  );
}
