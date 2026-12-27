/** Two slightly mistuned reeds behind a soft filter. The faster the bellows move, the louder. */

const notes = [392, 349.23, 329.63, 293.66, 261.63, 246.94, 220, 196];

export function makeReed() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  const soft = ctx.createBiquadFilter();
  out.gain.value = 0;
  soft.type = "lowpass";
  soft.frequency.value = 900;
  soft.connect(out).connect(ctx.destination);
  const reeds = [1, 1.006, 1.5].map((ratio, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.value = notes[0] * ratio;
    g.gain.value = i === 2 ? 0.14 : 0.3;
    o.connect(g).connect(soft);
    o.start();
    return { o, ratio };
  });
  return {
    note(row: number) {
      const f = notes[row % notes.length];
      for (const { o, ratio } of reeds)
        o.frequency.setTargetAtTime(f * ratio, ctx.currentTime, 0.01);
    },
    /** Air through the reeds, 0 to 1. */
    air(v: number) {
      const loud = Math.min(1, Math.max(0, v));
      out.gain.setTargetAtTime(loud * 0.2, ctx.currentTime, loud ? 0.05 : 0.09);
      soft.frequency.setTargetAtTime(600 + loud * 1700, ctx.currentTime, 0.05);
    },
    resume: () => ctx.resume(),
    stop: () => void ctx.close(),
  };
}

export type Reed = ReturnType<typeof makeReed>;
