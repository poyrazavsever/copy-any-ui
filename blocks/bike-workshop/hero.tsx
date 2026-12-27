"use client";

import { Minus, Plus, Volume2, VolumeX } from "lucide-react";
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  ArmArt,
  board,
  CassetteArt,
  FrameArt,
  PedalArt,
  place,
  RingArt,
  Stand,
  WheelArt,
} from "./bike";
import s from "./bike-workshop.module.css";
import { Drive } from "./coast";
import { COGS, CRANK, chainRun, development, PITCH, pitchRadius, RING, seated } from "./drive";

const START = COGS.length - 4;
const first = chainRun(pitchRadius(COGS[START]));
const deg = (rad: number) => `rotate(${rad}rad)`;
const rest = new Drive();
const ARM = 170;

type Part = "crank" | "rear" | "front";

/** One dry click, made on the spot. */
function click(audio: AudioContext, loud: number) {
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const level = audio.createGain();
  tone.type = "square";
  tone.frequency.setValueAtTime(2600, now);
  tone.frequency.exponentialRampToValueAtTime(900, now + 0.012);
  level.gain.setValueAtTime(loud, now);
  level.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
  tone.connect(level).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.03);
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLSpanElement>(null);
  const drive = useRef<Drive | null>(null);
  const wake = useRef(() => {});
  const audio = useRef<AudioContext | null>(null);
  const calm = useRef(false);
  const [gear, setGear] = useState(START);
  const [sound, setSound] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const bike = new Drive();
    drive.current = bike;
    calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const get = (name: string) => box.querySelector<HTMLElement>(`[data-part="${name}"]`);
    const parts = Object.fromEntries(
      ["rear", "front", "cassette", "ring", "arm", "farArm", "pedal", "farPedal"].map((n) => [
        n,
        get(n),
      ]),
    );
    const spin = (["rear", "front"] as const).map((n) => ({
      n,
      spokes: parts[n]?.querySelector<SVGElement>("[data-spokes]"),
      blur: parts[n]?.querySelector<SVGElement>("[data-blur]"),
      last: -1,
    }));
    const chain = [...box.querySelectorAll<SVGPathElement>("[data-chain]")];
    const jockeys = [...box.querySelectorAll<SVGGElement>("[data-jockey]")];
    const cage = box.querySelector<SVGPathElement>("[data-cage]");
    let frame = 0;
    let last = 0;
    let near = true;
    let heard = 0;
    let pulse = 0;

    const draw = (line: boolean) => {
      const turn = (n: string, a: number) => {
        const el = parts[n];
        if (el) el.style.transform = deg(a);
      };
      turn("rear", bike.rear);
      turn("front", bike.front);
      turn("cassette", bike.cassette);
      turn("ring", bike.ring);
      turn("arm", bike.crank);
      turn("farArm", bike.crank + Math.PI);
      turn("pedal", -bike.crank);
      turn("farPedal", -bike.crank - Math.PI);
      for (const w of spin) {
        const speed = Math.abs(w.n === "rear" ? bike.rearSpeed : bike.frontSpeed);
        const soft = Math.round(Math.min(1, Math.max(0, (speed - 5) / 12)) * 20) / 20;
        if (soft === w.last) continue;
        w.last = soft;
        if (w.spokes) w.spokes.style.opacity = String(1 - soft * 0.72);
        if (w.blur) w.blur.style.opacity = String(soft);
      }
      for (const p of chain) {
        if (line) p.setAttribute("d", bike.run.d);
        p.style.strokeDashoffset = String(-(bike.chain % (PITCH * 2)) + Number(p.dataset.chain));
      }
      if (line) {
        const { guide, tension } = bike.run;
        cage?.setAttribute("d", `M${guide.x} ${guide.y}L${tension.x} ${tension.y}`);
      }
      const { guide, tension } = bike.run;
      const roll = bike.crank * (RING / 11);
      jockeys.forEach((j, i) => {
        const at = i ? tension : guide;
        j.setAttribute(
          "transform",
          `translate(${at.x} ${at.y}) rotate(${((i ? roll : -roll) * 180) / Math.PI})`,
        );
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const line = bike.step(dt);
      draw(line);
      const fresh = bike.ticks - heard;
      heard = bike.ticks;
      if (fresh > 0) {
        pulse = 1;
        if (audio.current?.state === "running") click(audio.current, 0.05);
      } else pulse *= Math.exp(-dt * 16);
      if (stop.current) stop.current.style.transform = `scale(${1 + pulse * 0.28})`;
      if (near && !document.hidden && (!bike.still || pulse > 0.01)) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        if (stop.current) stop.current.style.transform = "";
      }
    };
    wake.current = () => {
      if (frame || !near || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      wake.current();
    });
    seen.observe(box);
    const shown = () => wake.current();
    document.addEventListener("visibilitychange", shown);

    // Somebody was turning it just before you came in.
    let let_go: ReturnType<typeof setTimeout> | undefined;
    if (!calm.current) {
      bike.pedalling = true;
      wake.current();
      let_go = setTimeout(() => {
        bike.pedalling = false;
      }, 1500);
    }
    return () => {
      clearTimeout(let_go);
      cancelAnimationFrame(frame);
      seen.disconnect();
      document.removeEventListener("visibilitychange", shown);
      drive.current = null;
    };
  }, []);

  useEffect(() => () => void audio.current?.close(), []);

  const pressed = useRef(0);
  const soon = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pedal = useCallback((on: boolean) => {
    const bike = drive.current;
    if (!bike) return;
    clearTimeout(soon.current);
    if (on) {
      pressed.current = performance.now();
      setDown(true);
      if (calm.current) {
        // No turning: one quarter turn at a time, shown at rest.
        bike.crank += Math.PI / 2;
        bike.rear += (Math.PI / 2) * (RING / COGS[bike.gear]);
        bike.cassette += (Math.PI / 2) * (RING / COGS[bike.gear]);
      } else bike.pedalling = true;
      wake.current();
      return;
    }
    setDown(false);
    // A short press still gives one good push.
    soon.current = setTimeout(
      () => {
        bike.pedalling = false;
      },
      Math.max(0, 900 - (performance.now() - pressed.current)),
    );
  }, []);

  const change = (to: number) => {
    const next = Math.min(COGS.length - 1, Math.max(0, to));
    setGear(next);
    drive.current?.shift(next);
    wake.current();
  };

  const listen = () => {
    if (!sound) {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } else void audio.current?.suspend();
    setSound(!sound);
  };

  const hold = useRef<{ part: Part; last: number } | null>(null);
  const angle = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  };
  const grip = (part: Part) => ({
    onPointerDown(e: PointerEvent<HTMLElement>) {
      const bike = drive.current;
      if (!bike || e.button || calm.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      hold.current = { part, last: angle(e) };
      bike.pedalling = false;
      bike.hand = { part, at: bike[part] };
      wake.current();
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const bike = drive.current;
      if (!hold.current || !bike?.hand) return;
      const now = angle(e);
      let by = now - hold.current.last;
      if (by > Math.PI) by -= Math.PI * 2;
      if (by < -Math.PI) by += Math.PI * 2;
      hold.current.last = now;
      bike.hand.at += by;
    },
    onPointerUp: free,
    onPointerCancel: free,
  });
  function free() {
    hold.current = null;
    if (drive.current) drive.current.hand = null;
  }

  const cog = COGS[gear];
  const ringTurn = seated(first.ring, RING, 0) + rest.crank;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">
        Quiet again by Friday
        <span ref={stop} className={s.fullStop}>
          .
        </span>
      </h1>

      <div className={s.heroText}>
        <p>
          Bring us the creak, the click or the wobble. In by Wednesday, out by Friday, and the only
          thing left ticking is the freewheel.
        </p>
        <a className={s.button} href="#book">
          Book a drop-off
        </a>
      </div>

      <div className={s.stageWrap}>
        <div className={s.stage} ref={stage}>
          <Stand />
          <div className={s.part} style={place(CRANK.x, CRANK.y, 200)}>
            <div data-part="farArm" style={{ transform: deg(rest.crank + Math.PI) }}>
              <ArmArt far />
              <div
                className={s.pedalSpot}
                data-part="farPedal"
                style={{ transform: deg(-rest.crank - Math.PI) }}
              >
                <PedalArt />
              </div>
            </div>
          </div>
          <div className={s.part} style={place(0, 0, 345)}>
            <div data-part="rear" style={{ transform: deg(rest.rear) }}>
              <WheelArt rear />
            </div>
            <i className={s.gloss} />
          </div>
          <div className={s.part} style={place(985, 0, 345)}>
            <div data-part="front" style={{ transform: deg(rest.front) }}>
              <WheelArt />
            </div>
            <i className={s.gloss} />
          </div>
          <FrameArt />
          <div className={s.part} style={place(0, 0, 80)}>
            <div data-part="cassette" style={{ transform: deg(rest.cassette) }}>
              <CassetteArt />
            </div>
          </div>
          <div className={s.part} style={place(CRANK.x, CRANK.y, 110)}>
            <div data-part="ring" style={{ transform: deg(ringTurn) }}>
              <RingArt />
            </div>
          </div>
          <svg className={s.layer} viewBox={board} aria-hidden="true">
            <g>
              <path
                className={s.chainInner}
                data-chain={PITCH}
                d={first.d}
                strokeDashoffset={PITCH}
              />
              <path className={s.chainOuter} data-chain="0" d={first.d} />
              <path className={s.chainPins} data-chain="0" d={first.d} />
            </g>
            <path className={s.mech} d="M4 22C-10 34-12 48 0 58L14 72" />
            {[first.guide, first.tension].map((at, i) => (
              <g key={i ? "tension" : "guide"} data-jockey transform={`translate(${at.x} ${at.y})`}>
                <circle r="19" className={s.jockey} />
                <path d="M-12 0H12M0 -12V12" className={s.jockeyCut} />
              </g>
            ))}
            <path
              data-cage
              className={s.cage}
              d={`M${first.guide.x} ${first.guide.y}L${first.tension.x} ${first.tension.y}`}
            />
          </svg>
          <div className={s.part} style={place(CRANK.x, CRANK.y, 200)}>
            <div data-part="arm" style={{ transform: deg(rest.crank) }}>
              <ArmArt />
              <div
                className={s.pedalSpot}
                data-part="pedal"
                style={{ transform: deg(-rest.crank) }}
              >
                <PedalArt />
              </div>
            </div>
          </div>
          <div className={s.grip} style={place(0, 0, 340)} {...grip("rear")} />
          <div className={s.grip} style={place(985, 0, 340)} {...grip("front")} />
          <div
            className={s.crankGrip}
            style={place(CRANK.x, CRANK.y, ARM + 40)}
            {...grip("crank")}
          />
        </div>
      </div>

      <div className={s.pedals}>
        <button
          type="button"
          className={s.push}
          data-down={down || undefined}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pedal(true);
          }}
          onPointerUp={() => pedal(false)}
          onPointerCancel={() => pedal(false)}
          onKeyDown={(e) => {
            if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
            e.preventDefault();
            pedal(true);
          }}
          onKeyUp={(e) => (e.key === " " || e.key === "Enter") && pedal(false)}
          onBlur={() => down && pedal(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          Hold to pedal
        </button>
        <fieldset className={s.shifter} aria-label="Gear">
          <button
            type="button"
            onClick={() => change(gear - 1)}
            disabled={gear === 0}
            aria-label="Easier gear"
          >
            <Minus aria-hidden="true" />
          </button>
          <output aria-live="polite">
            <span className={s.srOnly}>Gear </span>
            {RING} × {cog}
          </output>
          <button
            type="button"
            onClick={() => change(gear + 1)}
            disabled={gear === COGS.length - 1}
            aria-label="Harder gear"
          >
            <Plus aria-hidden="true" />
          </button>
        </fieldset>
        <button
          type="button"
          className={s.listen}
          aria-pressed={sound}
          aria-label="Sound of the freewheel"
          onClick={listen}
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <p>{development(RING, cog).toFixed(1)} m for every turn of the pedals</p>
      </div>
    </section>
  );
}
