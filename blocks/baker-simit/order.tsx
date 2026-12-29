"use client";

import { Minus, Plus, Volume2, VolumeX } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { MiniRing } from "./art";
import s from "./baker-simit.module.css";
import {
  FULL,
  KINDS,
  type Kind,
  MAX_POLES,
  MAX_TEA,
  polePrice,
  pounds,
  RIDE,
  RIDE_FREE_FROM,
  STREETS,
  short,
  TEA,
} from "./data";
import { calm, Pole, type Ring } from "./pole";

const START: Ring[] = [
  { key: 1, kind: "plain" },
  { key: 2, kind: "olive" },
  { key: 3, kind: "plain" },
  { key: 4, kind: "chocolate" },
  { key: 5, kind: "plain" },
];
const DROPS: Ring[] = [
  { key: 6, kind: "cheese" },
  { key: 7, kind: "olive" },
  { key: 8, kind: "plain" },
];

function Stepper({
  name,
  value,
  min = 0,
  full,
  onChange,
}: {
  name: string;
  value: number;
  min?: number;
  full: boolean;
  onChange: (by: 1 | -1) => void;
}) {
  return (
    <fieldset className={s.stepper}>
      <legend className={s.hidden}>{name}</legend>
      <button
        type="button"
        aria-label={`One less: ${name}`}
        disabled={value <= min}
        onClick={() => onChange(-1)}
      >
        <Minus size={18} strokeWidth={2.6} aria-hidden="true" />
      </button>
      <output aria-label={name}>{value}</output>
      <button
        type="button"
        aria-label={`One more: ${name}`}
        disabled={full}
        onClick={() => onChange(1)}
      >
        <Plus size={18} strokeWidth={2.6} aria-hidden="true" />
      </button>
    </fieldset>
  );
}

