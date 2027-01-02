"use client";

import { Anchor, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Boat, paintBoat } from "./boat";
import { drawBoat } from "./rig";
import styles from "./sailing-hero.module.css";

const start = 0.66;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** The sea and the boat. The pointer is the wind: she leans away from it and her sails fill. */
export function Scene() {
  const scene = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const boat = useRef<SVGSVGElement>(null);
  const [anchored, setAnchored] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    const box = scene.current;
    const lane = track.current;
    const svg = boat.current;
    if (!box || !lane || !svg) return;
    const hero = box.parentElement ?? box;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let last = 0;
    let clock = 0;
    let onScreen = true;
    let place = start; // share of the width
    let wind = 0.6;
    let windSpeed = 0;
    let heel = 15;
    let heelSpeed = 0;
    let pointer: number | undefined; // share of the width
    let felt = 0; // when the pointer last moved

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000 || 0);
      last = now;
      clock += dt;
      if (now - felt > 5000) pointer = undefined;

      // a light breeze from the left, or the pointer
      let blow = 0.6 + 0.16 * Math.sin(clock * 0.5) + 0.08 * Math.sin(clock * 1.3);
      if (pointer !== undefined) blow = clamp((place - pointer) / 0.3, -1, 1);

      windSpeed += ((blow - wind) * 16 - windSpeed * 7) * dt;
      wind += windSpeed * dt;
      const lean = wind * 25 + 1.1 * Math.sin(clock * 1.1);
      heelSpeed += ((lean - heel) * 9 - heelSpeed * 3.4) * dt;
      heel += heelSpeed * dt;

      const width = box.clientWidth;
      if (!stopped.current) place += ((9 + 15 * Math.abs(wind)) * dt) / Math.max(width, 600);
      const half = svg.clientWidth / 2 / width;
      if (place > 1 + half) place = -half;

      const slack = Math.max(0, 1 - Math.abs(wind) * 3.5);
      const bob = 1.6 * Math.sin(clock * 1.25);
      paintBoat(svg, drawBoat(wind, heel, slack * Math.sin(clock * 15)));
      lane.style.transform = `translate3d(${(place * 100).toFixed(3)}%, ${bob.toFixed(2)}px, 0)`;

      // nobody here for a while: let the page rest, with the boat in view
      const resting = now - felt > 90000 && place > 0.2 && place < 0.85;
      frame = resting ? 0 : requestAnimationFrame(tick);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (calm.matches || !onScreen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const feel = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      pointer = (e.clientX - r.left) / r.width;
      felt = performance.now();
      if (!frame) update();
    };

    felt = performance.now();
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    seen.observe(box);
    hero.addEventListener("pointermove", feel, { passive: true });
    hero.addEventListener("pointerdown", feel, { passive: true });
    document.addEventListener("visibilitychange", update);
    calm.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      hero.removeEventListener("pointermove", feel);
      hero.removeEventListener("pointerdown", feel);
      document.removeEventListener("visibilitychange", update);
      calm.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <div ref={scene} className={styles.scene}>
        {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
        <img
          className={styles.sea}
          src="/blocks/sailing-hero/sea.webp"
          alt="Open blue sea with small waves, up to the horizon"
          width={2400}
          height={900}
          fetchPriority="high"
        />
        <div
          ref={track}
          className={styles.track}
          style={{ transform: `translate3d(${start * 100}%, 0, 0)` }}
        >
          <Boat ref={boat} />
        </div>
      </div>
      <button
        type="button"
        className={styles.anchor}
        onClick={() => {
          stopped.current = !anchored;
          setAnchored(!anchored);
        }}
      >
        {anchored ? <Play aria-hidden="true" size={18} /> : <Anchor aria-hidden="true" size={18} />}
        {anchored ? "Sail on" : "Drop anchor"}
      </button>
    </>
  );
}
