"use client";

import { RotateCcw, RotateCw } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./dash-house.module.css";
import { BULBS, PLAN, type RoomId } from "./house";
import { HouseModel, type Look, outlineOf } from "./model";
import { degrees, type Room } from "./rooms";

const HOME_TURN = 0.62;
const HOME_RISE = 0.76;
const TAU = Math.PI * 2;

/** What the picture should show; the loop below eases towards it. */
interface Goal {
  rooms: Room[];
  selected: RoomId;
  hover: RoomId | null;
}

interface Hand {
  turn: number;
  rise: number;
}

function readAccent(el: Element): [number, number, number] {
  const hex = getComputedStyle(el).getPropertyValue("--sec-accent").trim().slice(1);
  const v = Number.parseInt(hex, 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export function Stage({
  rooms,
  selected,
  onSelect,
}: {
  rooms: Room[];
  selected: RoomId;
  onSelect: (id: RoomId) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const goal = useRef<Goal>({ rooms, selected, hover: null });
  const engine = useRef<{
    wake: () => void;
    push: (by: Hand) => void;
    pick: (x: number, y: number) => RoomId | null;
    hold: (held: boolean) => void;
  } | null>(null);
  const [hover, setHover] = useState<RoomId | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    goal.current = { rooms, selected, hover };
    engine.current?.wake();
  }, [rooms, selected, hover]);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const canvas = document.createElement("canvas");
    box.prepend(canvas);
    const model = HouseModel.create(canvas);
    if (!model) {
      canvas.remove();
      setFailed(true);
      return;
    }
    const accent = readAccent(box);
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const calm = still.matches;
    const look: Look = {
      turn: calm ? HOME_TURN : HOME_TURN - 0.7,
      rise: calm ? HOME_RISE : HOME_RISE + 0.16,
      focus: [5.2, -1, 5.3],
      distance: 54,
      bulbs: BULBS.map(() => 0),
      heat: {},
      outline: outlineOf(goal.current.selected),
      hover: null,
      time: 0,
    };
    // Where the hand has turned the house to, and how fast it still spins.
    const aim: Hand = { turn: HOME_TURN, rise: HOME_RISE };
    const spin: Hand = { turn: 0, rise: 0 };
    let held = false;
    let visible = true;
    let frame = 0;
    let before = 0;
    let age = 0;

    const tick = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, before ? (now - before) / 1000 : 0.016);
      before = now;
      age += dt;
      const { rooms: all, selected: chosen, hover: over } = goal.current;
      const jump = still.matches;
      let rest = 0;
      /** Moves a value towards its goal; `rate` is how much of the way it covers per second. */
      const ease = (from: number, to: number, rate: number) => {
        const next = jump ? to : from + (to - from) * (1 - Math.exp(-rate * dt));
        if (Math.abs(to - next) < 0.0004) return to;
        rest = Math.max(rest, Math.abs(to - next));
        return next;
      };

      if (!held && !jump) {
        aim.turn += spin.turn * dt;
        aim.rise += spin.rise * dt;
        spin.turn *= Math.exp(-3.4 * dt);
        spin.rise *= Math.exp(-6 * dt);
        if (Math.abs(spin.turn) < 0.004) spin.turn = 0;
        if (Math.abs(spin.rise) < 0.004) spin.rise = 0;
        rest = Math.max(rest, Math.abs(spin.turn), Math.abs(spin.rise));
      }
      aim.rise = Math.min(1.25, Math.max(0.5, aim.rise));
      const follow = age < 1.8 ? 2.6 : 18;
      look.turn = ease(look.turn, aim.turn, follow);
      look.rise = ease(look.rise, aim.rise, follow);

      const [x0, z0, x1, z1] = PLAN[chosen];
      const lean = chosen === "garden" ? 0 : 0.07;
      look.focus = [
        ease(look.focus[0], 5.2 + ((x0 + x1) / 2 - 5.2) * lean, 4),
        ease(look.focus[1], -1, 4),
        ease(look.focus[2], 5.3 + ((z0 + z1) / 2 - 5.3) * lean, 4),
      ];
      const aspect = canvas.width / Math.max(1, canvas.height);
      const fit = Math.max(61 / aspect, 45.5);
      look.distance = ease(look.distance, chosen === "garden" ? fit : fit * 0.98, 4);
      const ring = outlineOf(chosen);
      look.outline = look.outline.map((v, i) => ease(v, ring[i], 11));

      look.bulbs = BULBS.map((bulb, i) => {
        const lamp = all.find((r) => r.id === bulb.room)?.lamps.find((l) => l.id === bulb.id);
        // On arrival the lamps come on one after another.
        const lit = jump || age > 0.35 + i * 0.09;
        const to = lamp?.on && lit ? lamp.level / 100 : 0;
        return ease(look.bulbs[i], to, to > look.bulbs[i] ? 9 : 6.5);
      });

      let working = false;
      for (const room of all) {
        if (room.target === null) continue;
        const was = look.heat[room.id] ?? { warmth: 0, work: 0 };
        const gap = room.target - room.now;
        const work = Math.min(1, Math.max(0, gap * 0.7));
        if (work > 0) working = true;
        look.heat[room.id] = {
          warmth: ease(was.warmth, Math.max(-1, Math.min(1, (room.now - 20) / 4.5)), 2.2),
          work: ease(was.work, work, 2.2),
        };
      }
      if (over !== null || look.hover) {
        const room = over ?? look.hover?.room ?? chosen;
        const from = look.hover?.room === room ? look.hover.strength : 0;
        const strength = ease(from, over && over !== chosen ? 1 : 0, 14);
        look.hover = strength > 0 || over ? { room, strength } : null;
      }
      if (!jump) look.time += dt;

      model.draw(look, accent);
      const busy = held || rest > 0 || age < 2 || (working && !jump);
      if (busy && visible) frame = requestAnimationFrame(tick);
      else before = 0;
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      const ratio = Math.min(1.75, window.devicePixelRatio || 1);
      canvas.width = Math.round(box.clientWidth * ratio);
      canvas.height = Math.round(box.clientHeight * ratio);
      // Drawing right away keeps the picture from blinking while the window is resized.
      if (before || age) model.draw(look, accent);
      wake();
    });
    size.observe(box);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    sight.observe(box);
    still.addEventListener("change", wake);

    engine.current = {
      wake,
      push: (by) => {
        aim.turn += by.turn;
        aim.rise += by.rise;
        wake();
      },
      pick: (x, y) => model.pick(look, x, y),
      hold: (on) => {
        held = on;
        if (on) {
          spin.turn = 0;
          spin.rise = 0;
        }
        wake();
      },
    };

    // Dragging: the house follows the hand and coasts when let go.
    let last: { x: number; y: number; at: number } | null = null;
    let moved = 0;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      last = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      moved = 0;
    };
    const point = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) {
        if (e.pointerType !== "mouse") return;
        setHover(e.target === canvas ? model.pick(look, x / r.width, y / r.height) : null);
        if (tip.current) tip.current.style.transform = `translate(${x + 16}px, ${y + 18}px)`;
        return;
      }
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 5) return;
      if (!held) {
        held = true;
        box.setPointerCapture(e.pointerId);
        box.dataset.held = "true";
        setHover(null);
        engine.current?.hold(true);
      }
      const touch = e.pointerType === "touch";
      const turn = (-dx / r.width) * 4.4;
      const rise = touch ? 0 : (dy / r.height) * 1.6;
      const dt = Math.max(0.008, (e.timeStamp - last.at) / 1000);
      spin.turn += (turn / dt - spin.turn) * 0.35;
      spin.rise += (rise / dt - spin.rise) * 0.35;
      aim.turn += turn;
      aim.rise += rise;
      last = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      wake();
    };
    const up = (e: PointerEvent) => {
      if (!last) return;
      if (held) {
        // A hand that rested before letting go gives no push.
        if (e.timeStamp - last.at > 80 || still.matches) {
          spin.turn = 0;
          spin.rise = 0;
        }
        spin.turn = Math.max(-5, Math.min(5, spin.turn));
        spin.rise = Math.max(-2, Math.min(2, spin.rise));
      } else if (e.type === "pointerup" && e.target === canvas) {
        const r = box.getBoundingClientRect();
        const room = model.pick(
          look,
          (e.clientX - r.left) / r.width,
          (e.clientY - r.top) / r.height,
        );
        if (room) box.dispatchEvent(new CustomEvent("room", { detail: room }));
      }
      last = null;
      held = false;
      delete box.dataset.held;
      wake();
    };
    const leave = () => setHover(null);
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", point);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", leave);

    return () => {
      size.disconnect();
      sight.disconnect();
      still.removeEventListener("change", wake);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", point);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      engine.current = null;
      model.dispose();
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const choose = (e: Event) => onSelect((e as CustomEvent<RoomId>).detail);
    box.addEventListener("room", choose);
    return () => box.removeEventListener("room", choose);
  }, [onSelect]);

  const keys = (e: KeyboardEvent) => {
    const step: Record<string, Hand> = {
      ArrowLeft: { turn: 0.26, rise: 0 },
      ArrowRight: { turn: -0.26, rise: 0 },
      ArrowUp: { turn: 0, rise: 0.12 },
      ArrowDown: { turn: 0, rise: -0.12 },
    };
    const by = step[e.key];
    if (!by) return;
    e.preventDefault();
    engine.current?.push(by);
  };

  const over = rooms.find((r) => r.id === hover);
  return (
    <div className={s.stage}>
      {/* biome-ignore lint/a11y/useSemanticElements: a 3D view that takes arrow keys has no element */}
      <div
        ref={host}
        className={s.model}
        role="group"
        aria-label="Model of the house. Turn it with the arrow keys; choose a room in the list below."
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys turn the model
        tabIndex={failed ? -1 : 0}
        data-over={hover ?? undefined}
        onKeyDown={keys}
      >
        {failed && (
          <p className={s.failed}>
            This browser cannot draw the model. Every room still works from the list.
          </p>
        )}
        <div ref={tip} className={s.tip} data-on={over ? true : undefined} aria-hidden="true">
          {over && (
            <>
              {over.name} <span>{degrees(over.now)}°</span>
            </>
          )}
        </div>
      </div>
      {!failed && (
        <div className={s.turns}>
          <button
            type="button"
            aria-label="Turn the house left"
            onClick={() => engine.current?.push({ turn: TAU / 8, rise: 0 })}
          >
            <RotateCw size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Turn the house right"
            onClick={() => engine.current?.push({ turn: -TAU / 8, rise: 0 })}
          >
            <RotateCcw size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
