"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-breath.module.css";
import { breathAt, clock, cycle, days, later, length, type Pattern, patterns, TODAY } from "./data";
import { orb } from "./orb";
import { type Reading, Stress } from "./stress";

type Phase = "idle" | "going" | "paused" | "done";

/** Half the canvas, counted in resting radii: the halo and the rings need the room. */
const WIDE = 1.72;
const REST = 0.4;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const BEATS = [2, 3, 1, 4, 5, 2, 0, 3, 6, 4, 1, 2, 5, 3, 0, 2, 4, 6, 3, 1, 2, 4, 5, 2, 1, 3];

const wave = (p: Pattern) => {
  const all = cycle(p);
  return Array.from({ length: 61 }, (_, i) => {
    const { level } = breathAt(p, (i / 60) * all * 0.9999);
    return `${i ? "L" : "M"}${((i / 60) * 100).toFixed(1)} ${(100 - level * 100).toFixed(1)}`;
  }).join("");
};
const waves = patterns.map(wave);

export function Morning() {
  const [day, setDay] = useState(TODAY);
  const [pick, setPick] = useState(1);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState({ say: "", left: 0, breath: 1, time: 0 });
  const [log, setLog] = useState<Reading[]>([]);
  const [heart, setHeart] = useState({ now: days[TODAY].heart, beats: BEATS });

  const pattern = patterns[pick];
  const today = days[day];
  const start = days[TODAY].stress[days[TODAY].stress.length - 1];
  const stress = log[log.length - 1]?.v ?? start;

  const page = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** The running session: `before` and `from` are where the stress line stood when it began. */
  const run = useRef({ time: 0, before: 0, from: start, level: REST, slip: 0, sent: -1 });
  const now = useRef({ phase, pattern, pick });
  now.current = { phase, pattern, pick };

  useEffect(() => {
    const root = page.current;
    const face = canvas.current;
    if (!root || !face) return;
    const body = orb(face, WIDE);
    if (body) root.dataset.gl = "";
    const slow = calm();
    const glow = [...patterns[1].glow];
    let parts: { el: HTMLElement; w: number; h: number }[] = [];
    let frame = 0;
    let then = 0;
    let clockwork = 0;
    let seen = true;

    const measure = () => {
      body?.size();
      parts = [...root.querySelectorAll<HTMLElement>("[data-swell]")].map((el) => ({
        el,
        w: el.offsetWidth || 1,
        h: el.offsetHeight || 1,
      }));
    };

    const tell = (time: number, p: Pattern) => {
      const r = run.current;
      const second = Math.floor(time);
      if (second === r.sent) return;
      r.sent = second;
      const { step: st, left, level } = breathAt(p, time);
      setStep({
        say: st.say,
        left: Math.ceil(left - 0.001),
        breath: Math.floor(time / cycle(p)) + 1,
        time,
      });
      // In: the heart hurries a little. Out: it slows down. All of it sinks as you go on.
      const beat = days[TODAY].heart - 5 * Math.min(1, time / length(p)) + 5 * (level - 0.4);
      setHeart((h) => ({
        now: Math.round(beat),
        beats: [...h.beats.slice(1), Math.max(0, beat - days[TODAY].heart + 6)],
      }));
    };

    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - (then || t)) / 1000);
      then = t;
      if (!seen) return;
      clockwork += dt;
      const { phase: ph, pattern: p, pick: n } = now.current;
      const r = run.current;
      let aim = REST + Math.sin(clockwork * 0.7) * 0.05;
      if (ph === "going") {
        r.time += dt;
        const all = length(p);
        if (r.time >= all) {
          r.time = all;
          setPhase("done");
          now.current.phase = "done";
        }
        tell(Math.min(r.time, all - 0.01), p);
        aim = breathAt(p, Math.min(r.time, all - 0.001)).level;
        const part = r.time / all;
        const drop = Math.min(p.ease, r.from - 18);
        const v =
          r.from -
          (drop * (1 - Math.exp(-2.6 * part))) / (1 - Math.exp(-2.6)) +
          Math.sin(aim * Math.PI) * 0.4;
        setLog((l) => {
          const last = l[l.length - 1];
          if (last && r.before + r.time - last.t < 0.12 && part < 1) return l;
          return [...l, { t: r.before + r.time, v }];
        });
      }
      if (slow) aim = REST;
      // A change of pattern starts from where the shapes are, never with a jump.
      if (r.slip === Number.POSITIVE_INFINITY) r.slip = r.level - aim;
      r.slip *= Math.exp(-dt * 2.6);
      r.level = aim + r.slip;
      const level = r.level;

      for (let i = 0; i < 3; i++) glow[i] += (p.glow[i] - glow[i]) * (1 - Math.exp(-dt * 4));
      body?.draw(0.88 + level * 0.24, level, slow ? 0 : clockwork, glow);
      for (const { el, w, h } of parts) {
        const g = level * 9;
        el.style.transform = `scale(${(1 + g / w).toFixed(5)},${(1 + g / h).toFixed(5)})`;
      }
      root.querySelectorAll<HTMLElement>("[data-lit]").forEach((el, i) => {
        el.style.opacity = i === n ? (0.35 + level * 0.65).toFixed(3) : "";
      });
      const dot = root.querySelectorAll<HTMLElement>("[data-dot]")[n];
      if (dot) {
        const x = ph === "idle" || ph === "done" ? 0 : (r.time % cycle(p)) / cycle(p);
        const up = ph === "idle" || ph === "done" ? 0 : breathAt(p, r.time).level;
        dot.style.transform = `translate(${(x * 100).toFixed(2)}cqw,${(100 - up * 100).toFixed(2)}cqh)`;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    io.observe(root);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const begin = () => {
    const r = run.current;
    r.before = log[log.length - 1]?.t ?? 0;
    r.from = stress;
    r.time = 0;
    r.sent = -1;
    r.slip = Number.POSITIVE_INFINITY;
    setPhase("going");
  };
  const press = () => {
    setDay(TODAY);
    if (phase === "going") {
      run.current.slip = Number.POSITIVE_INFINITY;
      setPhase("paused");
    } else if (phase === "paused") {
      run.current.slip = Number.POSITIVE_INFINITY;
      setPhase("going");
    } else begin();
  };
  const choose = (i: number) => {
    if (i === pick) return;
    setPick(i);
    if (phase === "going") begin();
    else {
      run.current.slip = Number.POSITIVE_INFINITY;
      setPhase("idle");
    }
  };

  const busy = phase === "going" || phase === "paused";
  const [deep, light, dream] = today.sleep;
  const night = deep + light + dream;
  const peak = Math.max(...today.stress);
  const isToday = day === TODAY;
  const shown = isToday ? Math.round(stress) : peak;
  const heartNow = isToday ? heart.now : today.heart;
  const span = busy
    ? run.current.before + length(pattern)
    : Math.max(log[log.length - 1]?.t ?? 0, 1);
  const lost = Math.round(run.current.from - stress);

  return (
    <div ref={page} className={s.page} data-glow={pattern.id} data-phase={phase}>
      <header className={s.top}>
        <a href="#home" className={s.brand}>
          Lullwater
        </a>
        <nav aria-label="Main">
          <a href="#today" aria-current="page">
            Today
          </a>
          <a href="#nights">Nights</a>
          <a href="#journal" className={s.extra}>
            Journal
          </a>
        </nav>
        <a href="#account" className={s.me} aria-label="Ines Kade, your account">
          IK
        </a>
      </header>

      <div className={s.hello}>
        <h1>Good morning, Ines</h1>
        <p>
          {!isToday
            ? `${today.long} was at its worst around ${today.from + today.stress.indexOf(peak)}:00.`
            : log.length > 0
              ? "Your shoulders can come down now."
              : "Your stress has been climbing since six."}
        </p>
      </div>

      <section className={s.dark} aria-label="Breathing">
        <div className={s.orb}>
          <div aria-hidden="true">
            <i className={s.disc} />
            <canvas ref={canvas} />
          </div>
          <div className={s.above}>
            {busy ? (
              <>
                <p>{phase === "paused" ? "Paused" : step.say}</p>
                <b className={s.count}>{step.left}</b>
              </>
            ) : phase === "done" ? (
              <>
                <p>Stress went down by</p>
                <b className={s.count}>{lost}</b>
              </>
            ) : (
              <>
                <p>{pattern.name}</p>
                <b className={s.count}>{clock(length(pattern))}</b>
              </>
            )}
          </div>
          <div className={s.below}>
            <button type="button" onClick={press}>
              {phase === "going" ? (
                <Pause aria-hidden="true" />
              ) : phase === "done" ? (
                <RotateCcw aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
              {phase === "going"
                ? "Pause"
                : phase === "paused"
                  ? "Go on"
                  : phase === "done"
                    ? "Again"
                    : "Breathe"}
            </button>
            <p>
              {busy
                ? `${clock(Math.max(0, length(pattern) - step.time))} left`
                : `${pattern.breaths} breaths`}
            </p>
          </div>
          <p className={s.srOnly} aria-live="polite">
            {phase === "going" ? step.say : phase === "done" ? "Finished" : ""}
          </p>
        </div>

        <fieldset className={s.tiles}>
          <legend>Choose a rhythm</legend>
          {patterns.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={s.tile}
              data-glow={p.id}
              aria-pressed={i === pick}
              onClick={() => choose(i)}
            >
              <i className={s.glass} data-swell="" aria-hidden="true">
                <i data-lit="" />
              </i>
              <strong>{p.name}</strong>
              <span className={s.good}>{p.good}</span>
              <span className={s.ratio}>
                {p.steps.map((st, k) => (
                  <b key={st.say}>
                    {k > 0 && <i aria-hidden="true">·</i>}
                    <span className={s.srOnly}>{st.say} </span>
                    {st.secs}
                  </b>
                ))}
              </span>
              <span className={s.wave} aria-hidden="true">
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d={waves[i]} />
                </svg>
                <i data-dot="" />
              </span>
            </button>
          ))}
        </fieldset>
      </section>

      <div className={s.panels}>
        <fieldset className={s.days}>
          <legend>June</legend>
          {days.map((d, i) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={i === day}
              aria-label={`${d.long} ${d.date} June`}
              onClick={() => setDay(i)}
            >
              <b>{d.date}</b>
              <span>{i === TODAY ? "Today" : d.short}</span>
            </button>
          ))}
          {later.map((d) => (
            <button
              key={d.date}
              type="button"
              disabled
              aria-label={`${d.date} June, still to come`}
            >
              <b>{d.date}</b>
              <span>{d.short}</span>
            </button>
          ))}
        </fieldset>

        <section className={`${s.card} ${s.stress}`} aria-label="Stress">
          <i data-swell="" aria-hidden="true" />
          <div className={s.figure}>
            <h2>{isToday ? "Stress now" : "Highest stress"}</h2>
            <p>
              <b>{shown}</b> of 100
            </p>
          </div>
          <Stress day={today} log={isToday ? log : null} span={span} />
        </section>

        <section className={s.card} aria-label="Sleep">
          <i data-swell="" aria-hidden="true" />
          <div className={s.figure}>
            <h2>Sleep</h2>
            <p>
              <b>{Math.floor(night / 60)}</b> h <b>{night % 60}</b> min
            </p>
          </div>
          <div className={s.night}>
            {(
              [
                ["Deep", deep],
                ["Light", light],
                ["Dream", dream],
              ] as const
            ).map(([name, min]) => (
              <span key={name} style={{ flexGrow: min }}>
                <i aria-hidden="true" />
                {name}
              </span>
            ))}
          </div>
        </section>

        <section className={s.card} aria-label="Heart">
          <i data-swell="" aria-hidden="true" />
          <div className={s.figure}>
            <h2>Heart</h2>
            <p>
              <b>{heartNow}</b> beats a minute
            </p>
          </div>
          <div className={s.beats} aria-hidden="true">
            {(isToday ? heart.beats : BEATS).map((v, i) => (
              <i
                // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of bars
                key={i}
                style={{ transform: `scaleY(${(0.2 + (v / 9) * 0.8).toFixed(3)})` }}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
