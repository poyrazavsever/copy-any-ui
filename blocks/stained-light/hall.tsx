"use client";

import { Minus, Plus, Volume2, VolumeX } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { clock, concerts, DAWN, DUSK, nearest } from "./day";
import { makeNotes } from "./notes";
import { paneAt } from "./panes";
import type { Room } from "./room";
import s from "./stained-light.module.css";
import { SunPath } from "./sun-path";
import { corners, viewFor, windowAt } from "./view";

const START = 19.5;
/** The room at the hour of every concert, for the first moment and for browsers without WebGL. */
const stills = [
  ["/blocks/stained-light/11.webp", "/blocks/stained-light/11-tall.webp"],
  ["/blocks/stained-light/14.webp", "/blocks/stained-light/14-tall.webp"],
  ["/blocks/stained-light/17.webp", "/blocks/stained-light/17-tall.webp"],
  ["/blocks/stained-light/19.webp", "/blocks/stained-light/19-tall.webp"],
];
const links = ["Programme", "The hall", "Visit"];

export function Hall() {
  const layer = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const notes = useRef<ReturnType<typeof makeNotes> | null>(null);
  const path = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [hour, setHour] = useState(START);
  const [sound, setSound] = useState(false);
  const [seats, setSeats] = useState(2);
  const [booked, setBooked] = useState<Record<number, number>>({});
  const [frame, setFrame] = useState<[number, number][]>([]);
  const [seen, setSeen] = useState([nearest(START)]);
  const [touched, setTouched] = useState("");
  const hush = useRef(() => {});
  const now = nearest(hour);
  const concert = concerts[now];

  /** Puts the sun on its path; the room calls this for every step of the glide. */
  const place = useCallback((at: number) => {
    const el = path.current;
    if (!el) return;
    el.style.setProperty("--at", `${at}`);
    const label = el.querySelector("output");
    if (label) label.textContent = clock(at);
  }, []);

  useEffect(() => {
    const view = canvas.current;
    if (!view) return;
    let gone = false;
    let breath: ReturnType<typeof setTimeout>[] = [];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./room").then(({ Room }) => {
      if (gone) return;
      try {
        room.current = new Room({
          canvas: view,
          hour: START,
          calm,
          onHour: place,
          onLost: () => {
            room.current = null;
            setLive(false);
          },
          onReady: () => {
            setLive(true);
            if (calm) return;
            // One slow breath of the light, to show that it can move.
            breath = [
              setTimeout(() => room.current?.setHour(START - 0.9), 700),
              setTimeout(() => room.current?.setHour(START), 1500),
            ];
          },
        });
      } catch {
        // No WebGL: the still pictures stay.
      }
    });
    hush.current = () => breath.splice(0).forEach(clearTimeout);
    return () => {
      gone = true;
      hush.current();
      room.current?.close();
      room.current = null;
      notes.current?.stop();
      notes.current = null;
    };
  }, [place]);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const fit = new ResizeObserver(() =>
      setFrame(corners(viewFor(el.clientWidth, el.clientHeight))),
    );
    fit.observe(el);
    return () => fit.disconnect();
  }, []);

  const go = (to: number) => {
    hush.current();
    const at = Math.min(DUSK, Math.max(DAWN, to));
    setHour(at);
    const next = nearest(at);
    if (!live && !seen.includes(next)) setSeen([...seen, next]);
    if (room.current) room.current.setHour(at);
    else place(at);
  };

  const hand = useRef<{ x: number; hour: number } | "glass" | null>(null);
  const last = useRef(-1);
  const strike = (u: number, v: number, strength = 1) => {
    const pane = paneAt(u, v);
    if (pane.id === last.current) return pane;
    last.current = pane.id;
    room.current?.touch(pane.id, strength);
    if (strength === 1) notes.current?.play(pane.reed, pane.step);
    return pane;
  };
  const glassAt = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return windowAt(viewFor(box.width, box.height), e.clientX - box.left, e.clientY - box.top);
  };
  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const glass = glassAt(e);
    if (glass) {
      last.current = -1;
      hand.current = "glass";
      strike(...glass);
    } else hand.current = { x: e.clientX, hour };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const held = hand.current;
    if (held && held !== "glass") {
      const per = 10 / Math.max(520, e.currentTarget.clientWidth * 0.75);
      return go(held.hour + (e.clientX - held.x) * per);
    }
    const glass = glassAt(e);
    if (e.pointerType === "mouse") e.currentTarget.dataset.over = glass ? "glass" : "room";
    if (glass) strike(...glass, held ? 1 : 0.3);
    else last.current = -1;
  };
  const up = () => {
    hand.current = null;
  };

  const spot = useRef<[number, number]>([0.55, 0.6]);
  const keys = (e: KeyboardEvent) => {
    const step = (
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<
        string,
        [number, number]
      >
    )[e.key];
    const play = e.key === "Enter" || e.key === " ";
    if (!step && !play) return;
    e.preventDefault();
    let [u, v] = spot.current;
    if (step) {
      u += step[0] / 6;
      v += step[1] / 8;
      if (u < 0 || u > 1 || v < 0 || v > 1) return;
      spot.current = [u, v];
    }
    last.current = -1;
    const pane = strike(u, v);
    setTouched(`${pane.name}, reed ${pane.reed + 1}, pane ${pane.step + 1}`);
  };

  const toggle = () => {
    notes.current ??= makeNotes();
    if (sound) notes.current.off();
    else notes.current.on();
    setSound(!sound);
  };

  const xs = frame.map((p) => p[0]);
  const ys = frame.map((p) => p[1]);
  const box = frame.length && {
    left: Math.min(...xs),
    top: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };

  return (
    <>
      <div
        ref={layer}
        className={s.layer}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {box && (
          <button
            type="button"
            className={s.window}
            style={box}
            onKeyDown={keys}
            aria-label="The window. Arrow keys move from pane to pane and light them, Enter plays one again."
          >
            <svg viewBox={`${box.left} ${box.top} ${box.width} ${box.height}`} aria-hidden="true">
              <polygon points={frame.map((p) => p.join()).join(" ")} />
            </svg>
          </button>
        )}
      </div>

      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          Fennel Hall
        </a>
        <nav aria-label="Main">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase().replace(" ", "-")}`}>
              {l}
            </a>
          ))}
        </nav>
        <button type="button" className={s.sound} onClick={toggle} aria-pressed={sound}>
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          <span>Sound</span>
        </button>
      </header>

      <div className={s.words}>
        <h1>
          Concerts <span>by daylight</span>
        </h1>
        <p>
          One window and no lamps, so the sun sets the programme. Drag it across the day and see
          what comes with the light.
        </p>
      </div>

      <section className={s.bill} aria-label="Concerts today">
        <div className={s.concert} key={now}>
          <h2>{concert.title}</h2>
          <p>
            {concert.music}
            <br />
            {concert.time}, £{concert.price} a seat
          </p>
          {booked[now] ? (
            <p className={s.held} role="status">
              {booked[now]} {booked[now] === 1 ? "seat is" : "seats are"} yours. Pay £
              {booked[now] * concert.price} at the door.{" "}
              <button
                type="button"
                className={s.change}
                onClick={() => setBooked({ ...booked, [now]: 0 })}
              >
                Change
              </button>
            </p>
          ) : (
            <div className={s.book}>
              <fieldset>
                <legend className={s.hidden}>Seats</legend>
                <button
                  type="button"
                  aria-label="One seat less"
                  disabled={seats === 1}
                  onClick={() => setSeats(seats - 1)}
                >
                  <Minus aria-hidden="true" />
                </button>
                <span aria-live="polite">
                  {seats}
                  <span className={s.hidden}> {seats === 1 ? "seat" : "seats"}</span>
                </span>
                <button
                  type="button"
                  aria-label="One seat more"
                  disabled={seats === 8}
                  onClick={() => setSeats(seats + 1)}
                >
                  <Plus aria-hidden="true" />
                </button>
              </fieldset>
              <button
                type="button"
                className={s.buy}
                onClick={() => setBooked({ ...booked, [now]: seats })}
              >
                Book, £{seats * concert.price}
              </button>
            </div>
          )}
        </div>
        <SunPath ref={path} hour={hour} now={now} go={go} start={START} />
      </section>

      <div className={s.light} aria-hidden="true">
        {stills.map(
          ([wide, tall], i) =>
            seen.includes(i) && (
              <picture key={wide}>
                <source media="(max-width: 699px)" srcSet={tall} />
                <img src={wide} alt="" data-on={i === now || undefined} />
              </picture>
            ),
        )}
        <canvas ref={canvas} data-live={live || undefined} />
      </div>
      <p className={s.hidden} role="status">
        {touched}
      </p>
    </>
  );
}
