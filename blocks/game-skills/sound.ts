/** Two small sounds made on the spot: the blades of the secateurs and a fruit that sets. */
export function makeSound() {
  let ctx: AudioContext | null = null;
  let on = false;
  const tone = (from: number, to: number, at: number, long: number, loud: number) => {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + at;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + long);
  };
  const scrape = (at: number, pitch: number) => {
    if (!ctx) return;
    const n = ctx.sampleRate * 0.05;
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    f.type = "bandpass";
    f.frequency.value = pitch;
    g.gain.value = 0.35;
    s.buffer = b;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start(ctx.currentTime + at);
  };
  return {
    toggle(v: boolean) {
      on = v;
      if (v) {
        ctx ??= new AudioContext();
        ctx.resume();
      }
    },
    snip() {
      if (!on) return;
      scrape(0, 3400);
      scrape(0.07, 5200);
    },
    bloom() {
      if (on) tone(330, 620, 0, 0.16, 0.12);
    },
    stop() {
      ctx?.close();
      ctx = null;
    },
  };
}
