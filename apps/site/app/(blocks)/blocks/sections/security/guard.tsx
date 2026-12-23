"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { createScene, type Verdict } from "./scene";
import s from "./security.module.css";

// Addresses come from the ranges reserved for documentation.
const people = [
  ["GET /menu", "198.51.100.7"],
  ["POST /login", "203.0.113.42"],
  ["GET /orders/81", "198.51.100.90"],
  ["POST /checkout", "192.0.2.16"],
];
const bots = [
  ["POST /login", "192.0.2.201"],
  ["GET /admin", "203.0.113.9"],
  ["POST /signup", "198.51.100.233"],
];

type Line = { id: number; bad: boolean; path: string; ip: string };

export function Guard({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const attack = useRef<() => void>(() => {});
  const [last, setLast] = useState<Line>({
    id: 0,
    bad: false,
    path: people[0][0],
    ip: people[0][1],
  });
  const [note, setNote] = useState("");

  useEffect(() => {
    const cv = canvas.current;
    const sp = spot.current;
    const box = root.current;
    if (!cv || !sp || !box) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live = false;
    let id = 0;
    const said = (v: Verdict) => {
      if (!live) return;
      id++;
      const list = v.bad ? bots : people;
      const [path, ip] = v.test ? ["POST /test-bot", "192.0.2.1"] : list[id % list.length];
      setLast({ id, bad: v.bad, path, ip });
      if (v.test) setNote(`Request ${id}: test bot turned away.`);
    };
    const scene = createScene(cv, sp, said);
    scene.resize();
    // Run ahead a little so the first frame already has traffic in it.
    for (let i = 0; i < 270; i++) scene.step(1 / 60);
    scene.draw();
    live = true;

    if (still) {
      attack.current = () => said({ bad: true, test: true });
      const ro = new ResizeObserver(() => {
        scene.resize();
        scene.draw();
      });
      ro.observe(cv);
      return () => ro.disconnect();
    }

    attack.current = () => scene.send(true, true);
    let raf = 0;
    let before = 0;
    const frame = (t: number) => {
      scene.step(Math.min(0.05, (t - before) / 1000));
      before = t;
      scene.draw();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        before = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(cv);
    const ro = new ResizeObserver(scene.resize);
    ro.observe(cv);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      scene.look.x = (e.clientX - r.left) / r.width - 0.5;
      scene.look.y = (e.clientY - r.top) / r.height - 0.5;
    };
    box.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      box.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div ref={root} className={s.stage}>
      <div className={s.view} aria-hidden="true">
        <canvas ref={canvas} className={s.canvas} />
      </div>
      <div className={s.copy}>
        {children}
        <div className={s.line}>
          <p key={last.id} className={s.request} data-bad={last.bad || undefined}>
            <span className={s.path}>{last.path}</span>
            <span className={s.ip}>{last.ip}</span>
            <span className={s.verdict}>{last.bad ? "Turned away" : "Let in"}</span>
          </p>
          <button type="button" className={s.button} onClick={() => attack.current()}>
            Send a bot
          </button>
        </div>
        <p className={s.sr} role="status">
          {note}
        </p>
      </div>
      <div ref={spot} className={s.spot} aria-hidden="true" />
    </div>
  );
}
