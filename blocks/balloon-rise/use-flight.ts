"use client";

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import {
  CEILING,
  direction,
  type Flight,
  fly,
  layerAt,
  newFlight,
  pilot,
  START,
  toMeadow,
  winds,
} from "./flight";
import { riverAt } from "./land";
import { meadowOnScreen, Scene, type Shot } from "./scene";

/** After this many seconds without a hand on it, a hanging balloon stops moving. */
const PATIENCE = 40;
const STEP = 1 / 120;

export type Place = "air" | "meadow" | "river" | "field";

type Parts = {
  stage: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  onMeadow: () => void;
};

/** Runs the flight and writes height, wind and way straight into the page. */
export function useFlight({ stage, canvas, onMeadow }: Parts) {
  const [place, setPlace] = useState<Place>("air");
  const [layer, setLayer] = useState(0);
  const [guided, setGuided] = useState(false);
  const flight = useRef<Flight>(newFlight());
  const hands = useRef({ burn: false, pilot: false });
  const wake = useRef(() => {});
  const landed = useRef(onMeadow);
  landed.current = onMeadow;

  const burn = useCallback((on: boolean) => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (on && calm) {
      // Without motion every press is one layer higher, and after the last one the grass again.
      const f = flight.current;
      const next = winds.findIndex((w) => w.from > f.height);
      f.height = f.phase === "down" ? START : next < 0 ? START : winds[next].from + 90;
      f.phase = "hang";
      setPlace("air");
    } else {
      hands.current.burn = on;
      if (on) {
        hands.current.pilot = false;
        setGuided(false);
      }
    }
    wake.current();
  }, []);

  const guide = useCallback(() => {
    const f = flight.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const way = toMeadow(f);
      Object.assign(f, { x: f.x + way.x, z: f.z + way.z, height: 0, phase: "down" });
      setPlace("meadow");
      landed.current();
    } else {
      f.back = false;
      hands.current.pilot = true;
      setGuided(true);
      setPlace("air");
      if (f.phase === "hang") f.phase = "fly";
    }
    wake.current();
  }, []);

  useEffect(() => {
    const root = stage.current;
    const sheet = canvas.current;
    if (!root || !sheet) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const find = (name: string) => root.querySelector<HTMLElement>(`[data-hud="${name}"]`);
    const [height, way, pin] = [find("height"), find("way"), find("pin")];
    const f = flight.current;
    let scene: Scene | null = null;
    let live = false;
    let closed = false;
    let seen = true;
    let frame = 0;
    let before = 0;
    let quiet = 0;
    let rest = 0;
    let time = 3;
    let turn = 0.2;
    let lean = 0;
    let shown = -1;
    let think = 0;
    let fire = false;
    const write = (el: HTMLElement | null, text: string) => {
      if (el && el.textContent !== text) el.textContent = text;
    };

    const show = (gap: number) => {
      const level = layerAt(f.height);
      if (level !== shown) {
        shown = level;
        setLayer(level);
      }
      write(height, `${Math.round(f.height)} m`);
      const to = toMeadow(f);
      write(
        way,
        to.over
          ? f.phase === "down"
            ? "You are in it"
            : "Right below you"
          : `${(to.far / 1000).toFixed(1)} km, ${direction(to)}`,
      );
      root.style.setProperty("--height", (f.height / CEILING).toFixed(4));
      root.style.setProperty("--flame", f.flame.toFixed(3));
      root.style.setProperty("--sway", (Math.sin(time * 0.7) * 1.2).toFixed(3));
      root.dataset.view =
        f.phase === "down" ? "meadow" : f.height > 670 ? "high" : f.height > 320 ? "middle" : "low";
      if (!live || !scene) return;
      const shot: Shot = { ...f, time, turn, lean };
      scene.draw(shot);
      if (pin) {
        const at =
          f.phase === "down" ? null : meadowOnScreen(sheet.clientWidth, sheet.clientHeight, shot);
        pin.style.opacity = at ? "1" : "0";
        if (at) pin.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`;
      }
      if (gap && !scene.pace(gap)) {
        scene.close();
        scene = null;
        live = false;
        root.removeAttribute("data-live");
      }
    };

    const tick = (now: number) => {
      frame = 0;
      if (closed || !seen || document.hidden) return;
      const gap = before ? now - before : 16;
      before = now;
      const dt = Math.min(0.05, gap / 1000);
      const moving = f.phase === "fly" || hands.current.burn;
      quiet = moving ? 0 : quiet + dt;
      const flow = quiet > PATIENCE ? Math.max(0, 1 - (quiet - PATIENCE) / 3) : 1;
      time += dt * flow;
      // With the pilot the dull stretches pass a little faster.
      rest += dt * flow * (hands.current.pilot ? 1.7 : 1);
      for (; rest >= STEP; rest -= STEP) {
        const { pilot: guidedNow, burn: held } = hands.current;
        if (guidedNow && ++think % 14 === 0) fire = pilot(f);
        if (fly(f, guidedNow ? fire : held, STEP)) {
          hands.current = { burn: false, pilot: false };
          setGuided(false);
          const over = toMeadow(f).over;
          const bank = Math.abs(f.x - riverAt(f.z)) % 8192;
          setPlace(over ? "meadow" : Math.min(bank, 8192 - bank) < 44 ? "river" : "field");
          if (over) setTimeout(() => !closed && landed.current(), 700);
        }
      }
      if (f.phase === "fly" && f.height > 6) setPlace("air");
      turn += dt * flow * (f.phase === "down" ? 0 : 0.035);
      lean +=
        (Math.sin(time * 0.7) * 0.012 * (f.phase === "down" ? 0.3 : 1) - lean) *
        Math.min(1, dt * 2);
      show(gap);
      if (flow > 0) frame = requestAnimationFrame(tick);
    };

    wake.current = () => {
      quiet = 0;
      if (calm) return show(0);
      if (frame || closed || !seen || document.hidden) return;
      before = 0;
      frame = requestAnimationFrame(tick);
    };
    const stir = () => wake.current();
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) stir();
      else hands.current.burn = false;
    });
    sight.observe(root);
    const size = new ResizeObserver(stir);
    size.observe(root);
    const lost = (e: Event) => {
      e.preventDefault();
      live = false;
      scene = null;
      root.removeAttribute("data-live");
    };
    const letGo = () => {
      hands.current.burn = false;
    };
    sheet.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", stir);
    root.addEventListener("pointermove", stir, { passive: true });
    addEventListener("blur", letGo);

    try {
      scene = new Scene(sheet);
    } catch {
      scene = null;
    }
    stir();
    scene?.ready().then((ok) => {
      if (closed || !ok) return;
      live = true;
      show(0);
      root.setAttribute("data-live", "");
      stir();
    });
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      sight.disconnect();
      size.disconnect();
      sheet.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", stir);
      root.removeEventListener("pointermove", stir);
      removeEventListener("blur", letGo);
      root.removeAttribute("data-live");
      scene?.close();
    };
  }, [stage, canvas]);

  return { place, layer, guided, burn, guide };
}
