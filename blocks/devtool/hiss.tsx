"use client";

import { ArrowUpRight, AudioLines, Box, Info, Pause, Play } from "lucide-react";
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import s from "./devtool.module.css";

type Deck = {
  ctx: AudioContext;
  wobble: GainNode;
  hiss: GainNode;
  timer: number;
};

/** A short loop in A minor: semitones from A3, one per half beat. null rests. */
const TUNE = [0, 7, 12, 15, 14, 12, 7, null, -4, 3, 8, 12, 10, 8, 3, null];
const BEAT = 0.29;

function startDeck(wobble: number, hiss: number): Deck {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0.32;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  tone.connect(out).connect(ctx.destination);

  // Uneven pitch: a slow wow and a faster flutter bend every note together.
  const bend = ctx.createGain();
  bend.gain.value = wobble * 0.9;
  for (const [f, g] of [
    [0.55, 38],
    [5.3, 9],
  ]) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = f;
    depth.gain.value = g;
    lfo.connect(depth).connect(bend);
    lfo.start();
  }

  const noise = ctx.createBufferSource();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  noise.buffer = buffer;
  noise.loop = true;
  const high = ctx.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 3200;
  const level = ctx.createGain();
  level.gain.value = hiss * 0.0016;
  noise.connect(high).connect(level).connect(ctx.destination);
  noise.start();

  let n = 0;
  let at = ctx.currentTime + 0.08;
  const plan = () => {
    while (at < ctx.currentTime + 0.5) {
      const semi = TUNE[n % TUNE.length];
      if (semi !== null) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = 220 * 2 ** (semi / 12);
        bend.connect(o.detune);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.7, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.9);
        o.connect(g).connect(tone);
        o.start(at);
        o.stop(at + 0.95);
      }
      n++;
      at += BEAT;
    }
  };
  plan();
  return { ctx, wobble: bend, hiss: level, timer: window.setInterval(plan, 120) };
}

function stop(deck: RefObject<Deck | null>) {
  if (!deck.current) return;
  clearInterval(deck.current.timer);
  deck.current.ctx.close();
  deck.current = null;
}

export function Hiss() {
  const deck = useRef<Deck | null>(null);
  const [playing, setPlaying] = useState(false);
  const [wobble, setWobble] = useState(45);
  const [hiss, setHiss] = useState(30);
  const [buy, setBuy] = useState<"idle" | "form" | "done">("idle");

  useEffect(() => () => stop(deck), []);

  const toggle = () => {
    if (playing) stop(deck);
    else deck.current = startDeck(wobble, hiss);
    setPlaying(!playing);
  };

  return (
    <section className={s.hiss} id="hiss" aria-labelledby="hiss-title">
      <p className={s.vertical}>Out this month</p>
      {/* Photo: compact cassette, rawpixel 5907587, CC0. Relabelled, stacked and graded for this page. */}
      {/* biome-ignore lint/performance/noImgElement: a small local webp, already sized */}
      <img
        className={s.photo}
        src="/blocks/devtool/cassettes.webp"
        width={820}
        height={1230}
        loading="lazy"
        alt="A pile of black compact cassettes labelled Hiss C60"
      />
      <div className={s.hissText}>
        <h2 id="hiss-title" className={s.title}>
          Hiss
        </h2>
        <ul className={s.facts}>
          <li>
            <Box aria-hidden="true" strokeWidth={1.25} />
            <p>
              <span>Runs on</span> macOS and Linux
            </p>
          </li>
          <li>
            <AudioLines aria-hidden="true" strokeWidth={1.25} />
            <p>
              <span>Opens in</span> any host that takes CLAP, VST3 or LV2
            </p>
          </li>
          <li>
            <Info aria-hidden="true" strokeWidth={1.25} />
            <p>
              <span>Does</span> what a tired cassette deck does to a clean recording: uneven pitch,
              soft highs and a bed of noise.
            </p>
          </li>
        </ul>

        <div className={s.deck}>
          <button type="button" className={s.play} onClick={toggle} aria-pressed={playing}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Stop" : "Hear it"}
          </button>
          <label>
            <span>Wobble</span>
            <input
              type="range"
              min={0}
              max={100}
              value={wobble}
              style={{ "--v": `${wobble}%` } as CSSProperties}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWobble(v);
                deck.current?.wobble.gain.setTargetAtTime(
                  v * 0.9,
                  deck.current.ctx.currentTime,
                  0.05,
                );
              }}
            />
          </label>
          <label>
            <span>Hiss</span>
            <input
              type="range"
              min={0}
              max={100}
              value={hiss}
              style={{ "--v": `${hiss}%` } as CSSProperties}
              onChange={(e) => {
                const v = Number(e.target.value);
                setHiss(v);
                deck.current?.hiss.gain.setTargetAtTime(
                  v * 0.0016,
                  deck.current.ctx.currentTime,
                  0.05,
                );
              }}
            />
          </label>
        </div>

        <div className={s.buy} aria-live="polite">
          {buy === "idle" && (
            <button type="button" className={s.solid} onClick={() => setBuy("form")}>
              Buy for $9 <ArrowUpRight aria-hidden="true" strokeWidth={1.25} />
            </button>
          )}
          {buy === "form" && (
            <form
              className={s.buyForm}
              onSubmit={(e) => {
                e.preventDefault();
                setBuy("done");
              }}
            >
              <label className={s.srOnly} htmlFor="octet-licence">
                Email for the licence
              </label>
              <input
                id="octet-licence"
                type="email"
                required
                placeholder="Email for the licence"
                autoComplete="email"
                // biome-ignore lint/a11y/noAutofocus: the field replaces the button that was just pressed
                autoFocus
              />
              <button type="submit" className={s.solid}>
                Send
              </button>
            </form>
          )}
          {buy === "done" && (
            <p className={s.done}>
              Check your inbox for the payment link. The licence never expires.
            </p>
          )}
        </div>
      </div>
      <Cassette playing={playing} />
    </section>
  );
}

/** Line drawing of the shell, standing on its side. The reels turn while the demo plays. */
function Cassette({ playing }: { playing: boolean }) {
  const reel = (cy: number) => (
    <g>
      <circle cx="190" cy={cy} r="42" />
      <g className={s.reel} style={{ transformOrigin: `190px ${cy}px` }}>
        <circle cx="190" cy={cy} r="24" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={`M190 ${cy - 24}v9`} transform={`rotate(${a} 190 ${cy})`} />
        ))}
      </g>
    </g>
  );
  return (
    <svg
      className={s.cassette}
      viewBox="0 0 330 520"
      fill="none"
      stroke="currentColor"
      data-playing={playing || undefined}
      aria-hidden="true"
    >
      <rect x="1" y="8" width="328" height="504" rx="10" />
      <path d="M28 8l4-7h78l4 7M28 512l4 7h78l4-7" />
      <path d="M1 86l70 18q8 3 8 11v290q0 8-8 11L1 434" />
      <path d="M92 32h210v456H92z" />
      <rect x="136" y="116" width="108" height="288" rx="54" />
      <rect x="160" y="212" width="60" height="96" rx="4" />
      {reel(166)}
      {reel(354)}
      {[
        [15, 24],
        [15, 496],
        [64, 260],
        [315, 24],
        [315, 496],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="8.5" />
          <path d={`M${x - 8.5} ${y}h17M${x} ${y - 8.5}v17`} />
        </g>
      ))}
      {[
        [20, 138],
        [28, 190],
        [28, 330],
        [20, 382],
      ].map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="10.5" />
      ))}
    </svg>
  );
}
