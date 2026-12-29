"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import s from "./accountant-local.module.css";
import { FOLDERS, type FolderId, money, RECEIPTS } from "./books";
import { Shoebox } from "./shoebox";

const FLIGHT = 1250;
const GAP = 105;
const LENGTH = FLIGHT + GAP * (RECEIPTS.length - 1);
/** Share of a flight after which a paper is out of the box, and when it starts to drop into its folder. */
const OUT = 0.3;
const DROP = 0.74;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const softStop = (v: number) => 1 - (1 - clamp(v)) ** 3;

type Path = { x: number; rise: number; hover: number; y: number };

const inFolder = (id: FolderId) => RECEIPTS.filter((r) => r.folder === id);
/** The front paper leaves first. */
const startOf = (index: number) => (RECEIPTS.length - 1 - index) * GAP;

export function Sorter() {
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const papers = useRef<(HTMLLIElement | null)[]>([]);
  const run = useRef({ clock: 0, way: 0, last: 0, frame: 0, touched: false });
  const paths = useRef<Path[]>([]);
  const [filed, setFiled] = useState<string[]>([]);
  const [sorted, setSorted] = useState(false);
  const [open, setOpen] = useState<FolderId>("ask");

  const measure = useCallback(() => {
    const root = stage.current;
    if (!root) return;
    const place = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let at: HTMLElement | null = el;
      while (at && at !== root) {
        x += at.offsetLeft;
        y += at.offsetTop;
        at = at.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };
    const rim = root.querySelector<HTMLElement>(`.${s.boxFront}`);
    if (!rim) return;
    const rimY = place(rim).y;
    paths.current = RECEIPTS.map((r, i) => {
      const paper = papers.current[i];
      const folder = root.querySelector<HTMLElement>(`[data-folder="${r.folder}"]`);
      const front = folder?.querySelector<HTMLElement>(`.${s.folderFront}`);
      if (!paper || !folder || !front) return { x: 0, rise: 0, hover: 0, y: 0 };
      const home = place(paper);
      const goal = place(folder);
      const edge = place(front).y;
      const mates = inFolder(r.folder);
      const n = mates.indexOf(r);
      const room = folder.offsetWidth - paper.offsetWidth;
      const across = mates.length > 1 ? n / (mates.length - 1) : 0.5;
      const peek = edge - goal.y;
      // Narrow folders stack their papers so every name shows; wide ones lay them side by side.
      const down =
        room > paper.offsetWidth
          ? peek * (0.12 + 0.1 * (n % 2))
          : peek - 58 - (mates.length - 1 - n) * 40;
      return {
        x: goal.x + room * (0.1 + across * 0.8) - home.x,
        rise: rimY - paper.offsetHeight - 14 - home.y,
        hover: edge - paper.offsetHeight - 10 - home.y,
        y: goal.y + down - home.y,
      };
    });
  }, []);

  const paint = useCallback(() => {
    const done: string[] = [];
    RECEIPTS.forEach((r, i) => {
      const el = papers.current[i];
      const to = paths.current[i];
      if (!el || !to) return;
      const p = clamp((run.current.clock - startOf(i)) / FLIGHT);
      const n = inFolder(r.folder).indexOf(r);
      const x = to.x * smooth((p - 0.16) / 0.6);
      const y =
        to.rise * softStop(p / (OUT + 0.02)) +
        (to.hover - to.rise) * smooth((p - OUT) / (DROP - OUT)) +
        (to.y - to.hover) * softStop((p - DROP) / (1 - DROP));
      const end = (n - 1) * 3;
      const swing = Math.sin(Math.PI * clamp((p - 0.16) / 0.6)) * 9;
      const turn = r.turn + (end - r.turn) * smooth(p / 0.8) + swing;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg)`;
      const layer = FOLDERS.findIndex((f) => f.id === r.folder) * 10 + 12 + n;
      el.style.zIndex = String(p < OUT ? 2 : p < DROP ? 90 : layer);
      if (p > 0.9) done.push(r.id);
    });
    setFiled((old) => (old.length === done.length ? old : done));
  }, []);

  const go = useCallback(
    (way: 1 | -1) => {
      const now = run.current;
      now.way = way;
      setSorted(way === 1);
      measure();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        now.clock = way === 1 ? LENGTH : 0;
        paint();
        return;
      }
      if (now.frame) return;
      now.last = performance.now();
      const step = (time: number) => {
        const dt = Math.min(time - now.last, 40);
        now.last = time;
        now.clock = Math.min(LENGTH, Math.max(0, now.clock + dt * (now.way === 1 ? 1 : -1.7)));
        paint();
        const over = now.way === 1 ? now.clock >= LENGTH : now.clock <= 0;
        now.frame = over ? 0 : requestAnimationFrame(step);
      };
      now.frame = requestAnimationFrame(step);
    },
    [measure, paint],
  );

  useEffect(() => {
    const now = run.current;
    const root = stage.current;
    const start = box.current;
    if (!root || !start) return;
    const size = new ResizeObserver(() => {
      measure();
      if (now.clock > 0) paint();
    });
    size.observe(root);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!now.touched) go(1);
      },
      { threshold: 0.8 },
    );
    seen.observe(start);
    return () => {
      size.disconnect();
      seen.disconnect();
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [go, measure, paint]);

  const inside = inFolder(open);
  const openName = FOLDERS.find((f) => f.id === open)?.name;

  return (
    <section className={s.sort} aria-labelledby="sort-title">
      <div className={s.sortHead}>
        <h2 id="sort-title">A messy pile is a fine start</h2>
        <div>
          <p>
            This is one month from a corner shop: 15 receipts, £1,358.00. We sort yours the same
            way, and ask only about the ones nobody could guess.
          </p>
          <button
            type="button"
            className={s.button}
            onClick={() => {
              run.current.touched = true;
              go(sorted ? -1 : 1);
            }}
          >
            {sorted ? "Tip them back in" : "Sort the pile"}
          </button>
        </div>
      </div>

      <div className={s.stage} ref={stage}>
        <Shoebox className={s.sortBox} ref={box}>
          <ul className={s.pile} aria-hidden="true">
            {RECEIPTS.map((r, i) => (
              <li
                key={r.id}
                ref={(el) => {
                  papers.current[i] = el;
                }}
                style={
                  {
                    "--x": `${r.x}%`,
                    "--up": `${r.up}rem`,
                    "--turn": `${r.turn}deg`,
                  } as CSSProperties
                }
              >
                <span>{r.from}</span>
                <b>{money(r.amount)}</b>
                <i />
              </li>
            ))}
          </ul>
        </Shoebox>

        <ul className={s.folders}>
          {FOLDERS.map((f, i) => {
            const here = inFolder(f.id).filter((r) => filed.includes(r.id));
            const sum = here.reduce((total, r) => total + r.amount, 0);
            return (
              <li key={f.id} data-folder={f.id}>
                <span className={s.folderBack} style={{ zIndex: i * 10 + 10 }} aria-hidden="true" />
                <button
                  type="button"
                  className={s.folderFront}
                  style={{ zIndex: i * 10 + 18 }}
                  aria-pressed={open === f.id}
                  onClick={() => {
                    setOpen(f.id);
                    panel.current?.scrollIntoView({ block: "nearest" });
                  }}
                >
                  <strong>{f.name}</strong>
                  <span>{here.length ? money(sum) : "Empty"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.contents} ref={panel} aria-live="polite">
        <h3>{openName}</h3>
        <ul>
          {inside.map((r) => (
            <li key={r.id}>
              <span>{r.note ?? r.from}</span>
              <b>{money(r.amount)}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
