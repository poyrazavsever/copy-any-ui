"use client";

import { ArrowUp } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Space } from "./space";
import s from "./word-room.module.css";

// Read each room left wall, ceiling, right wall, floor.
const ROOMS = [
  ["WORDS", "TAKE", "UP", "ROOM"],
  ["SO", "CHOOSE", "THEM", "WELL"],
  ["LEAVE", "SOME", "WALLS", "BARE"],
  ["THEN", "OPEN", "THE", "DOOR"],
];
const sentence = (i: number) => {
  const t = ROOMS[i].join(" ").toLowerCase();
  return `${t[0].toUpperCase()}${t.slice(1)}.`;
};
const LOOK = { yaw: 0.17, pitch: 0.12 };

export function Rooms() {
  const [room, setRoom] = useState(0);
  const [plain, setPlain] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const move = useRef<(by: number) => boolean>(() => false);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const css = getComputedStyle(cv);
    let space: Space;
    try {
      space = new Space(
        cv,
        css.getPropertyValue("--sec-fg").trim(),
        css.getPropertyValue("--sec-bg").trim(),
      );
    } catch {
      setPlain(true);
      return;
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const view = { at: 0, yaw: 0, pitch: 0, roll: 0 };
    const speed = { yaw: 0, pitch: 0 };
    const want = { yaw: 0, pitch: 0 };
    let walk: { from: number; to: number; t: number } | null = null;
    let goal = 0;
    let frame = 0;
    let last = 0;
    let gone = false;

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      // A heavy head: the look is pulled by a spring and arrives a little late.
      for (const k of ["yaw", "pitch"] as const) {
        speed[k] += ((want[k] - view[k]) * 34 - speed[k] * 10.4) * dt;
        view[k] += speed[k] * dt;
      }
      let step = 0;
      if (walk) {
        walk.t = Math.min(1, walk.t + dt / (1.35 + 0.35 * (Math.abs(walk.to - walk.from) - 1)));
        const t = walk.t;
        const e = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
        view.at = walk.from + (walk.to - walk.from) * e;
        step = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 4);
        if (t === 1) walk = null;
      }
      view.roll = -speed.yaw * 0.035 + step * 0.006;
      space.draw({ ...view, pitch: view.pitch + step * 0.008 });
      const still =
        !walk &&
        Math.abs(speed.yaw) + Math.abs(speed.pitch) < 0.0004 &&
        Math.abs(want.yaw - view.yaw) + Math.abs(want.pitch - view.pitch) < 0.0006;
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || gone) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    move.current = (by) => {
      // One step may be waiting while another is walked, never a queue of them.
      if (walk && walk.t < 0.45) return false;
      goal += by;
      setRoom(((goal % 4) + 4) % 4);
      if (calm.matches) {
        view.at = goal;
        space.draw(view);
        return true;
      }
      walk = { from: view.at, to: goal, t: 0 };
      wake();
      return true;
    };

    const size = new ResizeObserver(() => {
      space.resize(cv.clientWidth, cv.clientHeight, devicePixelRatio);
      space.draw(view);
    });
    const family = css.fontFamily;
    document.fonts.load(`400 80px ${family}`, "ROOM").then(() => {
      if (gone) return;
      space.setWords(ROOMS, family);
      size.observe(cv);
    });

    // Mouse looks by position; a finger drags the room.
    let hold: { x: number; y: number; yaw: number; pitch: number; far: number } | null = null;
    const aim = (yaw: number, pitch: number) => {
      if (calm.matches) return;
      want.yaw = Math.max(-1, Math.min(1, yaw)) * LOOK.yaw;
      want.pitch = Math.max(-1, Math.min(1, pitch)) * LOOK.pitch;
      wake();
    };
    const down = (e: PointerEvent) => {
      hold = { x: e.clientX, y: e.clientY, yaw: want.yaw, pitch: want.pitch, far: 0 };
    };
    const over = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      if (e.pointerType === "mouse") {
        aim(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
      } else if (hold) {
        const dx = e.clientX - hold.x;
        const dy = e.clientY - hold.y;
        hold.far = Math.max(hold.far, Math.hypot(dx, dy));
        aim(
          hold.yaw / LOOK.yaw - (dx / b.width) * 2.6,
          hold.pitch / LOOK.pitch + (dy / b.height) * 2.6,
        );
      }
    };
    const up = () => {
      if (hold && hold.far < 10) move.current(1);
      hold = null;
    };
    const cancel = () => {
      hold = null;
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType === "mouse") aim(0, 0);
    };

    // The wheel walks from the first room to the last one, then the page scrolls on as usual.
    let pull = 0;
    let quiet = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const way = Math.sign(e.deltaY);
      const next = goal + way;
      if ((next < 0 || next > 3) && !walk) return;
      e.preventDefault();
      if (next < 0 || next > 3) return;
      if (e.timeStamp - quiet > 160) pull = 0;
      quiet = e.timeStamp;
      pull += e.deltaY;
      if (Math.abs(pull) > 60 && !walk) {
        move.current(way);
        pull = 0;
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const b = cv.getBoundingClientRect();
      if (b.bottom < innerHeight * 0.4 || b.top > innerHeight * 0.6) return;
      if (e.key === "ArrowUp") move.current(1);
      else if (e.key === "ArrowDown") move.current(-1);
      else if (e.key === "ArrowLeft") aim(want.yaw / LOOK.yaw - 0.5, want.pitch / LOOK.pitch);
      else if (e.key === "ArrowRight") aim(want.yaw / LOOK.yaw + 0.5, want.pitch / LOOK.pitch);
      else return;
      e.preventDefault();
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", over);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", cancel);
    cv.addEventListener("pointerleave", out);
    cv.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", over);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", cancel);
      cv.removeEventListener("pointerleave", out);
      cv.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, []);

  const next = useCallback(() => {
    if (!move.current(1) && plain) setRoom((r) => (r + 1) % 4);
  }, [plain]);

  return (
    <section className={s.hero} aria-labelledby="room-title">
      <header className={s.bar}>
        <a href="#room-title" className={s.brand}>
          Loudroom
        </a>
        <h1 id="room-title">Four rooms of words you can walk through</h1>
        <p className={s.when}>4 to 28 March, Dock 9</p>
        <a href="#visit" className={s.visit}>
          Book a visit
        </a>
        <button type="button" className={s.walk} onClick={next}>
          Next room
          <ArrowUp aria-hidden="true" />
        </button>
      </header>
      <p className={s.hidden} aria-live="polite">
        Room {room + 1} of 4. {sentence(room)}
      </p>
      {plain ? (
        <p className={s.plain} aria-hidden="true">
          {ROOMS[room].map((w) => (
            <span key={w}>{w}</span>
          ))}
        </p>
      ) : (
        <canvas
          ref={canvas}
          className={s.room}
          role="img"
          aria-label="A black and white room with a word on every wall. Through the far wall you see the next one."
        />
      )}
    </section>
  );
}
