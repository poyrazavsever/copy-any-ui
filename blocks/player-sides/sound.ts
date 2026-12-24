import { noise } from "./records";

const RATE = 22050;
const chords = [
  [
    [0, 3, 7, 10],
    [-4, 3, 8, 12],
    [-7, 0, 5, 8],
    [-2, 2, 5, 10],
  ],
  [
    [0, 4, 7, 11],
    [-3, 4, 9, 12],
    [-7, 0, 5, 9],
    [-5, 2, 7, 11],
  ],
  [
    [0, 4, 7, 14],
    [-5, 2, 7, 11],
    [-3, 4, 7, 12],
    [-7, 0, 9, 12],
  ],
];

/** Eight bars for one song, worked out note by note: soft keys, a round bass, a brushed beat. */
function compose(record: number, song: number, bpm: number) {
  const beat = (60 / bpm) * RATE;
  const out = new Float32Array(Math.round(beat * 32));
  const key = 50 + [0, 3, -2, 5, 1, -4, 4, 2][song % 8];
  const add = (at: number, sec: number, make: (t: number) => number) => {
    const from = Math.round(at * beat);
    for (let i = 0; i < sec * RATE; i++) out[(from + i) % out.length] += make(i / RATE);
  };
  const tone = (at: number, midi: number, loud: number, fall: number, bright: number) => {
    const w = 2 * Math.PI * 440 * 2 ** ((midi - 69) / 12);
    add(at, Math.min(3, 4.5 / fall), (t) => {
      const body = Math.sin(w * t) + bright * Math.exp(-t * 7) * Math.sin(2 * w * t + 0.4);
      return loud * Math.min(1, t * 160) * Math.exp(-t * fall) * body;
    });
  };
  for (let bar = 0; bar < 8; bar++) {
    const chord = chords[record][(bar + (song % 3 === 2 && bar > 3 ? 1 : 0)) % 4];
    const late = noise(song, bar) > 0.5 ? 0.5 : 0;
    chord.forEach((n, i) => {
      tone(bar * 4 + i * 0.03, key + n, 0.12, 1.5, 0.5);
      tone(bar * 4 + 2 + late + i * 0.02, key + n, 0.07, 2.4, 0.5);
    });
    tone(bar * 4, key + chord[0] - 12, 0.3, 1.8, 0.2);
    tone(bar * 4 + 2.5, key + chord[0] - 12, 0.2, 2.6, 0.2);
    for (let q = 0; q < 8; q++) {
      const dice = noise(song * 9 + bar, q + record);
      if (dice > 0.56)
        tone(bar * 4 + q / 2, key + 12 + chord[Math.floor(dice * 97) % 4], 0.09, 2.6, 0.8);
      add(
        bar * 4 + q / 2 + (q % 2) * 0.06,
        0.06,
        (t) => (Math.random() - 0.5) * 0.05 * Math.exp(-t * 80),
      );
    }
    for (const b of [0, 2])
      add(
        bar * 4 + b,
        0.2,
        (t) => 0.3 * Math.sin(300 * (1 - Math.exp(-t * 16)) * 0.9 + 300 * t) * Math.exp(-t * 20),
      );
    for (const b of [1, 3])
      add(bar * 4 + b, 0.14, (t) => (Math.random() - 0.5) * 0.16 * Math.exp(-t * 28));
  }
  return out;
}

/** The needle: reads the groove at any speed, forwards or backwards. */
const needle = `registerProcessor("needle", class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.groove = this.next = null; this.at = 0; this.rate = 0; this.goal = 0; this.fade = 0; this.pop = 0;
    this.port.onmessage = ({ data }) => { if (data.groove) this.next = data.groove; else this.goal = data.rate; };
  }
  process(_, [out]) {
    const step = ${RATE} / sampleRate;
    for (let i = 0; i < out[0].length; i++) {
      this.rate += (this.goal - this.rate) * 0.0025;
      this.fade += ((this.next ? 0 : 1) - this.fade) * 0.004;
      if (this.next && this.fade < 0.02) { this.groove = this.next; this.next = null; this.at = 0; }
      let v = 0;
      const g = this.groove;
      if (g) {
        this.at = (this.at + this.rate * step + g.length) % g.length;
        const n = Math.floor(this.at), f = this.at - n;
        v = g[n] * (1 - f) + g[(n + 1) % g.length] * f;
      }
      const fast = Math.min(1, Math.abs(this.rate) * 3);
      if (Math.random() < 0.00012 * fast) this.pop = (Math.random() - 0.5) * 0.12;
      this.pop *= 0.82;
      v = (v + this.pop + (Math.random() - 0.5) * 0.004) * fast * this.fade;
      for (const c of out) c[i] = v;
    }
    return true;
  }
});`;

export function createSound() {
  let ctx: AudioContext | null = null;
  let node: AudioWorkletNode | null = null;
  let out: GainNode | null = null;
  let quiet = false;
  let song = "";
  const made = new Map<string, Float32Array>();
  const lay = (record: number, n: number, bpm: number) => {
    const name = `${record}/${n}`;
    if (!node || name === song) return;
    song = name;
    const groove = made.get(name) ?? compose(record, n, bpm);
    made.set(name, groove);
    node.port.postMessage({ groove });
  };
  return {
    /** Only after a press: browsers and people both want it that way. */
    async start(record: number, n: number, bpm: number) {
      try {
        if (!ctx) {
          ctx = new AudioContext();
          const url = URL.createObjectURL(new Blob([needle], { type: "text/javascript" }));
          await ctx.audioWorklet.addModule(url);
          URL.revokeObjectURL(url);
          node = new AudioWorkletNode(ctx, "needle", { numberOfInputs: 0 });
          const warm = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 5200 });
          out = new GainNode(ctx, { gain: quiet ? 0 : 0.55 });
          node.connect(warm).connect(out).connect(ctx.destination);
        }
        await ctx.resume();
        lay(record, n, bpm);
      } catch {
        // No sound here: the record still turns.
      }
    },
    lay,
    speed(rate: number) {
      node?.port.postMessage({ rate });
    },
    resume() {
      ctx?.resume();
    },
    rest() {
      ctx?.suspend();
    },
    mute(on: boolean) {
      quiet = on;
      if (ctx && out) out.gain.setTargetAtTime(on ? 0 : 0.55, ctx.currentTime, 0.04);
    },
    stop() {
      ctx?.close();
      ctx = node = out = null;
      song = "";
    },
  };
}
