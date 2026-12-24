import { PADS } from "./sounds";

export type Settings = { volume: number; tempo: number; filter: number; swing: number };
export type Beat = { time: number; step: number; pads: number[] };

const AHEAD = 0.12;

/** The sound side: a clock that books notes a little ahead of time, one filter, one echo. */
export function createEngine(read: () => { pattern: number[]; set: Settings }) {
  let ctx: AudioContext | undefined;
  let rig: ReturnType<typeof build> | undefined;
  let timer = 0;
  let step = 0;
  let next = 0;
  let playing = false;
  const booked: Beat[] = [];

  function build(c: AudioContext) {
    const noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const dry = c.createGain();
    const echo = c.createGain();
    const delay = c.createDelay(2);
    const again = c.createGain();
    const low = c.createBiquadFilter();
    const high = c.createBiquadFilter();
    const glue = c.createDynamicsCompressor();
    const ear = c.createAnalyser();
    const volume = c.createGain();
    echo.gain.value = 0.4;
    again.gain.value = 0.42;
    low.type = "lowpass";
    high.type = "highpass";
    low.Q.value = 3;
    high.Q.value = 2;
    glue.threshold.value = -14;
    glue.ratio.value = 5;
    ear.fftSize = 1024;
    ear.smoothingTimeConstant = 0.72;
    echo.connect(delay).connect(again).connect(delay);
    delay.connect(dry);
    dry.connect(low).connect(high).connect(glue).connect(ear);
    glue.connect(volume).connect(c.destination);
    return { ctx: c, noise, dry, echo, delay, low, high, ear, volume };
  }

  function tune() {
    if (!rig || !ctx) return;
    const { volume, tempo, filter } = read().set;
    const t = ctx.currentTime;
    const down = Math.max(0, -filter / 50);
    const up = Math.max(0, filter / 50);
    rig.volume.gain.setTargetAtTime((volume / 100) ** 2 * 0.9, t, 0.02);
    rig.low.frequency.setTargetAtTime(19000 * (170 / 19000) ** down, t, 0.02);
    rig.high.frequency.setTargetAtTime(15 * (3600 / 15) ** up, t, 0.02);
    rig.delay.delayTime.setTargetAtTime(45 / tempo, t, 0.05);
  }

  /** Browsers only allow sound after a press, so nothing exists before the first one. */
  function wake() {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: "interactive" });
      rig = build(ctx);
      tune();
    }
    if (ctx.state !== "running") void ctx.resume();
    return ctx;
  }

  const sixteenth = () => 15 / read().set.tempo;

  function book() {
    if (!ctx || !rig) return;
    // A tab that slept skips what it missed instead of playing it all at once.
    if (next < ctx.currentTime - 0.2) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + AHEAD) {
      const { pattern, set } = read();
      const time = next + (step % 2 ? (set.swing / 100) * 0.66 * sixteenth() : 0);
      const pads = PADS.map((_, i) => i).filter((i) => pattern[i] & (1 << step));
      for (const i of pads) PADS[i].play(rig, time);
      booked.push({ time, step, pads });
      next += sixteenth();
      step = (step + 1) % 16;
    }
  }

  return {
    tune,
    hit(pad: number) {
      const c = wake();
      if (rig) PADS[pad].play(rig, c.currentTime + 0.004);
    },
    play() {
      const c = wake();
      playing = true;
      step = 0;
      next = c.currentTime + 0.08;
      booked.length = 0;
      window.clearInterval(timer);
      timer = window.setInterval(book, 25);
      book();
    },
    stop() {
      playing = false;
      window.clearInterval(timer);
      booked.length = 0;
    },
    /** The step closest to this moment, for recording. */
    now() {
      if (!ctx || !playing) return -1;
      const back = (next - ctx.currentTime) / sixteenth();
      return (((step - Math.round(back)) % 16) + 16) % 16;
    },
    /** Beats that can be heard by now. */
    due(): Beat[] {
      if (!ctx) return [];
      const heard = ctx.currentTime - (ctx.outputLatency || 0);
      const n = booked.findIndex((b) => b.time > heard);
      return booked.splice(0, n < 0 ? booked.length : n);
    },
    listen(into: Uint8Array<ArrayBuffer>) {
      rig?.ear.getByteFrequencyData(into);
    },
    close() {
      window.clearInterval(timer);
      void ctx?.close();
      ctx = undefined;
      rig = undefined;
    },
  };
}
