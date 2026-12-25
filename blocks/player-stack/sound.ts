import { sleeves } from "./sleeves";

const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const scale = [0, 2, 3, 5, 7, 10, 12];
/** A fixed, scattered number between 0 and 1. */
const dice = (n: number) => {
  const x = Math.sin(n * 57.3 + 2.7) * 24634.6345;
  return x - Math.floor(x);
};

/** Soft little loops. Every note follows from the record and the second, so moving in the song moves the music. */
export function makeSound() {
  const ctx = new AudioContext();
  const out = new GainNode(ctx, { gain: 0 });
  const warm = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 1700, Q: 0.4 });
  const echo = new DelayNode(ctx, { delayTime: 0.31 });
  const again = new GainNode(ctx, { gain: 0.32 });
  out.connect(warm).connect(ctx.destination);
  warm.connect(echo).connect(again).connect(echo);
  again.connect(ctx.destination);

  let record = -1;
  let next = 0;

  const tone = (
    type: OscillatorType,
    note: number,
    when: number,
    long: number,
    loud: number,
    rise = 0.012,
  ) => {
    const osc = new OscillatorNode(ctx, { type, frequency: hertz(note) });
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(loud, when + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, when + long);
    osc.connect(g).connect(out);
    osc.start(when);
    osc.stop(when + long + 0.05);
  };

  return {
    /** Call every frame while a record plays; books the notes of the next moment. */
    at(which: number, second: number) {
      const { pace, root, steps, wave } = sleeves[which].tune;
      const step = 30 / pace;
      const here = Math.ceil(second / step);
      if (which !== record || Math.abs(here - next) > 3) next = here;
      record = which;
      for (; next * step < second + 0.15; next++) {
        const when = ctx.currentTime + Math.max(0.004, next * step - second);
        const beat = next % 8;
        const chord = root + steps[Math.floor(next / 8) % steps.length];
        if (beat === 0)
          for (const n of [12, 19, 22, 27]) tone("sine", chord + n, when, step * 9, 0.05, 0.5);
        if (beat % 4 === 0) tone("sine", chord - 5 + (beat ? 7 : 5), when, step * 2.6, 0.26, 0.02);
        const luck = dice((next % 32) + which * 40);
        if (luck > 0.34)
          tone(
            wave,
            root + 24 + scale[Math.floor(dice((next % 32) + which * 40 + 900) * scale.length)],
            when,
            step * 2.2,
            wave === "square" || wave === "sawtooth" ? 0.03 : 0.09,
          );
      }
    },
    level(on: boolean) {
      if (on) ctx.resume();
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(on ? 0.6 : 0, ctx.currentTime, 0.09);
    },
    close: () => ctx.close(),
  };
}

export type Sound = ReturnType<typeof makeSound>;
