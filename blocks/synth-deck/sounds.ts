/** Sixteen sounds, all worked out from oscillators and noise. No recordings. */

type Out = { ctx: AudioContext; dry: AudioNode; echo: AudioNode; noise: AudioBuffer };
type Voice = (o: Out, t: number) => void;

export type Pad = { name: string; key: string; code: string; note?: boolean; play: Voice };

function envelope(o: Out, t: number, peak: number, length: number, rise = 0.002) {
  const g = o.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + rise);
  g.gain.exponentialRampToValueAtTime(0.0001, t + rise + length);
  return g;
}

function filter(o: Out, type: BiquadFilterType, freq: number, q = 0.7) {
  const f = o.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

function tone(o: Out, t: number, type: OscillatorType, from: number, to: number, slide: number) {
  const osc = o.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + slide);
  osc.start(t);
  return osc;
}

function hiss(
  o: Out,
  t: number,
  length: number,
  type: BiquadFilterType,
  freq: number,
  peak: number,
) {
  const src = o.ctx.createBufferSource();
  src.buffer = o.noise;
  src
    .connect(filter(o, type, freq, type === "bandpass" ? 1.4 : 0.7))
    .connect(envelope(o, t, peak, length))
    .connect(o.dry);
  src.start(t, (t * 7.3) % 1);
  src.stop(t + length + 0.05);
}

function drum(o: Out, t: number, from: number, to: number, length: number, peak: number) {
  const osc = tone(o, t, "sine", from, to, 0.09);
  osc.connect(envelope(o, t, peak, length)).connect(o.dry);
  osc.stop(t + length + 0.05);
}

const bass =
  (freq: number): Voice =>
  (o, t) => {
    const low = filter(o, "lowpass", 260, 5);
    low.frequency.setValueAtTime(1300, t);
    low.frequency.exponentialRampToValueAtTime(190, t + 0.2);
    const env = envelope(o, t, 0.5, 0.34, 0.006);
    for (const [type, f] of [
      ["sawtooth", freq],
      ["sine", freq],
    ] as const) {
      const osc = tone(o, t, type, f, f, 0);
      osc.connect(low);
      osc.stop(t + 0.4);
    }
    low.connect(env).connect(o.dry);
  };

const chord =
  (...notes: number[]): Voice =>
  (o, t) => {
    const low = filter(o, "lowpass", 900, 1.5);
    low.frequency.setValueAtTime(2600, t);
    low.frequency.exponentialRampToValueAtTime(500, t + 0.45);
    const env = envelope(o, t, 0.13, 0.7, 0.008);
    for (const n of notes)
      for (const cents of [-6, 6]) {
        const osc = tone(o, t, "sawtooth", n, n, 0);
        osc.detune.value = cents;
        osc.connect(low);
        osc.stop(t + 0.75);
      }
    low.connect(env);
    env.connect(o.dry);
    env.connect(o.echo);
  };

const bell: Voice = (o, t) => {
  const env = envelope(o, t, 0.2, 0.26);
  const band = filter(o, "bandpass", 850, 1.2);
  for (const f of [562, 845]) {
    const osc = tone(o, t, "square", f, f, 0);
    osc.connect(band);
    osc.stop(t + 0.32);
  }
  band.connect(env).connect(o.dry);
};

