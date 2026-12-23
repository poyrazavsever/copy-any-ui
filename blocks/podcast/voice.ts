import type { HostId } from "./hosts";

const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Each host speaks at their own pace: syllables a second, words in a breath, voice pitch. */
const manner: Record<
  HostId,
  { rate: number; breath: number; pitch: number; wave: OscillatorType; seed: number }
> = {
  goose: { rate: 5.4, breath: 2.4, pitch: 262, wave: "square", seed: 3 },
  hound: { rate: 3.1, breath: 3.6, pitch: 88, wave: "sawtooth", seed: 17 },
  cat: { rate: 4.2, breath: 2.9, pitch: 370, wave: "sawtooth", seed: 41 },
  frog: { rate: 2.7, breath: 3.2, pitch: 66, wave: "square", seed: 73 },
};

/** How open the mouth is, 0 to 1, at a moment of the episode. The same second always sounds the same. */
export function level(id: HostId, t: number) {
  const m = manner[id];
  const phrase = Math.floor(t / m.breath);
  const inPhrase = t / m.breath - phrase;
  const speaks = 0.72 + 0.2 * hash(phrase + m.seed);
  if (inPhrase > speaks) return 0;
  const k = t * m.rate;
  const i = Math.floor(k);
  const f = k - i;
  const loud = hash(i * 1.7 + m.seed);
  if (loud < 0.12) return 0;
  return (0.35 + 0.65 * loud) * Math.sin(Math.PI * f) ** 0.8;
}

/** A mumble with no words in it: one buzz through two moving vowels. */
export class Mumble {
  private ctx = new AudioContext();
  private osc = this.ctx.createOscillator();
  private vowels = [this.ctx.createBiquadFilter(), this.ctx.createBiquadFilter()];
  private out = this.ctx.createGain();

  constructor() {
    this.out.gain.value = 0;
    for (const v of this.vowels) {
      v.type = "bandpass";
      v.Q.value = 6;
      this.osc.connect(v);
      v.connect(this.out);
    }
    this.out.connect(this.ctx.destination);
    this.osc.start();
  }

  say(id: HostId, t: number, loud: number) {
    const m = manner[id];
    const now = this.ctx.currentTime;
    const i = Math.floor(t * m.rate);
    if (this.osc.type !== m.wave) this.osc.type = m.wave;
    const tune = 0.86 + 0.34 * hash(i + m.seed * 3) - 0.1 * ((t / m.breath) % 1);
    this.osc.frequency.setTargetAtTime(m.pitch * tune, now, 0.03);
    this.vowels[0].frequency.setTargetAtTime(320 + 520 * hash(i * 2.3), now, 0.03);
    this.vowels[1].frequency.setTargetAtTime(950 + 1300 * hash(i * 3.9), now, 0.03);
    this.out.gain.setTargetAtTime(loud * 0.22, now, 0.02);
  }

  hush() {
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
  }

  close() {
    this.ctx.close();
  }
}
