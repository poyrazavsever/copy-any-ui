/** Everything you hear is made here, and nothing sounds before somebody presses something. */
let ctx: AudioContext | null = null;

function audio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
  } catch {
    ctx = null;
  }
  return ctx;
}

let hiss: AudioBuffer | null = null;
function noise(a: AudioContext) {
  if (!hiss) {
    hiss = a.createBuffer(1, a.sampleRate / 4, a.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = a.createBufferSource();
  source.buffer = hiss;
  return source;
}

function burst(
  a: AudioContext,
  out: AudioNode,
  at: number,
  tone: number,
  loud: number,
  long: number,
) {
  const source = noise(a);
  const band = a.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = tone;
  band.Q.value = 1.4;
  const gain = a.createGain();
  gain.gain.setValueAtTime(loud, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
  source.connect(band).connect(gain).connect(out);
  source.start(at, Math.random() * 0.1);
  source.stop(at + long);
}

/** The tick of a key, a little different each time. */
export function tick(tone = 2600) {
  const a = audio();
  if (a) burst(a, a.destination, a.currentTime, tone * (0.92 + Math.random() * 0.16), 0.16, 0.035);
}

function voice(
  a: AudioContext,
  out: AudioNode,
  shape: OscillatorType,
  at: number,
  from: number,
  to: number,
  loud: number,
  long: number,
) {
  const osc = a.createOscillator();
  osc.type = shape;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + Math.min(0.09, long));
  const gain = a.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(loud, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + long + 0.02);
}

const STEP = 60 / 104 / 4;
const bass = [55, 0, 0, 55, 0, 0, 65.4, 0, 82.4, 0, 0, 82.4, 0, 73.4, 0, 65.4];
const lead = [0, 0, 440, 0, 0, 523.3, 0, 0, 0, 0, 659.3, 0, 587.3, 0, 0, 0];

/** A two-bar groove. `feel` is told the strength of every beat at the moment it sounds. */
export function groove(volume: number, feel: (force: number) => void) {
  const a = audio();
  const now = () => (a ? a.currentTime : performance.now() / 1000);
  const master = a?.createGain();
  if (a && master) {
    master.gain.value = (volume / 10) ** 2 * 0.55;
    const press = a.createDynamicsCompressor();
    master.connect(press).connect(a.destination);
  }
  let step = 0;
  let next = now() + 0.05;
  const due: { at: number; force: number }[] = [];
  let frame = requestAnimationFrame(function run() {
    if (now() - next > 0.5) next = now();
    while (next < now() + 0.12) {
      const n = step % 16;
      const kick = n % 4 === 0 || (n === 14 && step % 32 > 16);
      if (a && master) {
        if (kick) voice(a, master, "sine", next, 150, 46, 0.95, 0.24);
        if (n % 8 === 4) burst(a, master, next, 1700, 0.5, 0.13);
        if (n % 2) burst(a, master, next, 8200, n % 4 === 3 ? 0.2 : 0.1, 0.04);
        if (bass[n]) voice(a, master, "triangle", next, bass[n] * 1.01, bass[n], 0.6, 0.2);
        if (lead[n]) voice(a, master, "sine", next, lead[n], lead[n], 0.16, 0.34);
      }
      due.push({ at: next, force: kick ? 1 : bass[n] ? 0.45 : n % 2 ? 0.16 : 0 });
      step++;
      next += STEP;
    }
    while (due.length && due[0].at <= now()) feel(due.shift()?.force ?? 0);
    frame = requestAnimationFrame(run);
  });
  return {
    volume(v: number) {
      if (a && master) master.gain.setTargetAtTime((v / 10) ** 2 * 0.55, a.currentTime, 0.02);
    },
    stop() {
      cancelAnimationFrame(frame);
      if (a && master) {
        master.gain.setTargetAtTime(0, a.currentTime, 0.03);
        setTimeout(() => master.disconnect(), 300);
      }
    },
  };
}