export function Order() {
  const [rings, setRings] = useState(START);
  const [tea, setTea] = useState(2);
  const [poles, setPoles] = useState(1);
  const [street, setStreet] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState("");
  const [sound, setSound] = useState(false);
  const nextKey = useRef(20);
  const audio = useRef<AudioContext | null>(null);
  const timers = useRef<number[]>([]);

  // Three more rings land when the page opens, unless somebody is already ordering.
  useEffect(() => {
    if (calm()) {
      setRings([...START, ...DROPS]);
      return;
    }
    timers.current = DROPS.map((ring, i) =>
      window.setTimeout(
        () => setRings((now) => (now.some((r) => r.key === ring.key) ? now : [...now, ring])),
        500 + i * 270,
      ),
    );
    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(
    () => () => {
      audio.current?.close();
      audio.current = null;
    },
    [],
  );

  /** Two short wooden knocks, made on the spot. */
  function clack(force: number) {
    const ctx = audio.current;
    if (!sound || !ctx) return;
    for (const [wait, pitch] of [
      [0, 520],
      [0.045, 690],
    ]) {
      const t = ctx.currentTime + wait;
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      tone.type = "triangle";
      tone.frequency.setValueAtTime(pitch, t);
      tone.frequency.exponentialRampToValueAtTime(pitch * 0.5, t + 0.05);
      gain.gain.setValueAtTime(0.22 * force, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      tone.connect(gain).connect(ctx.destination);
      tone.start(t);
      tone.stop(t + 0.08);
    }
  }

  function toggleSound() {
    if (!sound) {
      audio.current ??= new AudioContext();
      audio.current.resume();
    }
    setSound(!sound);
  }

  function change(kind: Kind, by: 1 | -1) {
    timers.current.forEach(clearTimeout);
    setDone("");
    setRings((now) => {
      if (by === 1) return now.length < FULL ? [...now, { key: nextKey.current++, kind }] : now;
      const last = now.findLastIndex((r) => r.kind === kind);
      return now.filter((_, i) => i !== last);
    });
  }

  const n = rings.length;
  const left = FULL - n;
  const goods = polePrice(rings.map((r) => r.kind)) * poles + tea * TEA;
  const stop = STREETS.find((x) => x.name === street);
  const ride = stop && goods < RIDE_FREE_FROM ? RIDE : 0;
  const total = goods + ride;
  const tooFew = Boolean(stop) && n * poles < FULL;
  const count = (id: Kind) => rings.filter((r) => r.kind === id).length;
  const mix = KINDS.filter((k) => count(k.id))
    .map((k) => `${count(k.id)} ${k.name.toLowerCase()}`)
    .join(", ");

  let hint = "The pole is empty. Start with a plain one.";
  if (n === FULL) hint = "A full pole, so every ring is at the price per ten.";
  else if (n === FULL - 1) hint = "One more and the whole pole gets cheaper.";
  else if (n) hint = `${left} more and every ring drops to the price per ten.`;

  function order(event: FormEvent) {
    event.preventDefault();
    setDone(
      stop
        ? `Thank you, ${name.trim()}. ${n * poles} rings to ${stop.name} by ${stop.at} on the next working day. ${pounds(total)}, paid at the door.`
        : `Thank you, ${name.trim()}. ${n * poles} rings with your name on the bag. ${pounds(total)}, paid at the counter.`,
    );
  }

  return (
    <>
      <header className={s.header}>
        <a className={s.brand} href="#top">
          Halka
        </a>
        <nav aria-label="Page">
          <a href="#trays">Baking times</a>
          <a href="#box">Breakfast box</a>
          <a href="#carts">Carts</a>
          <a href="#cafes">For cafés</a>
        </nav>
        <a className={s.basket} href="#order">
          Your order <b>{pounds(total)}</b>
        </a>
      </header>

      <section className={s.hero} id="top" aria-labelledby="simit-title">
        <div className={s.head}>
          <h1 id="simit-title">
            Rings, <span>still warm</span>
          </h1>
          <p>
            Turkish simit, baked seven times a day at 14 Pinder Lane, Ostlebury. Open Monday to
            Saturday 6:00 to 18:00, Sunday 7:00 to 13:00.
          </p>
        </div>

        <div className={s.stage}>
          <Pole
            rings={rings}
            tea={tea}
            className={s.pole}
            onClack={clack}
            label={`A wooden pole with ${n} rings${mix ? `: ${mix}` : ""}. ${tea} glasses of tea.`}
          />
          <button
            type="button"
            className={s.sound}
            aria-pressed={sound}
            aria-label="Sound of the rings"
            onClick={toggleSound}
          >
            {sound ? (
              <Volume2 size={20} aria-hidden="true" />
            ) : (
              <VolumeX size={20} aria-hidden="true" />
            )}
          </button>
        </div>

        <form className={s.form} id="order" onSubmit={order} aria-label="Order rings">
          <div className={s.kinds}>
            {KINDS.map((k) => (
              <div className={s.row} key={k.id}>
                <MiniRing kind={k.id} className={s.mini} />
                <p className={s.kind}>
                  <b>{k.name}</b>
                  <span>{k.note}</span>
                </p>
                <p className={s.price}>
                  <b>{short(k.ten)}</b> for ten
                  <span>{pounds(k.each)} each</span>
                </p>
                <Stepper
                  name={`${k.name} rings`}
                  value={count(k.id)}
                  full={n >= FULL}
                  onChange={(by) => change(k.id, by)}
                />
              </div>
            ))}
          </div>

          <div className={s.rest}>
            <p className={s.hint} aria-live="polite">
              {hint}
            </p>
            <div className={s.extras}>
              <div>
                <p>
                  <b>Tea</b> {pounds(TEA)} a glass
                </p>
                <Stepper
                  name="Glasses of tea"
                  value={tea}
                  full={tea >= MAX_TEA}
                  onChange={(by) => {
                    setDone("");
                    setTea((t) => t + by);
                  }}
                />
              </div>
              <div>
                <p>
                  <b>Poles</b> like this one
                </p>
                <Stepper
                  name="Poles like this one"
                  value={poles}
                  min={1}
                  full={poles >= MAX_POLES}
                  onChange={(by) => {
                    setDone("");
                    setPoles((p) => p + by);
                  }}
                />
              </div>
            </div>

            <div className={s.where}>
              <label>
                <span>Pick up, or to the office before nine</span>
                <select
                  value={street}
                  onChange={(e) => {
                    setDone("");
                    setStreet(e.target.value);
                  }}
                >
                  <option value="">I will pick it up</option>
                  {STREETS.map((x) => (
                    <option key={x.name} value={x.name}>
                      {x.name}, by {x.at}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Name on the bag</span>
                <input
                  required
                  value={name}
                  autoComplete="given-name"
                  maxLength={24}
                  onChange={(e) => {
                    setDone("");
                    setName(e.target.value);
                  }}
                />
              </label>
            </div>

            <div className={s.pay}>
              <p className={s.total}>{pounds(total)}</p>
              <button type="submit" disabled={!n || tooFew || Boolean(done)}>
                {done ? "Ordered" : "Order"}
              </button>
              <p className={s.terms} aria-live="polite">
                {done ||
                  (tooFew
                    ? `The bike rides with ten rings or more. ${FULL - n * poles} to go.`
                    : stop
                      ? `${ride ? `Includes ${pounds(ride)} for the ride, free from ${short(RIDE_FREE_FROM)}.` : "The ride is free."} Weekdays, order by 18:00 the day before.`
                      : "Ready in ten minutes. Pay at the counter.")}
              </p>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
