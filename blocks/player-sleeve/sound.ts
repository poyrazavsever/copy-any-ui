import { crate } from "./crate";

const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const scale = [0, 3, 5, 7, 10, 12, 15];
/** A fixed, scattered number between 0 and 1 for every step of a song. */
const dice = (n: number) => {
  const x = Math.sin(n * 91.7 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

/** A small band. Each note follows from the song and the second, so moving the needle moves the music. */
export function makeSound() {
  const ctx = new AudioContext();
  const out = new GainNode(ctx, { gain: 0 });
  const warm = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 2600 });
  out.connect(warm).connect(ctx.destination);
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const grains = hiss.getChannelData(0);
  for (let i = 0; i < grains.length; i++) grains[i] = Math.random() * 2 - 1;

  let song = -1;
  let next = 0;

  const envelope = (when: number, long: number, loud: number) => {
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(loud, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + long);
    return g;
  };
  const tone = (
    wave: OscillatorType,
    from: number,
    to: number,
    when: number,
    long: number,
    loud: number,
  ) => {
    const osc = new OscillatorNode(ctx, { type: wave, frequency: from });
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, when + long * 0.4);
    osc.connect(envelope(when, long, loud)).connect(out);
    osc.start(when);
    osc.stop(when + long + 0.02);
  };
  const brush = (when: number, long: number, loud: number, to: AudioNode = out) => {
    const src = new AudioBufferSourceNode(ctx, { buffer: hiss });
    const high = new BiquadFilterNode(ctx, { type: "highpass", frequency: 1800 });
    src
      .connect(high)
      .connect(envelope(when, long, loud))
      .connect(to);
    src.start(when, dice(when) * 0.8);
    src.stop(when + long + 0.02);
  };

  return {
    /** Call every frame while a record plays; books the notes of the next moment. */
    at(which: number, second: number) {
      const { pace, root, steps, wave } = crate[which].tune;
      const step = 15 / pace;
      const here = Math.ceil(second / step);
      if (which !== song || Math.abs(here - next) > 4) next = here;
      song = which;
      for (; next * step < second + 0.15; next++) {
        const when = ctx.currentTime + Math.max(0.002, next * step - second);
        const beat = next % 16;
        const chord = root + steps[Math.floor(next / 32) % steps.length];
        if (beat % 8 === 0) tone("sine", 130, 44, when, 0.26, 0.5);
        if (beat % 8 === 4) brush(when, 0.13, 0.12);
        if (beat % 2 === 0) brush(when, 0.035, 0.05);
        if (beat % 4 !== 1 && dice(beat + which * 20) > 0.35)
          tone("triangle", hertz(chord - 12), hertz(chord - 12), when, step * 2.2, 0.24);
        if (beat === 0 || beat === 6)
          for (const n of [12, 15, 19, 22])
            tone("triangle", hertz(chord + n), hertz(chord + n), when, step * 9, 0.045);
        const luck = dice((next % 64) + which * 100);
        if (luck > 0.62) {
          const note = hertz(root + 24 + scale[Math.floor(dice(next % 64) * scale.length)]);
          tone(
            wave,
            note,
            note,
            when,
            0.5,
            wave === "sawtooth" || wave === "square" ? 0.025 : 0.08,
          );
        }
      }
    },
    level(on: boolean) {
      if (on) ctx.resume();
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(on ? 0.7 : 0, ctx.currentTime, 0.05);
    },
    /** The needle touching the groove. */
    drop() {
      if (ctx.state !== "running") return;
      brush(ctx.currentTime + 0.01, 0.05, 0.1, ctx.destination);
      brush(ctx.currentTime + 0.16, 0.025, 0.05, ctx.destination);
    },
    close: () => ctx.close(),
  };
}

export type Sound = ReturnType<typeof makeSound>;
