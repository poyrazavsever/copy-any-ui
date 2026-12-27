"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type CSSProperties,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { BOOKS, byId, pounds } from "./books";
import s from "./bookshop.module.css";
import { Cover, tones } from "./covers";
import { useShop } from "./shop";
import { SpineFace } from "./spine";

export type Trip = { id: string; from: HTMLElement | null };
type Goal = "read" | "home" | "bag";

const WIDE = 0.69; // a cover is this wide for a height of one
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** A value on a spring. It keeps its speed when the goal changes, so everything can be interrupted. */
class Spring {
  speed = 0;
  goal = 0;
  constructor(
    public at: number,
    private pull: number,
    private brake: number,
  ) {}
  step(dt: number) {
    this.speed += (this.pull * (this.goal - this.at) - this.brake * this.speed) * dt;
    this.at += this.speed * dt;
  }
  get still() {
    return Math.abs(this.goal - this.at) < 0.002 && Math.abs(this.speed) < 0.02;
  }
  jump() {
    this.at = this.goal;
    this.speed = 0;
  }
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The place in front of the shelf where a book is read. */
function stage() {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const phone = w < 700;
  const height = phone
    ? Math.min(h * 0.68, (w - 32) / WIDE)
    : Math.min(h * 0.68, 800, (w - 80) / (2 * WIDE));
  return { phone, height, width: height * WIDE, x: w / 2, y: (h - 84) / 2 + (phone ? 6 : 14) };
}

export function Reader({
  trips,
  reading,
  onRead,
  onLanded,
  onOpen,
  bag,
}: {
  trips: Trip[];
  reading: string | null;
  onRead: (id: string | null) => void;
  onLanded: (id: string, bought: boolean) => void;
  onOpen: (id: string) => void;
  bag: RefObject<HTMLButtonElement | null>;
}) {
  const { shelf } = useShop();

  /** The next book on the shelf in one direction. */
  const along = useCallback(
    (id: string, by: number) => {
      let at = BOOKS.findIndex((b) => b.id === id);
      for (let i = 0; i < BOOKS.length; i++) {
        at = (at + by + BOOKS.length) % BOOKS.length;
        if (shelf.has(BOOKS[at].id)) return onOpen(BOOKS[at].id);
      }
    },
    [onOpen, shelf],
  );

  useEffect(() => {
    if (!reading) return;
    const start = window.scrollY;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onRead(null);
      if (e.key === "ArrowLeft") along(reading, -1);
      if (e.key === "ArrowRight") along(reading, 1);
    };
    // Letting go of a book that was pulled out by hand is not a click beside it.
    let pressed = false;
    const press = () => {
      pressed = true;
    };
    const click = (e: MouseEvent) => {
      if (e.detail && !pressed) return;
      const on = e.target as Element;
      if (!on.closest("[data-reader], [data-spine], [data-opens], dialog")) onRead(null);
    };
    const scroll = () => {
      if (Math.abs(window.scrollY - start) > window.innerHeight * 0.3) onRead(null);
    };
    addEventListener("keydown", key);
    addEventListener("pointerdown", press);
    addEventListener("click", click);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", press);
      removeEventListener("click", click);
      removeEventListener("scroll", scroll);
    };
  }, [reading, onRead, along]);

  return (
    <>
      <div className={s.dim} data-on={reading !== null} />
      {trips.map((trip) => (
        <Flight
          key={trip.id}
          trip={trip}
          reading={reading === trip.id}
          onClose={() => onRead(null)}
          onLanded={onLanded}
          onStep={(by) => along(trip.id, by)}
          bag={bag}
        />
      ))}
    </>
  );
}