/** Laid out like the keys on a computer keyboard: four rows of four. */
export const PADS: Pad[] = [
  { name: "Bass G", key: "1", code: "Digit1", note: true, play: bass(48.999) },
  { name: "Am7", key: "2", code: "Digit2", play: chord(220, 261.63, 329.63, 392) },
  { name: "Fmaj7", key: "3", code: "Digit3", play: chord(174.61, 261.63, 329.63, 440) },
  { name: "G6", key: "4", code: "Digit4", play: chord(196, 246.94, 293.66, 329.63) },
  { name: "Bass E", key: "Q", code: "KeyQ", note: true, play: bass(41.203) },
  {
    name: "Tom",
    key: "W",
    code: "KeyW",
    play: (o, t) => drum(o, t, 210, 92, 0.3, 0.6),
  },
  {
    name: "Rim",
    key: "E",
    code: "KeyE",
    play: (o, t) => {
      drum(o, t, 1750, 1250, 0.03, 0.3);
      hiss(o, t, 0.02, "bandpass", 2600, 0.5);
    },
  },
  { name: "Bell", key: "R", code: "KeyR", play: bell },
  { name: "Bass C", key: "A", code: "KeyA", note: true, play: bass(65.406) },
  {
    name: "Hat",
    key: "S",
    code: "KeyS",
    play: (o, t) => hiss(o, t, 0.045, "highpass", 7800, 0.34),
  },
  {
    name: "Open",
    key: "D",
    code: "KeyD",
    play: (o, t) => hiss(o, t, 0.28, "highpass", 7200, 0.26),
  },
  {
    name: "Shaker",
    key: "F",
    code: "KeyF",
    play: (o, t) => hiss(o, t, 0.09, "bandpass", 5600, 0.3),
  },
  { name: "Bass A", key: "Z", code: "KeyZ", note: true, play: bass(55) },
  {
    name: "Kick",
    key: "X",
    code: "KeyX",
    play: (o, t) => {
      drum(o, t, 165, 47, 0.36, 0.95);
      hiss(o, t, 0.012, "lowpass", 3000, 0.3);
    },
  },
  {
    name: "Snare",
    key: "C",
    code: "KeyC",
    play: (o, t) => {
      hiss(o, t, 0.17, "highpass", 1500, 0.42);
      drum(o, t, 240, 175, 0.11, 0.4);
    },
  },
  {
    name: "Clap",
    key: "V",
    code: "KeyV",
    play: (o, t) => {
      for (const [d, l] of [
        [0, 0.012],
        [0.012, 0.012],
        [0.025, 0.16],
      ])
        hiss(o, t + d, l, "bandpass", 1500, 0.75);
    },
  },
];

/* ---------- loops: one line of sixteen steps per pad ---------- */

const mask = (line: string) =>
  [...line.replaceAll(" ", "")].reduce((m, c, i) => (c === "x" ? m | (1 << i) : m), 0);

function loop(lines: Record<string, string>) {
  return PADS.map((p) => mask(lines[p.name] ?? ""));
}

export const LOOPS = [
  {
    tempo: 104,
    swing: 24,
    steps: loop({
      Kick: "x... ..x. ..x. ....",
      Snare: ".... x... .... x...",
      Clap: ".... .... .... x..x",
      Hat: "x.x. x.x. x.x. x.x.",
      Shaker: ".x.. .x.. .x.. .x..",
      Open: ".... .... .... ..x.",
      "Bass A": "x..x .... .... ....",
      "Bass C": ".... ..x. .... ....",
      "Bass G": ".... .... ..x. ....",
      "Bass E": ".... .... .... .x..",
      Am7: "...x .... .... ....",
      G6: ".... .... ...x ....",
      Bell: ".... .... .... ..x.",
    }),
  },
  {
    tempo: 122,
    swing: 0,
    steps: loop({
      Kick: "x... x... x... x...",
      Clap: ".... x... .... x...",
      Open: "..x. ..x. ..x. ..x.",
      Hat: "x..x .x.x x..x .x.x",
      Rim: "...x ..x. ...x ....",
      "Bass A": "..x. ..xx .... ....",
      "Bass C": ".... .... ..x. ....",
      "Bass G": ".... .... .... ..xx",
      Am7: "x..x .... .... ....",
      Fmaj7: ".... .... x..x ....",
    }),
  },
  {
    tempo: 86,
    swing: 46,
    steps: loop({
      Kick: "x..x .... .xx. ....",
      Snare: ".... x..x .... x...",
      Hat: "xxx. xxx. xxx. xxx.",
      Tom: ".... .... .... ..xx",
      Bell: "..x. .... ..x. ....",
      "Bass A": "x... ..x. .... ....",
      "Bass E": ".... .... .x.x ....",
      Fmaj7: "x... .... .... ....",
      G6: ".... .... x... ....",
    }),
  },
];
