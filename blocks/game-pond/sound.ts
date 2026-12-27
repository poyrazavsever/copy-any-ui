/* Three small sounds made on the spot. Silent until somebody turns them on. */

export function makeSound() {
  let ctx: AudioContext | null = null;
  let on = false;
  const tone = (from: number, to: number, long: number, loud: number, wait = 0) => {
    if (!on || !ctx) return;
    const t = ctx.currentTime + wait;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + long + 0.02);
  };
  return {
    set(next: boolean) {
      on = next;
      if (on) {
        ctx ??= new AudioContext();
        void ctx.resume();
      }
    },
    plop: () => tone(300, 760, 0.11, 0.12),
    /** The more of one colour in a row, the higher it goes. */
    hit(times: number) {
      const base = 392 * 2 ** ([0, 4, 7, 12][times - 1] / 12);
      tone(base, base, 0.24, 0.13);
      tone(base * 1.5, base * 1.5, 0.34, 0.1, 0.08);
    },
    bell: () =>
      [0, 0.16, 0.32].forEach((w) => {
        tone(660, 655, 0.5, 0.1, w);
      }),
    end: () => void ctx?.close(),
  };
}
