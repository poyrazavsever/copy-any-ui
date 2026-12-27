let ctx: AudioContext | undefined;
let out: AudioNode | undefined;

/** Call from a click: browsers only let sound start there. */
export function wake() {
  if (!ctx) {
    ctx = new AudioContext();
    const squeeze = ctx.createDynamicsCompressor();
    const level = ctx.createGain();
    level.gain.value = 0.5;
    level.connect(squeeze).connect(ctx.destination);
    out = level;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

const partials = [1, 0.42, 0.2, 0.1, 0.05];

/** A small struck string: a few partials, the high ones dying first. */
export function strike(midi: number, seconds = 0.6, loud = 0.5) {
  if (!ctx || !out || ctx.state !== "running") return;
  const t = ctx.currentTime;
  const f = 440 * 2 ** ((midi - 69) / 12);
  const env = ctx.createGain();
  const ring = Math.max(0.25, seconds);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(loud * 0.5, t + 0.006);
  env.gain.exponentialRampToValueAtTime(loud * 0.16, t + ring);
  env.gain.exponentialRampToValueAtTime(0.0001, t + ring + 0.35);
  env.connect(out);
  partials.forEach((p, i) => {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * (i + 1) * (1 + 0.0004 * i * i);
    g.gain.setValueAtTime(p, t);
    g.gain.exponentialRampToValueAtTime(p * 0.02 + 0.0001, t + 1.8 / (i + 1));
    o.connect(g).connect(env);
    o.start(t);
    o.stop(t + ring + 0.4);
  });
}
