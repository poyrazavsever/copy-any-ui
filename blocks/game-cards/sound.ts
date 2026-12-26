/** Paper on cloth, made of filtered noise. Silent until the player asks for it. */
export function makeSound() {
  let ctx: AudioContext | null = null;
  let on = false;
  const rustle = (long: number, pitch: number, loud: number, sharp: number) => {
    if (!ctx || !on) return;
    const n = Math.floor(ctx.sampleRate * long);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** sharp;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    f.type = "bandpass";
    f.frequency.value = pitch;
    f.Q.value = 0.8;
    g.gain.value = loud;
    s.buffer = b;
    s.connect(f).connect(g).connect(ctx.destination);
    s.start();
  };
  return {
    toggle(v: boolean) {
      on = v;
      if (v) {
        ctx ??= new AudioContext();
        ctx.resume();
      }
    },
    play(what: "slide" | "snap" | "tap") {
      if (what === "slide") rustle(0.11, 3200, 0.16, 1.4);
      if (what === "snap") {
        rustle(0.05, 1700, 0.7, 4);
        rustle(0.09, 320, 0.8, 3);
      }
      if (what === "tap") rustle(0.03, 2600, 0.3, 3);
    },
    stop() {
      ctx?.close();
      ctx = null;
    },
  };
}
