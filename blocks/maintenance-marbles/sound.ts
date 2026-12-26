import type { Hit } from "./world";

/** The four chime bars, the bell and the clicks of glass on wire. Only after somebody asked. */
const SCALE = [1318.5, 1174.7, 987.8, 784];

export function makeSound() {
  const audio = new AudioContext();
  const out = audio.createGain();
  out.gain.value = 0.5;
  out.connect(audio.destination);
  let last = 0;

  const tone = (hertz: number, loud: number, long: number) => {
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = hertz;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(loud, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + long);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + long);
  };

  return {
    play(what: Hit, strength: number, note: number) {
      const loud = Math.min(1, strength);
      if (what === "chime") {
        tone(SCALE[note], 0.28 * loud + 0.06, 1.1);
        tone(SCALE[note] * 3.98, 0.08 * loud, 0.25);
      } else if (what === "bell") {
        for (const [part, much] of [
          [1, 0.2],
          [2.76, 0.12],
          [5.4, 0.05],
        ])
          tone(1568 * part, much * (0.5 + loud), 1.6 / part);
      } else {
        const now = audio.currentTime;
        if (now - last < 0.03) return;
        last = now;
        const low = what === "seesaw" ? 240 : what === "marble" ? 2900 : 620;
        tone(low, 0.14 * loud + 0.02, 0.05);
      }
    },
    close() {
      audio.close();
    },
  };
}
