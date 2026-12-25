/** Two small noises for the drive, made on the spot: a latch and a motor. Nothing is loaded. */
let ctx: AudioContext | null = null;

export function wake() {
  ctx ??= new AudioContext();
  void ctx.resume();
}

function noise(at: number, length: number, frequency: number, q: number, gain: number) {
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const level = ctx.createGain();
  level.gain.setValueAtTime(gain, at);
  level.gain.exponentialRampToValueAtTime(0.001, at + length);
  source.connect(filter).connect(level).connect(ctx.destination);
  source.start(at);
}

export function clack() {
  if (!ctx) return;
  noise(ctx.currentTime, 0.05, 1900, 1.2, 0.5);
  noise(ctx.currentTime + 0.012, 0.09, 240, 2, 0.9);
}

export function whir() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const motor = ctx.createOscillator();
  const level = ctx.createGain();
  motor.type = "triangle";
  motor.frequency.setValueAtTime(60, t);
  motor.frequency.linearRampToValueAtTime(148, t + 0.35);
  motor.frequency.linearRampToValueAtTime(120, t + 1.3);
  level.gain.setValueAtTime(0.0001, t);
  level.gain.linearRampToValueAtTime(0.07, t + 0.2);
  level.gain.linearRampToValueAtTime(0.0001, t + 1.35);
  motor.connect(level).connect(ctx.destination);
  motor.start(t);
  motor.stop(t + 1.4);
  for (const step of [0.3, 0.42, 0.5, 0.74, 0.8, 0.98]) noise(t + step, 0.05, 900, 5, 0.35);
}
