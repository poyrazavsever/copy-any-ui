"use client";

import { Undo2, Volume2, VolumeX } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./dash-cues.module.css";
import { Mover, valuesOf } from "./mover";
import {
  type Cast,
  clock,
  cues,
  type Dept,
  down,
  entrance,
  lateness,
  opening,
  pictures,
  rooms,
  span,
  untilNext,
} from "./show";
import { Desk as Sound } from "./sound";
import { pose, Stage } from "./stage";

const depts: { id: Dept; name: string }[] = [
  { id: "light", name: "Light" },
  { id: "sound", name: "Sound" },
  { id: "fly", name: "Fly" },
  { id: "people", name: "People" },
];
/** A second press inside this time is taken for a slip of the finger. */
const guard = 900;
const startValues = valuesOf(pictures[opening.gone.length]);

type Note = { id: number; cue: number; text: string };
type Called = Partial<Record<Cast, { cue: number; at: number }>>;

export function Desk() {
  // The whole evening is these two: when each cue went, and what time it is.
  const [gone, setGone] = useState<number[]>(opening.gone);
  const [now, setNow] = useState(opening.now);

  const [picked, setPicked] = useState<number>();
  const [armed, setArmed] = useState(false);
  const [called, setCalled] = useState<Called>({});
  const [notes, setNotes] = useState<Note[]>([
    { id: 0, cue: 4, text: "Roofs landed hard. Check the weight." },
  ]);
  const [draft, setDraft] = useState("");
  const [loud, setLoud] = useState(false);
  const [noise, setNoise] = useState(0);
  const [news, setNews] = useState("");
  const [slip, setSlip] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const mover = useRef<Mover | null>(null);
  const sound = useRef<Sound | null>(null);
  const pressed = useRef(-guard);
  const began = useRef(0);
  const walking = useRef(false);

  useEffect(() => {
    began.current = performance.now();
    const read = () => setNow(opening.now + Math.floor((performance.now() - began.current) / 1000));
    const timer = setInterval(read, 250);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    mover.current = new Mover(
      startValues,
      (values, moving) => svg.current && pose(svg.current, values, moving),
      still,
    );
    sound.current = new Sound();
    return () => {
      clearInterval(timer);
      mover.current?.stop();
      sound.current?.off();
    };
  }, []);

  const n = gone.length;
  const next = cues[n];
  const shown = picked === undefined ? next : cues[picked];
  const late = lateness(gone, now);
  const wait = untilNext(gone, now);

  // The next cue stays in the upper part of the list, with a few finished ones above it.
  useEffect(() => {
    const box = list.current;
    const row = box?.children[Math.min(n, cues.length - 1)] as HTMLElement | undefined;
    if (!box || !row) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({
      top: row.offsetTop - row.offsetHeight * 2,
      behavior: calm ? "instant" : "smooth",
    });
  }, [n]);

  const go = useCallback(() => {
    const t = performance.now();
    if (t - pressed.current < guard) {
      setSlip((k) => k + 1);
      setNews("Second press ignored.");
      return;
    }
    pressed.current = t;
    setPicked(undefined);
    setArmed(false);
    if (n === cues.length) {
      began.current = t;
      setNow(opening.now);
      setGone(opening.gone);
      setCalled({});
      mover.current?.go(startValues);
      setNews("Back to cue 8.");
      return;
    }
    const cue = cues[n];
    const at = opening.now + Math.floor((t - began.current) / 1000);
    setGone([...gone, at]);
    mover.current?.go(valuesOf(pictures[n + 1]));
    if (cue.noise) {
      setNoise((k) => k + 1);
      sound.current?.play(cue.noise);
    }
    const off = at - cue.at;
    setNews(`Cue ${cue.n}, ${cue.name}, gone ${span(off)} ${off < 0 ? "early" : "late"}.`);
  }, [gone, n]);

  const back = useCallback(() => {
    if (!n) return;
    setPicked(undefined);
    setArmed(false);
    setGone(gone.slice(0, -1));
    mover.current?.go(valuesOf(pictures[n - 1]), true);
    setNews(`Cue ${cues[n - 1].n} taken back.`);
  }, [gone, n]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab") walking.current = true;
      const at = e.target as HTMLElement;
      const box = root.current?.getBoundingClientRect();
      if (!box || box.bottom < 200 || box.top > innerHeight - 200) return;
      if (e.ctrlKey || e.metaKey || e.altKey || at.closest("input, textarea, select")) return;
      // Space is Go, unless somebody walks through the buttons with the Tab key.
      if (e.code === "Space" && !(walking.current && at.closest("a, button"))) {
        e.preventDefault();
        if (!e.repeat) go();
      }
      if (e.key === "Backspace" && !e.repeat) {
        e.preventDefault();
        back();
      }
    };
    // A button that was clicked keeps the focus and would answer to the release of the key.
    const up = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (e.code === "Space" && !walking.current && at.matches("button")) e.preventDefault();
    };
    const point = () => {
      walking.current = false;
    };
    addEventListener("pointerdown", point);
    addEventListener("keydown", key);
    addEventListener("keyup", up);
    return () => {
      removeEventListener("pointerdown", point);
      removeEventListener("keydown", key);
      removeEventListener("keyup", up);
    };
  }, [go, back]);

  const addNote = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes([{ id: notes.length, cue: n, text }, ...notes]);
    setDraft("");
  };

  const picture = pictures[n];
  const showGhost = armed || picked !== undefined;
  const target = shown ? pictures[shown.n] : undefined;
  const label = useMemo(() => {
    const flown = Object.entries(picture.bars)
      .filter(([, on]) => on)
      .map(([name]) => name);
    const people = rooms.filter((r) => entrance(r.who, gone, 0).on).map((r) => r.part);
    return `The stage in section. In the picture: ${flown.join(", ") || "no scenery"}. On stage: ${people.join(", ") || "nobody"}.`;
  }, [picture, gone]);

  const act = n < 13 ? "Act one" : n < 14 ? "Interval" : "Act two";
  const lateWord = Math.abs(late) < 1 ? "On time" : `${span(late)} ${late > 0 ? "late" : "early"}`;

  return (
    <div ref={root} className={s.board}>
      <header className={s.title}>
        <h1>Low Water</h1>
        <p>
          {act}
          <span>, performance 12</span>
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={loud}
          className={s.sound}
          onClick={() => {
            if (loud) sound.current?.off();
            else sound.current?.on();
            setLoud(!loud);
          }}
        >
          {loud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          Sound {loud ? "on" : "off"}
        </button>
      </header>

      <div className={s.time}>
        <p className={s.clock} role="timer" aria-label={`Clock ${clock(now, false)}`}>
          {clock(now)}
        </p>
        <p className={s.late} data-late={late >= 1 || undefined}>
          <strong>{lateWord}</strong>
          <span>Curtain down {clock(down + late, false)}</span>
        </p>
      </div>

      <Stage
        svg={svg}
        start={startValues}
        label={label}
        now={picture}
        then={showGhost ? target : undefined}
        noise={noise}
      />

      <div className={s.control}>
        <div className={s.next}>
          {shown ? (
            <>
              <p className={s.when}>
                {picked === undefined ? (
                  <>Next, {wait >= 0 ? `in ${span(wait)}` : `due ${span(wait)} ago`}</>
                ) : (
                  <>
                    Planned for {clock(shown.at)}
                    <button type="button" onClick={() => setPicked(undefined)}>
                      Show next
                    </button>
                  </>
                )}
              </p>
              <h2>
                <span>{shown.n}</span> {shown.name}
              </h2>
              <dl className={s.orders} data-armed={(armed && picked === undefined) || undefined}>
                {depts
                  .filter((d) => shown.calls[d.id])
                  .map((d) => (
                    <div key={d.id} data-dept={d.id}>
                      <dt>{d.name}</dt>
                      <dd>{shown.calls[d.id]}</dd>
                    </div>
                  ))}
              </dl>
            </>
          ) : (
            <>
              <p className={s.when}>All 21 cues are gone</p>
              <h2>Curtain down</h2>
              <p className={s.over}>
                The last cue went {span(late)} {late < 0 ? "early" : "late"}. Good night.
              </p>
            </>
          )}
        </div>
        <button type="button" className={s.back} onClick={back} disabled={!n}>
          <Undo2 aria-hidden="true" />
          Back
        </button>
        <button
          type="button"
          className={s.standby}
          aria-pressed={armed}
          disabled={!next}
          onClick={() => {
            setPicked(undefined);
            setArmed(!armed);
          }}
        >
          Stand by
        </button>
        <button type="button" className={s.go} data-armed={armed || undefined} onClick={go}>
          <span key={`${n}-${slip}`} className={s.guard} data-on={news !== "" || undefined} />
          {next ? (
            <>
              <b>Go</b>
              <span>Cue {next.n}</span>
            </>
          ) : (
            <span>Run it again</span>
          )}
        </button>
        <p className={s.hint}>
          <kbd>Space</kbd> go <kbd>Backspace</kbd> back
        </p>
        <p className={s.srOnly} role="status">
          {news}
        </p>
      </div>

      <section className={s.cues} aria-labelledby="cue-list">
        <div className={s.head}>
          <h2 id="cue-list">Cues</h2>
          {depts.map((d) => (
            <span key={d.id} data-dept={d.id} aria-hidden="true">
              {d.name}
            </span>
          ))}
          <span aria-hidden="true">Plan</span>
          <span aria-hidden="true">Tonight</span>
        </div>
        <ol ref={list}>
          {cues.map((cue, i) => {
            const off = i < n ? gone[i] - cue.at : 0;
            const tonight = i < n ? `${off < 0 ? "−" : "+"}${span(off)}` : i === n ? "Next" : "";
            return (
              <li key={cue.n}>
                <button
                  type="button"
                  className={s.cue}
                  data-gone={i < n || undefined}
                  aria-current={i === n ? "step" : undefined}
                  aria-pressed={picked === i}
                  onClick={() => setPicked(picked === i || i === n ? undefined : i)}
                >
                  <span className={s.num}>{cue.n}</span>
                  <span className={s.name}>{cue.name}</span>
                  {depts.map((d) => (
                    <i key={d.id} data-dept={cue.calls[d.id] ? d.id : undefined}>
                      {cue.calls[d.id] && <span className={s.srOnly}>{d.name},</span>}
                    </i>
                  ))}
                  <span className={s.plan}>{clock(cue.at)}</span>
                  <span className={s.tonight}>{tonight}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={s.calls} aria-labelledby="calls">
        <h2 id="calls">Dressing rooms</h2>
        <ul>
          {rooms.map((r) => {
            const e = entrance(r.who, gone, now);
            const mine = called[r.who];
            const done = !e.on && mine?.cue === e.cue ? mine : undefined;
            const cue = e.cue;
            return (
              <li key={r.who}>
                <span className={s.room}>{r.room}</span>
                <span className={s.part}>
                  {r.part} <small>{r.player}</small>
                </span>
                <span className={s.where} data-on={e.on || undefined}>
                  {e.on
                    ? "On stage"
                    : cue
                      ? `Cue ${cue}, ${e.inside > 0 ? `in ${span(e.inside)}` : "now"}`
                      : "Free to go"}
                </span>
                {cue ? (
                  <button
                    type="button"
                    className={s.call}
                    data-soon={(!done && e.inside < 300) || undefined}
                    disabled={!!done}
                    onClick={() => {
                      setCalled({ ...called, [r.who]: { cue, at: now } });
                      setNews(`Room ${r.room} called for cue ${cue}.`);
                    }}
                  >
                    {done ? `Called ${clock(done.at, false)}` : "Call"}
                    {!done && <span className={s.srOnly}> room {r.room}</span>}
                  </button>
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.notes} aria-labelledby="notes">
        <h2 id="notes">Notes</h2>
        <form onSubmit={addNote}>
          <input
            aria-label={`Note for cue ${n}`}
            placeholder={`Note for cue ${n}`}
            value={draft}
            maxLength={120}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
        <ul>
          {notes.map((note) => (
            <li key={note.id}>
              <span>{note.cue}</span> {note.text}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
