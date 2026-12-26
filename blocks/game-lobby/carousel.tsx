"use client";

import { Check, Copy, Minus, Plus, UserPlus, Volume2, VolumeX } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { type AnimalId, animalIds } from "./animals";
import { makeFriends } from "./friends";
import s from "./game-lobby.module.css";
import {
  type Action,
  aboard,
  animalNames,
  first,
  length,
  type MapId,
  ME,
  type ModeId,
  maps,
  modes,
  phrases,
  ROUNDS,
  reduce,
  taken,
} from "./lobby";
import { makeOrgan } from "./organ";
import { makeStage, type Stage } from "./stage";

const portraits: Record<AnimalId, string> = {
  hare: "/blocks/game-lobby/hare.webp",
  heron: "/blocks/game-lobby/heron.webp",
  pig: "/blocks/game-lobby/pig.webp",
  snail: "/blocks/game-lobby/snail.webp",
  goat: "/blocks/game-lobby/goat.webp",
  whale: "/blocks/game-lobby/whale.webp",
  tortoise: "/blocks/game-lobby/tortoise.webp",
  hedgehog: "/blocks/game-lobby/hedgehog.webp",
};
const numbers = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

export function Carousel() {
  const [lobby, dispatch] = useReducer(reduce, first);
  const [sound, setSound] = useState(false);
  const [copied, setCopied] = useState(false);
  /* null: not known yet, the still stands in. */
  const [flat, setFlat] = useState<boolean | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const log = useRef<HTMLOListElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const stage = useRef<Stage | null>(null);
  const organ = useRef<ReturnType<typeof makeOrgan> | null>(null);
  const friends = useRef<ReturnType<typeof makeFriends> | null>(null);
  const now = useRef(lobby);
  now.current = lobby;

  /** Every change goes through here, so that the ride sees it too. */
  const send = useCallback((a: Action) => {
    const before = now.current;
    const after = reduce(before, a);
    now.current = after;
    dispatch(a);
    after.seats.forEach((p, i) => {
      const old = before.seats[i];
      if (p === old) return;
      if (p && !old) {
        if (stage.current) stage.current.board(i, p.animal);
        /* Without the ride a friend simply sits down. */ else
          setTimeout(() => {
            send({ type: "aboard", seat: i });
            friends.current?.landed(i);
          }, 400);
      } else if (!p) stage.current?.leave(i);
      else if (old && p.animal !== old.animal) stage.current?.swap(i, p.animal);
      if (p && old && p.ready !== old.ready) stage.current?.ready(i, p.ready);
    });
  }, []);

  useEffect(() => {
    if (!host.current || !canvas.current) return;
    const sounds = makeOrgan();
    organ.current = sounds;
    const crowd = makeFriends(
      () => now.current,
      send,
      (free) => stage.current?.soonest(free),
    );
    friends.current = crowd;
    const seats = now.current.seats;
    /* DEMO: the first friend turns up by itself. */
    let hello: ReturnType<typeof setTimeout> | undefined;
    const made = makeStage(
      host.current,
      canvas.current,
      {
        seats: seats.map((p) => p?.animal ?? null),
        ready: seats.map((p) => p?.ready ?? false),
        turn: -0.16,
      },
      {
        live() {
          setFlat(false);
          hello = setTimeout(crowd.invite, 1500);
        },
        aboard(seat) {
          send({ type: "aboard", seat });
          crowd.landed(seat);
        },
        poked: (seat) => stage.current?.hop(seat),
        sound: sounds.note,
        pace: sounds.pace,
      },
    );
    stage.current = made;
    if (!made) setFlat(true);
    return () => {
      clearTimeout(hello);
      crowd.stop();
      sounds.stop();
      made?.stop();
      stage.current = null;
    };
  }, [send]);

  /* The countdown, then the start. */
  const { phase, count } = lobby;
  useEffect(() => {
    stage.current?.launch(phase === "count" ? "count" : phase === "wait" ? "wait" : "go");
    if (phase === "count" && count) {
      const t = setTimeout(() => send({ type: "tick" }), 1000);
      return () => clearTimeout(t);
    }
    if (phase === "go") {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || !stage.current;
      const t = setTimeout(() => send({ type: "round" }), calm ? 300 : 2700);
      return () => clearTimeout(t);
    }
    if (phase === "round") back.current?.focus({ preventScroll: true });
  }, [phase, count, send]);

  const lines = lobby.messages.length;
  useEffect(() => {
    if (lines && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);

  const me = lobby.seats[ME];
  if (!me) return null;
  const all = aboard(lobby);
  const set = all.filter((p) => p.ready).length;
  const full = lobby.seats.every(Boolean);
  const coming = lobby.seats.find((p) => p && !p.aboard);
  const mode = modes.find((m) => m.id === lobby.rules.mode) ?? modes[0];
  const map = maps.find((m) => m.id === lobby.rules.map) ?? maps[0];
  const starting = phase === "go" || phase === "round";
  const status =
    phase === "count"
      ? "Everybody is ready. Hold on tight."
      : starting
        ? "Off we go."
        : coming
          ? `${coming.name} is on the way.`
          : set === 0
            ? "Nobody is ready yet."
            : `${numbers[set]} of ${numbers[all.length].toLowerCase()} are ready.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lobby.code);
    } catch {
      /* No clipboard here: the code can still be read. */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const ready = () => {
    send({ type: "ready", seat: ME, ready: !me.ready });
    if (!me.ready) friends.current?.follow();
  };
  const say = (text: string) => {
    send({ type: "say", name: me.name, text });
    stage.current?.hop(ME);
    friends.current?.hear(text);
  };
  const rounds = (by: number) =>
    send({
      type: "rules",
      change: {
        rounds: Math.min(ROUNDS[1], Math.max(ROUNDS[0], lobby.rules.rounds + by)),
      },
    });
  const turn = (e: KeyboardEvent) => {
    const v = { ArrowLeft: -1.6, ArrowRight: 1.6 }[e.key];
    if (!v) return;
    e.preventDefault();
    stage.current?.push(v);
  };

  return (
    <div className={s.lobby} data-phase={phase}>
      <div ref={host} className={s.stage} data-live="false" data-flat={flat === true}>
        <div className={s.still} aria-hidden="true" />
        <canvas ref={canvas} />
        {lobby.seats.map((p, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a seat is its place on the ride
          <div key={i} className={s.tag} data-seat={i} aria-hidden="true">
            {p?.aboard && (
              <span data-me={i === ME} data-ready={p.ready}>
                {p.ready && <Check />}
                {p.name}
              </span>
            )}
          </div>
        ))}
        {phase === "count" && (
          <p key={count} className={s.count} aria-hidden="true">
            {count}
          </p>
        )}
        <button type="button" className={s.grip} onKeyDown={turn} hidden={flat === true}>
          Turn the carousel with the left and right arrow keys
        </button>
      </div>

      <header className={s.head}>
        <h1 id="lobby-title">Hop on!</h1>
        <p role="status">{status}</p>
        <ul className={flat ? s.riders : s.hidden}>
          {lobby.seats.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a seat is its place on the ride
            <li key={i} data-ready={p?.ready} hidden={flat === true && !p}>
              {p
                ? `${p.name}, ${animalNames[p.animal]}, ${p.ready ? "ready" : "not ready"}`
                : "Free seat"}
            </li>
          ))}
        </ul>
      </header>

      <section className={s.invite} aria-label="Invite friends">
        <button
          type="button"
          className={s.sound}
          aria-label="Organ music"
          aria-pressed={sound}
          onClick={() => {
            organ.current?.toggle(!sound);
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
        </button>
        <button
          type="button"
          className={s.code}
          onClick={copy}
          aria-label={`Copy room code ${lobby.code}`}
        >
          <b>{lobby.code}</b>
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        </button>
        <p className={s.hidden} role="status">
          {copied ? "Room code copied" : ""}
        </p>
        <button
          type="button"
          className={s.add}
          disabled={full || starting || coming !== undefined}
          onClick={() => friends.current?.invite()}
        >
          <UserPlus aria-hidden />
          {full ? "All eight seats taken" : "Invite a friend"}
        </button>
      </section>

      <section className={s.rules} aria-label="Rules, set by the host">
        <fieldset className={s.modes}>
          <legend className={s.hidden}>Game</legend>
          {modes.map((m) => (
            <label key={m.id}>
              <input
                type="radio"
                name="mode"
                value={m.id}
                checked={m.id === mode.id}
                disabled={starting}
                onChange={() => send({ type: "rules", change: { mode: m.id as ModeId } })}
              />
              <span>{m.name}</span>
            </label>
          ))}
          <p>{mode.how}</p>
        </fieldset>
        <div className={s.row}>
          <label>
            Map
            <select
              value={map.id}
              disabled={starting}
              onChange={(e) => send({ type: "rules", change: { map: e.target.value as MapId } })}
            >
              {maps.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className={s.rounds}>
            <legend>Rounds</legend>
            <button
              type="button"
              aria-label="One round less"
              disabled={starting || lobby.rules.rounds === ROUNDS[0]}
              onClick={() => rounds(-1)}
            >
              <Minus aria-hidden />
            </button>
            <output>{lobby.rules.rounds}</output>
            <button
              type="button"
              aria-label="One round more"
              disabled={starting || lobby.rules.rounds === ROUNDS[1]}
              onClick={() => rounds(1)}
            >
              <Plus aria-hidden />
            </button>
          </fieldset>
        </div>
        <p className={s.long}>About {length(lobby.rules)} minutes</p>
      </section>

      <section className={s.chat} aria-label="Chat">
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a list that scrolls must be reachable */}
        <ol ref={log} tabIndex={0} aria-label="Messages" aria-live="polite">
          {lobby.messages.map((m) => (
            <li key={m.id} data-me={m.name === me.name}>
              <b>{m.name}</b> {m.text}
            </li>
          ))}
        </ol>
        <div className={s.phrases}>
          {phrases.map((p) => (
            <button key={p} type="button" onClick={() => say(p)}>
              {p}
            </button>
          ))}
        </div>
      </section>

      <div className={s.bar}>
        <fieldset className={s.animals} disabled={me.ready || starting}>
          <legend className={s.hidden}>Your animal</legend>
          {animalIds.map((a) => {
            const by = taken(lobby, a);
            const mine = a === me.animal;
            return (
              <label key={a} data-taken={by !== undefined && !mine}>
                <input
                  type="radio"
                  name="animal"
                  checked={mine}
                  disabled={by !== undefined && !mine}
                  aria-label={
                    by && !mine ? `${animalNames[a]}, taken by ${by.name}` : animalNames[a]
                  }
                  onChange={() => send({ type: "animal", seat: ME, animal: a })}
                />
                {/* biome-ignore lint/performance/noImgElement: a block that works outside Next.js */}
                <img src={portraits[a]} alt="" width={160} height={160} />
              </label>
            );
          })}
        </fieldset>
        <button
          type="button"
          className={s.ready}
          aria-pressed={me.ready}
          disabled={starting}
          onClick={ready}
        >
          {me.ready ? "Wait, not yet" : "I’m ready"}
        </button>
      </div>

      <div className={s.start} aria-hidden={phase !== "round"} inert={phase !== "round"}>
        <div>
          <p>Round 1 of {lobby.rules.rounds}</p>
          <h2>{mode.name}</h2>
          <p>
            {all.length} riders {map.at}
          </p>
          <div className={s.team}>
            {all.map((p) => (
              // biome-ignore lint/performance/noImgElement: a block that works outside Next.js
              <img key={p.name} src={portraits[p.animal]} alt={p.name} width={160} height={160} />
            ))}
          </div>
          <button ref={back} type="button" onClick={() => send({ type: "back" })}>
            Back to the lobby
          </button>
        </div>
      </div>
    </div>
  );
}
