import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { DAYS } from "./walks";

const COUNT = DAYS.length;
/** Pictures per second while nobody touches anything. */
const SPEED = 0.055;
/** Stiffness of the spring that brings a chosen day behind the phone. */
const SPRING = 4.6;
/** Seconds the band rests on a day somebody chose. */
const REST = 8;
/** Pictures kept ready left of the phone; the others wait on the right. */
const LEFT = 3.7;

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Distance of picture `index` from the phone when the band stands at `at`, in pictures. */
export const slot = (index: number, at: number) => mod(index - at + LEFT, COUNT) - LEFT;

/**
 * Moves every [data-pic] inside the root. The band and the phone each hold the same pictures
 * and get the same transform, so the two always line up.
 */
export function useGlide(root: RefObject<HTMLElement | null>, start: number) {
  const [active, setActive] = useState(Math.round(start));
  const [playing, setPlaying] = useState(true);
  const motion = useRef({
    at: start,
    speed: 0,
    target: null as number | null,
    rest: 2.5,
    held: false,
    playing: true,
    active: Math.round(start),
  });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const m = motion.current;
    const pics = [...el.querySelectorAll<HTMLElement>("[data-pic]")];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let pitch = 0;
    let frame = 0;
    let last = 0;
    let seen = true;

    const show = (index: number) => {
      if (index === m.active) return;
      m.active = index;
      setActive(index);
    };

    const draw = () => {
      for (const pic of pics) {
        const x = slot(Number(pic.dataset.pic), m.at) * pitch;
        pic.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }
    };

    const step = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      if (m.target !== null) {
        const pull = SPRING * SPRING * (m.target - m.at) - 2 * SPRING * m.speed;
        m.speed += pull * dt;
        m.at += m.speed * dt;
        if (Math.abs(m.target - m.at) < 0.0008 && Math.abs(m.speed) < 0.004) {
          m.at = mod(m.target, COUNT);
          m.speed = 0;
          m.target = null;
          m.rest = REST;
        }
      } else {
        if (!m.held) m.rest = Math.max(0, m.rest - dt);
        const wish = m.playing && !m.held && m.rest === 0 ? SPEED : 0;
        m.speed += (wish - m.speed) * (1 - Math.exp(-dt * 2.5));
        if (wish === 0 && Math.abs(m.speed) < 0.0005) m.speed = 0;
        m.at = mod(m.at + m.speed * dt, COUNT);
        show(Math.round(m.at) % COUNT);
      }
      draw();
      run();
    };

    const run = () => {
      const still = m.target === null && m.speed === 0 && (m.held || !m.playing);
      const go = seen && !document.hidden && !still && !(reduced.matches && m.target === null);
      if (go && !frame) frame = requestAnimationFrame(step);
      if (!go) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    };

    wake.current = () => {
      if (reduced.matches) {
        m.speed = 0;
        if (m.target !== null) m.at = mod(m.target, COUNT);
        m.target = null;
        draw();
      }
      run();
    };

    const size = new ResizeObserver(() => {
      pitch = pics[0].offsetWidth + Number.parseFloat(getComputedStyle(pics[0]).marginRight);
      draw();
    });
    size.observe(pics[0]);
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    sight.observe(el);
    const change = () => wake.current();
    document.addEventListener("visibilitychange", change);
    reduced.addEventListener("change", change);

    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      seen = false;
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", change);
      reduced.removeEventListener("change", change);
    };
  }, [root]);

  const goTo = useCallback((index: number) => {
    const m = motion.current;
    const wish = index + DAYS[index].focus;
    // The short way round, from wherever the band is now.
    m.target = m.at + mod(wish - m.at + COUNT / 2, COUNT) - COUNT / 2;
    m.active = index;
    setActive(index);
    wake.current();
  }, []);

  const hold = useCallback((held: boolean) => {
    motion.current.held = held;
    wake.current();
  }, []);

  const toggle = useCallback(() => {
    const m = motion.current;
    m.playing = !m.playing;
    if (m.playing) m.rest = 0;
    setPlaying(m.playing);
    wake.current();
  }, []);

  return { active, playing, goTo, hold, toggle };
}
