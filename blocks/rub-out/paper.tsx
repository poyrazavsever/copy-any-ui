"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Desk, type Tool } from "./desk";
import s from "./rub-out.module.css";

const things = [
  { id: "eraser", label: "Rub out", name: "Rub out this draft with the eraser", Draw: Rubber },
  { id: "brush", label: "Sweep", name: "Sweep the crumbs off with the brush", Draw: Broom },
  { id: "pencil", label: "Next draft", name: "Next draft, written with the pencil", Draw: Pencil },
] as const;

/**
 * Pick a tool up from the desk and use it on the sheet. From the keyboard the same buttons do the whole
 * job themselves.
 */
export function Page({ drafts }: { drafts: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const ghost = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const crumbs = useRef<HTMLCanvasElement>(null);
  const desk = useRef<Desk | null>(null);
  const laid = useRef<Promise<void> | undefined>(undefined);
  const swapping = useRef(false);
  const grab = useRef<{ x: number; y: number; had: boolean; slot: boolean } | null>(null);
  const [draft, setDraft] = useState(0);
  const [round, setRound] = useState(0);
  const [held, setHeld] = useState<Tool | null>(null);
  const [ready, setReady] = useState(false);
  const last = drafts.length - 1;

  // The desk is set once, and again whenever the page gets another width.
  useEffect(() => {
    const el = root.current;
    if (!el || !text.current || !ghost.current || !ink.current || !crumbs.current) return;
    const all = (kind: string) =>
      Object.fromEntries(
        things.map(({ id }) => [id, el.querySelector(`[data-${kind}="${id}"]`)]),
      ) as Record<"eraser" | "brush" | "pencil", HTMLElement>;
    const d = new Desk(
      {
        root: el,
        text: text.current,
        ghost: ghost.current,
        ink: ink.current,
        crumbs: crumbs.current,
        things: all("thing"),
        slots: all("slot"),
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    desk.current = d;
    d.onHold = setHeld;
    d.onGone = () => {
      setDraft((v) => Math.min(last, v + 1));
      setRound((v) => v + 1);
    };
    let alive = true;
    let width = 0;
    const set = async () => {
      if (el.clientWidth === width) return;
      const first = width === 0;
      width = el.clientWidth;
      d.hold(null);
      d.resize();
      await d.lay(false);
      if (!alive) return;
      setReady(true);
      if (first) d.begin();
    };
    const watch = new ResizeObserver(set);
    watch.observe(el);
    const pause = () => (document.hidden ? d.stop() : d.wake());
    document.addEventListener("visibilitychange", pause);
    return () => {
      alive = false;
      watch.disconnect();
      document.removeEventListener("visibilitychange", pause);
      d.stop();
      desk.current = null;
    };
  }, [last]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new round writes, even the same words
  useEffect(() => {
    if (round) laid.current = desk.current?.lay(draft > 0);
  }, [round]);

  /** The used sheet is pulled off the desk and a clean one with the first draft comes in. */
  const startOver = useCallback(async () => {
    const el = page.current;
    const d = desk.current;
    if (!el || !d) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    swapping.current = true;
    d.hold(null);
    d.toss();
    const go = async (from: string, to: string, easing: string) => {
      if (!calm)
        await el.animate([{ transform: from }, { transform: to }], { duration: 480, easing })
          .finished;
    };
    await go("none", "translate(-110%, 6%) rotate(-9deg)", "cubic-bezier(.6,0,.9,.5)");
    // The new sheet is set out of sight, but in its real place: the words are measured there.
    el.style.visibility = "hidden";
    d.clear();
    flushSync(() => {
      setDraft(0);
      setRound((v) => v + 1);
    });
    await laid.current;
    el.style.visibility = "";
    await go("translate(-4%, -115%) rotate(5deg)", "none", "cubic-bezier(.15,.8,.25,1)");
    swapping.current = false;
  }, []);

  const act = (id: (typeof things)[number]["id"]) => {
    const d = desk.current;
    if (!d || d.busy || swapping.current) return;
    if (id !== "pencil") d.help(id);
    else if (draft === last) startOver();
    else d.help("eraser");
  };

  const at = (e: PointerEvent) => desk.current?.local(e.clientX, e.clientY) ?? ([0, 0] as const);

  return (
    <div
      ref={root}
      className={s.desk}
      data-ready={ready ? "" : undefined}
      data-held={held ?? undefined}
      onPointerDown={(e) => {
        const d = desk.current;
        if (!d || e.button || swapping.current) return;
        const id = (e.target as Element).closest<HTMLElement>("[data-pick]")?.dataset.pick;
        if (!id && !d.held && !(e.target as Element).closest("[data-page]")) return;
        if (id === "pencil") return;
        if (id && d.busy && d.held === id) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const tool = (id as Tool | undefined) ?? d.held ?? "eraser";
        grab.current = { x: e.clientX, y: e.clientY, had: d.held === tool, slot: Boolean(id) };
        d.hold(tool);
        d.press(...at(e));
        if (id) d.release();
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        const d = desk.current;
        if (!d) return;
        // Pulled straight from its place onto the sheet: it works as soon as it moves.
        if (g?.slot && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 10) {
          g.slot = false;
          d.press(...at(e));
        }
        if (g || e.pointerType === "mouse") d.move(...at(e));
      }}
      onPointerUp={(e) => {
        const g = grab.current;
        const d = desk.current;
        grab.current = null;
        d?.release();
        if (!g?.slot || !d) return;
        if (g.had) d.hold(null);
        else if (e.pointerType !== "mouse") d.ready();
      }}
      onPointerCancel={() => {
        grab.current = null;
        desk.current?.release();
      }}
    >
      <div ref={page} className={s.page}>
        <div className={s.sheet} data-page="">
          <ol className={s.numbers} aria-hidden="true">
            {drafts.slice(0, draft + 1).map((v, i) => (
              <li key={v} data-out={i < draft ? "" : undefined}>
                {i + 1}
              </li>
            ))}
          </ol>
          <p
            ref={text}
            className={s.text}
            data-hand={draft > 0 ? draft : undefined}
            aria-live="polite"
          >
            {drafts[draft]}
          </p>
        </div>
        <canvas ref={ghost} className={s.layer} />
        <canvas ref={ink} className={s.layer} />
      </div>
      <div className={s.tray}>
        {things.map(({ id, label, name, Draw }) => (
          <button
            key={id}
            type="button"
            className={s.slot}
            data-pick={id}
            aria-label={id === "pencil" && draft === last ? "New sheet, start over" : name}
            onClick={(e) => {
              // A pointer picks the tool up; only the pencil works by itself.
              if (id === "pencil" || e.detail === 0) act(id);
            }}
          >
            <span className={s.place} data-slot={id} aria-hidden="true">
              <Draw />
            </span>
            <span className={s.label}>
              {id === "pencil" && draft === last ? "New sheet" : label}
            </span>
          </button>
        ))}
      </div>
      <canvas ref={crumbs} className={s.layer} />
      {things.map(({ id, Draw }) => (
        <div key={id} className={s.thing} data-thing={id} aria-hidden="true">
          <Draw />
        </div>
      ))}
    </div>
  );
}

/** A block of white vinyl in a card sleeve. The rubbing end sits at 0,0. */
function Rubber() {
  return (
    <svg viewBox="-60 -60 300 220" width="300" height="220">
      <title>Eraser</title>
      <defs>
        <linearGradient id="rub-vinyl" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ebe9e6" />
        </linearGradient>
        <linearGradient id="rub-sleeve" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff6b45" />
          <stop offset=".5" stopColor="#ee5530" />
          <stop offset="1" stopColor="#e14a27" />
        </linearGradient>
        <filter id="rub-soft" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g transform="rotate(24)">
        <rect
          x="-14"
          y="-22"
          width="168"
          height="74"
          rx="16"
          fill="#0b1d18"
          opacity=".34"
          filter="url(#rub-soft)"
          className={s.shade}
        />
        <path
          d="M-6-34H142q10 0 10 10V34q0 14-12 14H-2Q-24 48-24 26V-14Q-24-34-6-34Z"
          fill="#cfcbc8"
        />
        <path d="M34-34H138V48H34Z" fill="#b8391a" />
        <path
          d="M-4-38H142q10 0 10 10V24q0 10-10 10H-2Q-24 34-24 12V-18Q-24-38-4-38Z"
          fill="url(#rub-vinyl)"
        />
        <path d="M-24-6Q-26 34-2 34H20Q-8 30-13 6-16-10-24-6Z" fill="#84848c" opacity=".3" />
        <path d="M34-39.5H138V35.5H34Z" fill="url(#rub-sleeve)" />
        <path d="M34-39.5H138V-36H34Z" fill="#fff" opacity=".28" />
        <path d="M31-38v72" stroke="#5d5662" strokeWidth="5" opacity=".12" />
        <path d="M128-39.5V35.5" stroke="#fff3ea" strokeWidth="3" />
        <text x="50" y="8" className={s.brand}>
          softly
        </text>
      </g>
    </svg>
  );
}

const hairs = Array.from({ length: 34 }, (_, i) => {
  const f = i / 33;
  const x = -70 + f * 140;
  return `M${(-26 + f * 52).toFixed(1)}-62Q${(x * 0.7).toFixed(1)}-24 ${x.toFixed(1)} ${(18 - (2 * f - 1) ** 2 * 10 + ((i * 7) % 5)).toFixed(1)}`;
}).join("");

/** A soft desk brush. The tips of its hair sit at 0,0. */
function Broom() {
  return (
    <svg viewBox="-110 -260 300 310" width="300" height="310">
      <title>Brush</title>
      <defs>
        <linearGradient id="rub-wood" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ff7a55" />
          <stop offset=".4" stopColor="#ee5530" />
          <stop offset="1" stopColor="#c23f1e" />
        </linearGradient>
        <linearGradient id="rub-hair" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8b7f78" />
          <stop offset="1" stopColor="#e6dcd0" />
        </linearGradient>
        <filter id="rub-soft2" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <g transform="rotate(28)">
        <ellipse
          cx="8"
          cy="8"
          rx="66"
          ry="20"
          fill="#0b1d18"
          opacity=".3"
          filter="url(#rub-soft2)"
        />
        <path d="M-26-64Q-52-24-70 14 0 38 70 14 52-24 26-64Z" fill="url(#rub-hair)" />
        <path d={hairs} fill="none" stroke="#6d625c" strokeWidth="1.3" opacity=".55" />
        <path d="M-29-88H29V-60Q0-52-29-60Z" fill="#c9c6c4" />
        <path d="M-29-80H29M-29-70H29" stroke="#96928f" strokeWidth="1.5" />
        <path d="M-18-88H-6V-62" fill="none" stroke="#fff" strokeWidth="6" opacity=".5" />
        <path
          d="M-29-88Q-27-116-13-132-9-190-10-226-10-240 0-240T10-226Q9-190 13-132 27-116 29-88Z"
          fill="url(#rub-wood)"
        />
        <circle cx="0" cy="-226" r="3.5" fill="#8e2a10" />
      </g>
    </svg>
  );
}

/** The pencil that writes the next draft. Its point sits at 0,0. */
function Pencil() {
  return (
    <svg viewBox="-10 -240 170 250" width="170" height="250">
      <title>Pencil</title>
      <path d="M8 0L118-190" stroke="#0b1d18" strokeWidth="15" opacity=".22" />
      <g transform="rotate(31)">
        <path d="M0 0L-8.5-30H8.5Z" fill="#ecd3b0" />
        <path d="M0 0L-2.6-9.5H2.6Z" fill="#33363f" />
        <path d="M-8.5-30L-6-34-3-29 0-34 3-29 6-34 8.5-30V-206H-8.5Z" fill="#d99a1f" />
        <path d="M-3-29L0-34 3-29V-206H-3Z" fill="#f7c64a" />
        <path d="M-8.5-206H8.5V-222H-8.5Z" fill="#c9c6c4" />
        <path d="M-8.5-222H8.5V-230Q8.5-236 0-236T-8.5-230Z" fill="#ee5530" />
      </g>
    </svg>
  );
}
