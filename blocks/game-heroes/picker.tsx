"use client";

import { ArrowRight, Check, RotateCw, Undo2, Volume2, VolumeX } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./game-heroes.module.css";
import { type ColourId, colours, heroes, newPlayer, type Player, statNames } from "./heroes";
import { makeScene, type Scene } from "./scene";
import { makeSound } from "./sound";

const FIRST = 2;
const LAST = heroes.length - 1;
const rings = ["ultramarine", "rose", "mint", "cream"];

export function Picker() {
  const [count, setCount] = useState<1 | 2>(1);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [players, setPlayers] = useState<[Player, Player]>([newPlayer(FIRST), newPlayer(FIRST)]);
  const [opened, setOpened] = useState(FIRST);
  const [sound, setSound] = useState(false);
  /* null: not known yet, the still stands in. */
  const [flat, setFlat] = useState<boolean | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const noise = useRef<ReturnType<typeof makeSound> | null>(null);
  const who = useRef<0 | 1>(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);

  const me = players[turn];
  const hero = heroes[me.hero];
  const other = players[turn ? 0 : 1];
  const taken = count === 2 && other.ready && other.hero === me.hero;
  const out = flat ? LAST : opened;
  const called = (i: number) => players[i].name.trim() || (count === 2 ? `Player ${i + 1}` : "You");
  const all = count === 1 ? players[0].ready : players[0].ready && players[1].ready;

  const edit = (change: Partial<Player>, i = who.current) =>
    setPlayers((l) => l.map((p, n) => (n === i ? { ...p, ...change } : p)) as [Player, Player]);

  useEffect(() => {
    if (!host.current || !canvas.current) return;
    const n = makeSound();
    noise.current = n;
    const made = makeScene(
      host.current,
      canvas.current,
      { current: FIRST, opened: FIRST, colours: heroes.map((h) => h.colour) },
      {
        arrived(i, open) {
          setOpened(open);
          setPlayers(
            (l) =>
              l.map((p, k) => (k === who.current && !p.ready ? { ...p, hero: i } : p)) as [
                Player,
                Player,
              ],
          );
        },
        sound: n.play,
        live: () => setFlat(false),
      },
    );
    scene.current = made;
    if (!made) setFlat(true);
    return () => {
      made?.stop();
      n.stop();
      clearTimeout(later.current);
    };
  }, []);

  const choose = (i: number) => {
    if (me.ready) return;
    if (scene.current) scene.current.choose(i);
    else edit({ hero: i });
  };
  const paint = (c: ColourId) => {
    const next = me.colours.map((v, i) => (i === me.hero ? c : v));
    edit({ colours: next });
    scene.current?.colours(next);
  };
  const pass = (to: 0 | 1) => {
    clearTimeout(later.current);
    who.current = to;
    setTurn(to);
    scene.current?.colours(players[to].colours);
    scene.current?.choose(players[to].hero);
  };
  const ready = () => {
    if (me.ready) {
      edit({ ready: false });
      return;
    }
    if (taken) return;
    edit({ ready: true });
    scene.current?.cheer();
    if (count === 2 && !other.ready) later.current = setTimeout(() => pass(turn ? 0 : 1), 1250);
  };
  const setNumber = (n: 1 | 2) => {
    setCount(n);
    if (n === 1 && turn === 1) pass(0);
  };
  const onGrip = (e: KeyboardEvent) => {
    const v = { ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (!v) return;
    e.preventDefault();
    scene.current?.spin(v);
  };

  return (
    <>
      <header className={s.top}>
        <h1 id="heroes-title">Who’s inside?</h1>
        {count === 2 && (
          <fieldset className={s.turns}>
            <legend>Whose turn it is</legend>
            {([0, 1] as const).map((i) => (
              <label key={i}>
                <input type="radio" name="turn" checked={turn === i} onChange={() => pass(i)} />
                <span>
                  {players[i].ready && <Check aria-label="Ready" />}
                  {called(i)}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <fieldset className={s.count}>
          <legend>Players</legend>
          {([1, 2] as const).map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="count"
                checked={count === n}
                onChange={() => setNumber(n)}
              />
              <span>
                {n === 1 ? "One" : "Two"}
                <i> {n === 1 ? "player" : "players"}</i>
              </span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className={s.round}
          aria-label="Sound"
          aria-pressed={sound}
          onClick={() => {
            noise.current?.toggle(!sound);
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        </button>
      </header>

      <div className={s.scene}>
        <div ref={host} className={s.stage} data-live="false" data-flat={flat === true}>
          <div className={s.still} data-hero={flat ? hero.id : "start"} aria-hidden="true" />
          <canvas ref={canvas} />
          {heroes.map((h, i) => (
            <button
              key={h.id}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              data-doll={i}
              className={s.doll}
              hidden={flat !== false || i > opened || i === me.hero}
              onClick={() => choose(i)}
            />
          ))}
          <button
            type="button"
            data-doll-grip
            className={s.grip}
            hidden={flat === true}
            aria-label="Turn the doll with the left and right arrow keys, or drag it"
            onKeyDown={onGrip}
          />
        </div>

        <div className={s.row}>
          <fieldset>
            <legend>Hero</legend>
            {heroes.map((h, i) => {
              const hid = i > out;
              return (
                <label key={h.id} data-hid={hid} style={{ "--k": 1 - i * 0.09 } as CSSProperties}>
                  <input
                    type="radio"
                    name="hero"
                    checked={me.hero === i}
                    disabled={me.ready}
                    aria-label={hid ? `Number ${i + 1}, still inside` : h.name}
                    onChange={() => choose(i)}
                  />
                  <svg viewBox="0 0 32 46" aria-hidden="true">
                    <path
                      style={hid ? undefined : { fill: `var(--sec-${me.colours[i]})` }}
                      d="M16 2C9.6 2 6.6 6.3 6.6 11c0 3.6 1.5 5.2 1.5 7C8.1 21 2.5 24 2.5 32c0 5.6 2.3 9.6 4.4 11.500h18.200c2.100-1.900 4.400-5.900 4.400-11.500 0-8-5.600-11-5.600-14 0-1.800 1.500-3.400 1.500-7C25.400 6.300 22.400 2 16 2Z"
                    />
                  </svg>
                </label>
              );
            })}
          </fieldset>
          {!flat && (
            <button
              type="button"
              className={s.twist}
              disabled={me.ready}
              onClick={() => (opened < LAST ? scene.current?.open() : scene.current?.putBack())}
            >
              {opened < LAST ? <RotateCw aria-hidden /> : <Undo2 aria-hidden />}
              {opened < LAST ? "Twist open" : "Put them back"}
            </button>
          )}
        </div>
      </div>

      <div className={s.side}>
        <div className={s.who} aria-live="polite">
          <h2>{hero.name}</h2>
          <p>{hero.trade}</p>
        </div>

        <dl className={s.stats}>
          {statNames.map((n, i) => (
            <div key={n}>
              <dt>
                <i style={{ background: `var(--sec-${rings[i]})` }} />
                {n}
              </dt>
              <dd>{hero.stats[i]}</dd>
            </div>
          ))}
        </dl>

        <div className={s.move}>
          <h3>{hero.move}</h3>
          <p>{hero.does}</p>
        </div>

        <fieldset className={s.colours} disabled={me.ready}>
          <legend>Colour</legend>
          {colours.map((c) => (
            <label key={c.id}>
              <input
                type="radio"
                name="colour"
                aria-label={c.name}
                checked={me.colours[me.hero] === c.id}
                onChange={() => paint(c.id)}
              />
              <span style={{ background: `var(--sec-${c.id})` }} />
            </label>
          ))}
        </fieldset>

        <form
          className={s.join}
          onSubmit={(e) => {
            e.preventDefault();
            ready();
          }}
        >
          <label>
            Your name
            <input
              value={me.name}
              maxLength={14}
              autoComplete="off"
              readOnly={me.ready}
              onChange={(e) => edit({ name: e.target.value })}
            />
          </label>
          <button type="submit" data-ready={me.ready} aria-disabled={taken}>
            {me.ready ? "Change" : taken ? "Taken" : "Ready"}
            {me.ready || taken ? null : <ArrowRight aria-hidden />}
          </button>
          <p role="status">
            {all
              ? count === 2
                ? `${called(0)} and ${called(1)} are ready.`
                : `${players[0].name.trim() || hero.name} is ready.`
              : taken
                ? `${called(turn ? 0 : 1)} already plays ${hero.name}.`
                : ""}
          </p>
        </form>
      </div>
    </>
  );
}
