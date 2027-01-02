"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { flight, glide, type View } from "./camera";
import { HOUSE, type RoomId } from "./hostel";
import { FarTown, House, River } from "./house-art";
import s from "./town-hostel.module.css";

const LIT: RoomId[] = ["roof", "kitchen", "desk", "twin"];
const WIDTH = 1440;

/** Hero: the house stands open. Picking a room moves the view into it. */
export function Hero() {
  const [room, setRoom] = useState<RoomId | null>(null);
  const [hover, setHover] = useState<RoomId | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const near = useRef<SVGGElement>(null);
  const far = useRef<SVGGElement>(null);
  const view = useRef<View | null>(null);
  const names = useRef<HTMLFieldSetElement>(null);

  /** Where a room should land on the stage, and how near, in units of the drawing. */
  const measure = useCallback((id: RoomId | null) => {
    const box = stage.current?.getBoundingClientRect();
    const matrix = svg.current?.getScreenCTM();
    if (!box || !matrix) return null;
    const unit = 1 / matrix.a;
    const left = (box.left - matrix.e) * unit;
    const top = (box.top - matrix.f) * unit;
    const width = box.width * unit;
    const height = box.height * unit;
    const wide = box.width > 1000;
    // On a wide stage the words keep the left side, so rooms land to the right of them.
    const taken = wide ? 440 * unit : 0;
    const head = wide ? 84 * unit : 0;
    const anchor = [left + taken + (width - taken) / 2, top + head + (height - head) / 2] as const;
    const found = HOUSE.find((item) => item.id === id);
    if (!found) return { anchor, target: [anchor[0], anchor[1], WIDTH] as View };
    const [x, y, w, h] = found.box;
    const zoom = Math.min(3, ((width - taken) * 0.9) / w, ((height - head) * 0.86) / h);
    return { anchor, target: [x + w / 2, y + h / 2, WIDTH / zoom] as View };
  }, []);

  const place = useCallback((next: View, [ax, ay]: readonly [number, number]) => {
    view.current = next;
    const [x, y, w] = next;
    const zoom = WIDTH / w;
    const back = 1 + (zoom - 1) * 0.3;
    near.current?.setAttribute(
      "transform",
      `translate(${ax - x * zoom} ${ay - y * zoom}) scale(${zoom})`,
    );
    far.current?.setAttribute(
      "transform",
      `translate(${ax - (ax + (x - ax) * 0.45) * back} ${ay - (ay + (y - ay) * 0.45) * back}) scale(${back})`,
    );
  }, []);

  useEffect(() => {
    const goal = measure(room);
    if (!goal) return;
    const from = view.current ?? goal.target;
    const { length, at } = flight(from, goal.target);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = still || length < 0.01 ? 0 : Math.min(1500, 620 + length * 420);
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = time ? Math.min(1, (now - start) / time) : 1;
      place(t === 1 ? goal.target : at(glide(t)), goal.anchor);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    const resized = () => {
      cancelAnimationFrame(frame);
      const now = measure(room);
      if (now) place(now.target, now.anchor);
    };
    addEventListener("resize", resized);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resized);
    };
  }, [room, measure, place]);

  /* On small screens the words sit under the drawing: bring both into view. */
  useEffect(() => {
    if (!room || innerWidth > 1000) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }, [room]);

  const leave = useCallback(() => {
    if (document.activeElement?.closest("[data-card]")) {
      names.current?.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus({
        preventScroll: true,
      });
    }
    setRoom(null);
  }, []);

  /* The drawing answers the pointer; the row of names below does the same for the keyboard. */
  useEffect(() => {
    const drawing = svg.current;
    if (!drawing) return;
    const find = (event: Event) =>
      ((event.target as Element).closest("[data-room]")?.getAttribute("data-room") ??
        null) as RoomId | null;
    const over = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHover(find(event));
    };
    const out = () => setHover(null);
    const click = (event: Event) => {
      const id = find(event);
      setRoom((now) => (id === now ? null : id));
    };
    drawing.addEventListener("pointerover", over);
    drawing.addEventListener("pointerleave", out);
    drawing.addEventListener("click", click);
    return () => {
      drawing.removeEventListener("pointerover", over);
      drawing.removeEventListener("pointerleave", out);
      drawing.removeEventListener("click", click);
    };
  }, []);

  useEffect(() => {
    if (!room) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [room, leave]);

  const index = HOUSE.findIndex((item) => item.id === room);
  const open = HOUSE[index];
  const turn = (by: number) => setRoom(HOUSE[(index + by + HOUSE.length) % HOUSE.length].id);
  const lit = (id: RoomId) => (hover || room ? id === hover || id === room : LIT.includes(id));

  return (
    <section className={s.hero} aria-labelledby="hero-title" data-inside={open ? true : undefined}>
      <div className={s.stage} ref={stage}>
        <svg
          ref={svg}
          className={s.house}
          viewBox="0 0 1440 860"
          preserveAspectRatio="xMaxYMax slice"
          role="img"
          aria-label="The hostel cut open from the side: bike room and kitchen under a roof terrace, and a taller part with the front desk, dorms and an attic room."
        >
          <g ref={far}>
            <FarTown />
          </g>
          <g ref={near}>
            <House lit={lit} />
            <River />
          </g>
        </svg>
      </div>

      <div className={s.hello} inert={open ? true : undefined}>
        <h1 id="hero-title">
          Forty-six beds.
          <br />
          One big table.
        </h1>
        <p>The Moorhen is a hostel on the river in Ashlode. Pick a room and go in.</p>
        <a className={s.solid} href="#bunks">
          Choose a bunk
        </a>
      </div>

      <div className={s.card} data-card aria-live="polite">
        {open ? (
          <div key={open.id} className={s.cardIn}>
            <h2>{open.title}</h2>
            <p>{open.text}</p>
            <ul>
              {open.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            {open.link ? <a href={open.link[0]}>{open.link[1]}</a> : null}
          </div>
        ) : null}
        {open ? (
          <div className={s.cardTools}>
            <button type="button" aria-label="Room before" onClick={() => turn(-1)}>
              <ArrowLeft aria-hidden="true" size={20} />
            </button>
            <button type="button" aria-label="Next room" onClick={() => turn(1)}>
              <ArrowRight aria-hidden="true" size={20} />
            </button>
            <button type="button" className={s.out} onClick={leave}>
              <X aria-hidden="true" size={18} />
              Whole house
            </button>
          </div>
        ) : null}
      </div>

      <fieldset className={s.names} ref={names}>
        <legend>Go into a room</legend>
        {HOUSE.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === room}
            onPointerEnter={(event) => event.pointerType === "mouse" && setHover(item.id)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(item.id)}
            onBlur={() => setHover(null)}
            onClick={() => setRoom(item.id === room ? null : item.id)}
          >
            {item.name}
          </button>
        ))}
      </fieldset>
    </section>
  );
}
