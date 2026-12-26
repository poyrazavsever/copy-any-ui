/** Wood on wood, made on the spot. Silent until the player asks for it. */
export function makeSound() {
  let ctx: AudioContext | null = null;
  let on = false;
  const knock = (pitch: number, long: number, loud: number, drop = 0.6) => {
    if (!ctx || !on) return;
    const t = ctx.currentTime;
    for (const [k, v] of [
      [1, 1],
      [2.76, 0.4],
      [5.4, 0.16],
    ]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(pitch * k, t);
      o.frequency.exponentialRampToValueAtTime(pitch * k * drop, t + long);
      g.gain.setValueAtTime(loud * v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long / k ** 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + long);
    }
  };
  return {
    toggle(v: boolean) {
      on = v;
      if (v) {
        ctx ??= new AudioContext();
        ctx.resume();
      }
    },
    play(what: "pop" | "click" | "land" | "creak") {
      if (what === "pop") knock(260, 0.16, 0.3, 2.1);
      if (what === "click") knock(820, 0.07, 0.2);
      if (what === "land") knock(190, 0.16, 0.34);
      if (what === "creak") knock(430, 0.04, 0.06, 1.3);
    },
    stop() {
      ctx?.close();
      ctx = null;
    },
  };
}
