import type { Room } from "./data";

/** Units a wave front travels in a second of the drawing. Real sound is far quicker. */
const SPEED = 300;
/** The drawing runs slower than the echo you hear. */
export const SLOW = 1.7;
/** How many mirrored rooms are drawn in each direction. */
const MIRRORS = 4;
export const ORDERS = 5;

export const lasts = (r: Room) => r.echo * SLOW;

/**
 * Wave fronts in a closed room, t seconds after a clap. Every reflection is a circle around the
 * clap as seen in a mirrored room; the result holds one path for each number of reflections.
 */
export function fronts(r: Room, t: number, at: readonly [number, number] = r.clap) {
  const { x, y, w, h } = r.box;
  const radius = Math.round(t * SPEED);
  const level = Math.max(0, 1 - t / lasts(r));
  const paths = Array.from({ length: ORDERS }, () => "");
  for (let i = -MIRRORS; i <= MIRRORS; i++) {
    for (let j = -MIRRORS; j <= MIRRORS; j++) {
      const order = Math.abs(i) + Math.abs(j);
      if (order >= ORDERS) continue;
      const cx = x + i * w + (i % 2 ? w - (at[0] - x) : at[0] - x);
      const cy = y + j * h + (j % 2 ? h - (at[1] - y) : at[1] - y);
      // Skip circles that have not reached the room yet or have already left it.
      const nearX = Math.max(x - cx, 0, cx - x - w);
      const nearY = Math.max(y - cy, 0, cy - y - h);
      const farX = Math.max(Math.abs(cx - x), Math.abs(cx - x - w));
      const farY = Math.max(Math.abs(cy - y), Math.abs(cy - y - h));
      if (radius < 2 || Math.hypot(nearX, nearY) > radius || Math.hypot(farX, farY) < radius)
        continue;
      const [a, b] = [Math.round(cx * 10) / 10, Math.round(cy * 10) / 10];
      paths[order] +=
        `M${a - radius} ${b}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
    }
  }
  return { paths, level };
}

/* Sound: a short burst of noise played through a room made of fading noise. */

let audio: AudioContext | null = null;

export function playClap(echo: number, after = 0) {
  audio ??= new AudioContext();
  const ctx = audio;
  void ctx.resume();
  const start = ctx.currentTime + 0.03 + after;
  const noise = (seconds: number, shape: (t: number) => number, channels = 1) => {
    const n = Math.max(1, Math.floor(seconds * ctx.sampleRate));
    const buffer = ctx.createBuffer(channels, n, ctx.sampleRate);
    for (let c = 0; c < channels; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * shape(i / ctx.sampleRate);
    }
    return buffer;
  };
  // Two hands never land at once: three quick bursts and a tail.
  const clap = ctx.createBufferSource();
  clap.buffer = noise(0.09, (t) => {
    const burst = t < 0.024 ? 1 - (t % 0.008) / 0.008 : Math.exp(-(t - 0.024) * 75);
    return burst * 0.9;
  });
  const tone = ctx.createBiquadFilter();
  tone.type = "bandpass";
  tone.frequency.value = 1500;
  tone.Q.value = 0.8;
  const room = ctx.createConvolver();
  room.buffer = noise(echo, (t) => 10 ** ((-3 * t) / echo), 2);
  const wet = ctx.createGain();
  wet.gain.value = Math.min(0.9, 0.25 + echo * 0.3);
  const dry = ctx.createGain();
  dry.gain.value = 0.7;
  const out = ctx.createGain();
  out.gain.value = 0.5;
  clap.connect(tone);
  tone.connect(dry).connect(out);
  tone.connect(room).connect(wet).connect(out);
  out.connect(ctx.destination);
  clap.start(start);
  setTimeout(() => out.disconnect(), (after + echo + 1) * 1000);
}