function Flight({
  trip,
  reading,
  onClose,
  onLanded,
  onStep,
  bag,
}: {
  trip: Trip;
  reading: boolean;
  onClose: () => void;
  onLanded: (id: string, bought: boolean) => void;
  onStep: (by: number) => void;
  bag: RefObject<HTMLButtonElement | null>;
}) {
  const { shelf } = useShop();
  const book = byId(trip.id);
  const layer = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ height: 500, width: 345, thick: 40, phone: false });
  const [bought, setBought] = useState(false);
  const goal = useRef<Goal>("read");
  goal.current = bought ? "bag" : reading ? "read" : "home";
  const landed = useRef(onLanded);
  landed.current = onLanded;
  const wake = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const { id, from } = trip;
    const place = stage();
    const home = shelf.measure(id);
    const node = shelf.spine(id);
    if (!home || !node || !body.current) return;
    const cover = from?.querySelector<HTMLElement>("[data-cover]") ?? from;
    const still = calm();
    const thick = Math.min(70, (home.d / home.h) * place.height);
    setSize({ height: place.height, width: place.width, thick, phone: place.phone });

    const out = new Spring(0, 74, 15.5);
    const turn = new Spring(cover ? 1 : 0, 66, 14.5);
    const open = new Spring(0, 44, 12);
    const drop = new Spring(0, 60, 15.5);
    let held = 0;
    let frame = 0;
    let last = performance.now();
    if (!cover) node.style.visibility = "hidden";
    if (cover) cover.style.visibility = "hidden";
    // Its neighbours tip as soon as the book has left the row.
    const leave = window.setTimeout(() => shelf.take(id, true), still ? 0 : 150);

    const finish = (sold: boolean) => {
      clearTimeout(leave);
      if (cover) cover.style.visibility = "";
      if (sold) shelf.take(id, true);
      else {
        shelf.take(id, false);
        node.style.visibility = "";
      }
      if (sold) node.style.visibility = "hidden";
      const inside = layer.current?.contains(document.activeElement);
      if (inside && !sold) (from ?? node).focus({ preventScroll: true });
      if (inside && sold) bag.current?.focus({ preventScroll: true });
      landed.current(id, sold);
    };

    const paint = () => {
      const now = stage();
      const home = shelf.measure(id);
      if (!home || !body.current || !lid.current || !leaf.current) return;
      const p = smooth(clamp(out.at)) + Math.max(0, out.at - 1);
      const t = turn.at;
      const o = clamp(open.at);
      const seen = cover?.getBoundingClientRect();
      const from = seen
        ? { x: seen.left, y: seen.top + seen.height / 2, k: seen.height / now.height, a: 0 }
        : { x: home.x, y: home.y, k: home.h / now.height, a: home.angle };
      // The book grows towards you a little before it moves to the middle.
      const k = mix(from.k, 1, smooth(clamp(out.at * 1.35)));
      const spread = now.phone ? 0 : smooth(o);
      let x = mix(from.x, now.x - (now.width / 2) * (1 - spread) * clamp(t), p);
      let y = mix(from.y, now.y, p) - Math.sin(clamp(out.at) * Math.PI) * 18;
      let scale = k;
      if (drop.at > 0.001 && bag.current) {
        const b = bag.current.getBoundingClientRect();
        const d = clamp(drop.at);
        x = mix(x, b.left + b.width / 2, d * d);
        y = mix(y, b.top + b.height / 2, smooth(d));
        scale = mix(k, 0.05, smooth(d));
      }
      const swing = -90 * t + 14 * t * (1 - o) * clamp(out.at);
      body.current.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale3d(${scale.toFixed(4)},${scale.toFixed(4)},${scale.toFixed(4)}) translateZ(${((-thick / 2) * clamp(t)).toFixed(2)}px) rotateZ(${mix(from.a, 0, clamp(out.at * 1.6)).toFixed(4)}rad) rotateY(${swing.toFixed(2)}deg)`;
      const turned = smooth(clamp((open.at - 0.12) / 0.86));
      lid.current.style.transform = `rotateY(${(90 - 180 * o).toFixed(2)}deg)`;
      leaf.current.style.transform = `rotateY(${(90 - 180 * turned).toFixed(2)}deg) translateZ(${(-1.2 * turned).toFixed(2)}px)`;
      body.current.style.opacity = still ? String(clamp(out.at)) : drop.at > 0.9 ? "0" : "1";
      if (bar.current) {
        bar.current.style.opacity = String(clamp((o - 0.35) * 2.4) * clamp(1 - drop.at * 4));
        bar.current.style.transform = `translate(-50%, ${(1 - clamp((o - 0.3) * 1.8)) * 14}px)`;
        bar.current.style.top = `${(now.y + now.height / 2 + 18).toFixed(0)}px`;
      }
    };

    const tick = (time: number) => {
      const dt = Math.min(0.034, (time - last) / 1000);
      last = time;
      const want = goal.current;
      if (want === "read") {
        out.goal = 1;
        drop.goal = 0;
        if (out.at > 0.24) turn.goal = 1;
        // A moment to look at the cover before it opens.
        if (turn.at > 0.93 && out.at > 0.9) held += dt;
        if (held > 0.42) open.goal = 1;
      } else {
        open.goal = 0;
        held = 0;
        if (want === "bag") {
          turn.goal = 1;
          if (open.at < 0.3) drop.goal = 1;
        } else {
          if (open.at < 0.42) turn.goal = cover ? 1 : 0;
          if (open.at < 0.42 && (cover || turn.at < 0.72)) out.goal = 0;
          if (out.at < 0.75) shelf.take(id, false);
        }
      }
      for (const spring of [out, turn, open, drop])
        if (still) spring.jump();
        else for (let i = 0; i < 3; i++) spring.step(dt / 3);
      paint();
      if (
        want === "home" &&
        out.goal === 0 &&
        out.at < 0.012 &&
        open.at < 0.02 &&
        Math.abs(turn.at - turn.goal) < 0.03
      )
        return finish(false);
      if (want === "bag" && drop.at > 0.96) return finish(true);
      const asleep = want === "read" && open.goal === 1 && [out, turn, open].every((v) => v.still);
      frame = asleep ? 0 : requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      const next = stage();
      setSize({ height: next.height, width: next.width, thick, phone: next.phone });
      wake.current();
    };
    paint();
    frame = requestAnimationFrame(tick);
    addEventListener("resize", resize);
    layer.current?.focus({ preventScroll: true });
    return () => {
      clearTimeout(leave);
      cancelAnimationFrame(frame);
      frame = 0;
      removeEventListener("resize", resize);
    };
  }, [trip, shelf, bag]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a sleeping book has to hear about a new goal
  useEffect(() => wake.current(), [reading, bought]);

  const vars = {
    ...tones(book),
    "--h": `${size.height}px`,
    "--w": `${size.width}px`,
    "--d": `${size.thick}px`,
  } as CSSProperties;

  return (
    <div
      ref={layer}
      className={s.flight}
      style={vars}
      role="dialog"
      aria-label={`${book.title} by ${book.author}`}
      tabIndex={-1}
      data-leaving={!reading || bought}
    >
      <div ref={body} className={s.book3d} data-reader>
        <div className={s.back} aria-hidden="true" />
        <div className={s.foreEdge} aria-hidden="true" />
        <div className={s.topEdge} aria-hidden="true" />
        <article className={s.firstPage} tabIndex={reading ? 0 : -1} aria-label="First page">
          <h2>{book.title}</h2>
          {book.opening.map((text) => (
            <p key={text.slice(0, 24)}>{text}</p>
          ))}
          {size.phone ? <p className={s.scribble}>{book.note}</p> : null}
        </article>
        <div ref={leaf} className={s.leaf}>
          <div className={s.leafFront} aria-hidden="true" />
          <div className={s.leafBack}>
            <p>{book.note}</p>
            <dl>
              <div>
                <dt>Author</dt>
                <dd>{book.author}</dd>
              </div>
              <div>
                <dt>Pages</dt>
                <dd>{book.pages}</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{pounds(book.price)}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div ref={lid} className={s.lid} aria-hidden="true">
          <Cover book={book} className={s.lidFront} />
          <div className={s.lidBack} />
        </div>
        <div className={s.spine3d} aria-hidden="true">
          <SpineFace book={book} />
        </div>
      </div>
      <div ref={bar} className={s.readBar} data-reader>
        <button
          type="button"
          className={s.round}
          aria-label="Next book to the left"
          onClick={() => onStep(-1)}
        >
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" className={s.quiet} onClick={onClose}>
          Put it back
        </button>
        <button type="button" className={s.button} onClick={() => setBought(true)}>
          <span>
            Add <i>to basket</i>
          </span>{" "}
          {pounds(book.price)}
        </button>
        <button
          type="button"
          className={s.round}
          aria-label="Next book to the right"
          onClick={() => onStep(1)}
        >
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
