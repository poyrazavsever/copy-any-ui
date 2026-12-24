import { songs } from "./album";

/** A fixed, scattered number between 0 and 1 for every step of a tune. */
const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const scale = [0, 3, 5, 7, 10, 12, 15, 17];

/**
 * A quiet synthesiser. Every note follows from the song and the second, so turning the dial really
 * moves through the music.
 */
export function makeSound() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 1500;
  out.gain.value = 0;
  out.connect(soft).connect(ctx.destination);
  const echo = ctx.createDelay(1);
  const back = ctx.createGain();
  echo.delayTime.value = 0.38;
  back.gain.value = 0.36;
  echo.connect(back).connect(echo);
  echo.connect(out);

  let song = -1;
  let next = 0;

  const tone = (note: number, when: number, long: number, loud: number, wave: OscillatorType) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = hertz(note);
    const rise = Math.min(0.9, long * 0.3);
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(loud, when + (wave === "triangle" ? 0.012 : rise));
    env.gain.exponentialRampToValueAtTime(0.0004, when + long);
    osc.connect(env);
    env.connect(out);
    if (wave === "triangle") env.connect(echo);
    osc.start(when);
    osc.stop(when + long + 0.05);
  };

  return {
    /** Call every frame while music plays. Books the notes of the next moment. */
    at(which: number, into: number) {
      const { root, pace, steps } = songs[which].tune;
      const step = 30 / pace;
      const here = Math.ceil(into / step);
      if (which !== song || Math.abs(here - next) > 3) next = here;
      song = which;
      while (next * step < into + 0.14) {
        const when = ctx.currentTime + Math.max(0, next * step - into);
        const chord = root + steps[Math.floor(next / 16) % steps.length];
        if (next % 16 === 0)
          for (const x of [0, 7, 15, 19]) tone(chord + x, when, step * 17, 0.05, "sine");
        if (next % 8 === 0) tone(chord - 12, when, step * 5, 0.13, "sine");
        const dice = chance(next % 64);
        if (dice > 0.42)
          tone(
            root + 24 + scale[Math.floor(chance((next % 32) + 90) * scale.length)],
            when,
            1.1,
            0.035 + dice * 0.035,
            "triangle",
          );
        next++;
      }
    },
    level(on: boolean) {
      if (on) ctx.resume();
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.09);
    },
    /** The dial falling into a notch. */
    tick(hard: number) {
      if (ctx.state !== "running") return;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.frequency.setValueAtTime(1900, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.012);
      env.gain.setValueAtTime(0.05 * hard, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.0004, ctx.currentTime + 0.022);
      osc.connect(env).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    },
    close: () => ctx.close(),
  };
}
export type Sound = ReturnType<typeof makeSound>;
