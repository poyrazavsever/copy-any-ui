/** A small fairground organ. Silent until somebody asks for it; its tempo follows the ride. */

/* Sixteen bars in three, written for this ride. Numbers are steps above C4, null is a rest. */
const tune: (number | null)[] = [
  7,
  12,
  16,
  14,
  12,
  9,
  7,
  9,
  12,
  11,
  7,
  null,
  5,
  9,
  14,
  12,
  11,
  9,
  7,
  11,
  14,
  12,
  null,
  null,
  16,
  19,
  16,
  14,
  17,
  14,
  12,
  16,
  12,
  9,
  12,
  null,
  7,
  9,
  11,
  14,
  12,
  11,
  9,
  11,
  7,
  12,
  null,
  null,
];
const chords: [number, number, number][] = [
  [0, 4, 7],
  [9, 12, 16],
  [0, 4, 9],
  [7, 11, 14],
  [5, 9, 12],
  [7, 11, 14],
  [7, 11, 17],
  [0, 4, 7],
  [0, 4, 7],
  [2, 5, 9],
  [0, 4, 9],
  [5, 9, 12],
  [7, 11, 14],
  [2, 5, 11],
  [7, 11, 17],
  [0, 4, 7],
];

export function makeOrgan() {
  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let beat = 0;
  let on = false;
  let pace = 0.2;
  const pipe = (step: number, long: number, loud: number, kind: OscillatorType = "triangle") => {
    if (!ctx || !out) return;
    const t = ctx.currentTime + 0.02;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + 0.02);
    g.gain.setValueAtTime(loud, t + long * 0.7);
    g.gain.linearRampToValueAtTime(0, t + long);
    g.connect(out);
    for (const [k, v] of [
      [1, 1],
      [2.005, 0.35],
    ]) {
      const o = ctx.createOscillator();
      const part = ctx.createGain();
      part.gain.value = v;
      o.type = kind;
      o.frequency.value = 261.63 * 2 ** (step / 12) * k;
      o.connect(part).connect(g);
      o.start(t);
      o.stop(t + long + 0.05);
    }
  };
  const play = () => {
    if (!on) return;
    const speed = Math.min(2.6, 0.62 + Math.abs(pace) * 1.9);
    const long = 0.34 / speed;
    if (Math.abs(pace) > 0.03 && !document.hidden) {
      const bar = Math.floor(beat / 3) % chords.length;
      const note = tune[beat % tune.length];
      if (note !== null) pipe(note + 12, long * 0.92, 0.07);
      if (beat % 3 === 0) pipe(chords[bar][0] - 12, long * 0.8, 0.1);
      else for (const c of chords[bar]) pipe(c, long * 0.4, 0.022, "square");
      beat++;
    }
    timer = setTimeout(play, long * 1000);
  };
  return {
    toggle(v: boolean) {
      on = v;
      clearTimeout(timer);
      if (!v) return;
      if (!ctx) {
        ctx = new AudioContext();
        out = ctx.createGain();
        out.gain.value = 0.6;
        out.connect(ctx.destination);
      }
      ctx.resume();
      play();
    },
    pace(v: number) {
      pace = v;
    },
    note(what: "hop" | "land" | "pop") {
      if (on) pipe({ hop: 24, land: -5, pop: 19 }[what], 0.09, 0.08, "sine");
    },
    stop() {
      on = false;
      clearTimeout(timer);
      ctx?.close();
    },
  };
}
