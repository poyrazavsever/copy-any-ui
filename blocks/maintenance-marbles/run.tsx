"use client";

import { ArrowRight, ArrowUp, Volume2, VolumeX } from "lucide-react";
import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { clock, DONE, jobs, LEFT } from "./jobs";
import s from "./maintenance-marbles.module.css";
import { Runner } from "./runner";
import { makeSound } from "./sound";
import { BIG, compact, JOBS, type Track, wide } from "./track";

const tracks = [wide, compact];

/** The page above the floor: words on the left, the run on the right, the tube under both. */
export function Run({
  onWide,
  onCompact,
  works,
  mail,
  children,
}: {
  onWide: ReactNode;
  onCompact: ReactNode;
  works: ReactNode;
  mail: ReactNode;
  children: ReactNode;
}) {
  const stages = useRef<(HTMLDivElement | null)[]>([null, null]);
  const runner = useRef<Runner | null>(null);
  const sound = useRef<ReturnType<typeof makeSound> | null>(null);
  const [loud, setLoud] = useState(false);
  const [done, setDone] = useState(DONE);
  const [ends, setEnds] = useState([0, 0]);
  const [left, setLeft] = useState(LEFT);
  const [pick, setPick] = useState<number | null>(null);
  const count = useRef(DONE);

  useEffect(() => {
    const small = matchMedia("(max-width: 1099px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let wait: ReturnType<typeof setTimeout>;
    const begin = () => {
      runner.current?.close();
      clearTimeout(wait);
      const which = small.matches ? 1 : 0;
      const stage = stages.current[which];
      if (!stage) return;
      const run = new Runner({
        stage,
        track: tracks[which],
        calm: still.matches,
        done: count.current,
        onHome: (n) => {
          count.current = n;
          setDone(n);
        },
        onHit: (...hit) => sound.current?.play(...hit),
      });
      run.paint();
      setEnds([0, 0]);
      runner.current = run;
      // One job ends while you look: the marble in the lift goes on its way.
      wait = setTimeout(() => run.start(), 900);
    };
    begin();
    small.addEventListener("change", begin);
    still.addEventListener("change", begin);
    return () => {
      small.removeEventListener("change", begin);
      still.removeEventListener("change", begin);
      clearTimeout(wait);
      runner.current?.close();
      runner.current = null;
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  useEffect(() => {
    const from = performance.now();
    const beat = setInterval(() => {
      if (!document.hidden) setLeft(LEFT - Math.floor((performance.now() - from) / 1000));
    }, 1000);
    return () => clearInterval(beat);
  }, []);

  const drop = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button, input")) return;
    const box = e.currentTarget.getBoundingClientRect();
    runner.current?.drop(e.clientX - box.left, e.clientY - box.top);
  };

  const toggleSound = () => {
    if (loud) {
      sound.current?.close();
      sound.current = null;
    } else {
      sound.current = makeSound();
      sound.current.play("chime", 0.6, 2);
    }
    setLoud(!loud);
  };

  const job = pick === null ? null : jobs[pick];

  return (
    <>
      <div className={s.hero}>
        <div className={s.words}>
          {children}
          <div className={s.acts}>
            <button type="button" className={s.send} onClick={() => runner.current?.send()}>
              Send a marble up
              <ArrowUp aria-hidden="true" />
            </button>
            <button
              type="button"
              className={s.sound}
              aria-pressed={loud}
              aria-label="Sound"
              onClick={toggleSound}
            >
              {loud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            </button>
          </div>
        </div>

        {tracks.map((track, i) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: the button above does the same
          // biome-ignore lint/a11y/useKeyWithClickEvents: the button above does the same
          <div
            key={track.kind}
            ref={(el) => {
              stages.current[i] = el;
            }}
            className={s.stage}
            data-kind={track.kind}
            onClick={drop}
          >
            {track.kind === "wide" ? onWide : onCompact}
            {track.switches.map((piece, n) => (
              <Lever
                key={piece.id}
                track={track}
                which={n}
                end={ends[n]}
                turn={(angle, held) => runner.current?.turn(n, angle, held)}
                settle={(end) => {
                  setEnds(ends.map((e, at) => (at === n ? end : e)));
                  runner.current?.turn(n, piece.ends[end], false);
                }}
              />
            ))}
            <Look track={track} done={done} pick={pick} setPick={setPick} />
          </div>
        ))}

        <div className={s.progress}>
          <p className={s.count} data-job={job ? "" : undefined}>
            {job && pick !== null ? (
              <>
                {job.name}
                <span>
                  {pick < done ? "done at" : "around"} {job.time}
                </span>
              </>
            ) : (
              `${done} of ${JOBS} jobs done`
            )}
          </p>
          <p className={s.left}>
            <span className={s.hidden}>Time left: </span>
            <time>{clock(left)}</time> to go
          </p>
        </div>
        <p className={s.hidden} role="status">
          {done > DONE ? `${jobs[done - 1].name} is finished. ${done} of ${JOBS} jobs done.` : ""}
        </p>
      </div>
      <div className={s.floor}>
        {works}
        <section aria-labelledby="jobs">
          <h2 id="jobs">What we are doing</h2>
          <ol className={s.jobs}>
            {jobs.map((job, i) => (
              <li key={job.name} data-tint={job.tint} data-done={i < done || undefined}>
                <span>{job.name}</span>
                <span className={s.hidden}>{i < done ? ", done at " : ", planned for "}</span>
                <time>{job.time}</time>
              </li>
            ))}
          </ol>
        </section>
        {mail}
      </div>
    </>
  );
}

/** The handle under a switch. Drag it like a lever, or click it over to the other side. */
function Lever({
  track,
  which,
  end,
  turn,
  settle,
}: {
  track: Track;
  which: number;
  end: number;
  turn: (angle: number, held: boolean) => void;
  settle: (end: 0 | 1) => void;
}) {
  const piece = track.switches[which];
  const hand = useRef<{ x: number; y: number; far: boolean; angle: number } | null>(null);
  const other = (1 - end) as 0 | 1;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stage = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const scale = stage.width / track.width;
    hand.current = {
      x: stage.left + piece.x * scale,
      y: stage.top + piece.y * scale,
      far: false,
      angle: piece.ends[end],
    };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const held = hand.current;
    if (!held) return;
    const angle = (Math.atan2(held.x - e.clientX, Math.max(4, e.clientY - held.y)) * 180) / Math.PI;
    const max = Math.abs(piece.ends[0]);
    const next = Math.min(max, Math.max(-max, angle));
    if (!held.far && Math.abs(next - piece.ends[end]) < 5) return;
    held.far = true;
    held.angle = next;
    turn(next, true);
  };
  const up = () => {
    const held = hand.current;
    hand.current = null;
    if (!held?.far) return settle(other);
    const near = (n: number) => Math.abs(piece.ends[n] - held.angle);
    settle(near(0) < near(1) ? 0 : 1);
  };

  return (
    <button
      type="button"
      className={s.lever}
      data-turn={piece.id}
      style={
        {
          "--x": piece.x,
          "--y": piece.y,
          rotate: `${piece.ends[piece.start]}deg`,
        } as CSSProperties
      }
      aria-label={`${piece.name}, ${piece.says[end]}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        hand.current = null;
        settle(end as 0 | 1);
      }}
      onKeyDown={(e) => {
        if (![" ", "Enter", "ArrowLeft", "ArrowRight"].includes(e.key) || e.repeat) return;
        e.preventDefault();
        settle(other);
      }}
    />
  );
}

/** Slide along the tube to read what every marble stands for. */
function Look({
  track,
  done,
  pick,
  setPick,
}: {
  track: Track;
  done: number;
  pick: number | null;
  setPick: (n: number | null) => void;
}) {
  const { x, y, to, yTo } = track.tube;
  const at = pick ?? done - 1;
  const job = jobs[at];
  const read = (e: PointerEvent<HTMLInputElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const slot = Math.floor(((e.clientX - box.left) / box.width) * JOBS);
    setPick(Math.min(JOBS - 1, Math.max(0, slot)));
  };
  const span = JOBS * 2 * BIG;
  const slope = (yTo - y) / (to - x);
  const cx = x + BIG + at * 2 * BIG;
  return (
    <>
      <input
        type="range"
        className={s.look}
        style={{ "--x": x, "--y": y, "--w": span } as CSSProperties}
        min={1}
        max={JOBS}
        value={at + 1}
        aria-label="Jobs in the tube"
        aria-valuetext={`Job ${at + 1} of ${JOBS}, ${job.name}, ${at < done ? "done at" : "around"} ${job.time}`}
        onChange={(e) => setPick(Number(e.target.value) - 1)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPick(at)}
        onBlur={() => setPick(null)}
        onPointerMove={read}
        onPointerDown={read}
        onPointerLeave={() => setPick(null)}
      />
      {pick !== null && (
        <i
          className={s.ring}
          data-coming={pick >= done || undefined}
          style={{ "--x": cx, "--y": y + slope * (cx - x) - BIG } as CSSProperties}
        />
      )}
    </>
  );
}

export function Letter() {
  const [state, setState] = useState<"" | "sent" | "wrong">("");
  const [mail, setMail] = useState("");
  if (state === "sent")
    return (
      <p className={s.sent} role="status">
        We will write to {mail} once, when the shop is open.
      </p>
    );
  return (
    <form
      className={s.letter}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setState(/^\S+@\S+\.\S+$/.test(mail) ? "sent" : "wrong");
      }}
    >
      <label htmlFor="marbles-mail">Your email</label>
      <div>
        <input
          id="marbles-mail"
          type="email"
          autoComplete="email"
          value={mail}
          onChange={(e) => {
            setMail(e.target.value);
            setState("");
          }}
          aria-invalid={state === "wrong"}
          aria-describedby="marbles-note"
        />
        <button type="submit">
          Tell me
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <p id="marbles-note" role={state === "wrong" ? "alert" : undefined}>
        {state === "wrong"
          ? "This address is not complete. It needs an @ and a dot."
          : "One email, then we forget your address."}
      </p>
    </form>
  );
}
