/** A slow, soft piece made of sine waves: one low note and one quiet chord per beat. */

export const BEAT = 1.5; // seconds
const BASS = [110, 110, 87.31, 98];
const CHORDS = [
  [440, 554.37, 659.26],
  [440, 554.37, 739.99],
  [349.23, 440, 523.25],
  [392, 493.88, 587.33],
];

export function createTone() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 1400;
  out.gain.value = 0;
  out.connect(soft).connect(ctx.destination);
  let beat = 0;
  let start = 0;
  let timer = 0;

  const note = (hz: number, at: number, loud: number, length: number, rise: number) => {
    const wave = ctx.createOscillator();
    const gain = ctx.createGain();
    wave.type = "sine";
    wave.frequency.value = hz;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + rise);
    gain.gain.exponentialRampToValueAtTime(0.0004, at + length);
    wave.connect(gain).connect(out);
    wave.start(at);
    wave.stop(at + length + 0.05);
  };
  const write = () => {
    while (start + beat * BEAT < ctx.currentTime + 0.4) {
      const at = start + beat * BEAT;
      const bar = Math.floor(beat / 2) % 4;
      note(BASS[bar], at, 0.5, 1.4, 0.03);
      note(BASS[bar] * 2, at, 0.12, 0.9, 0.02);
      if (beat % 2 === 0)
        for (const [i, hz] of CHORDS[bar].entries()) note(hz, at + i * 0.09, 0.09, 2.8, 0.35);
      beat++;
    }
  };

  return {
    play() {
      ctx.resume();
      start = ctx.currentTime + 0.06;
      beat = 0;
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(0.16, ctx.currentTime, 0.05);
      write();
      timer = window.setInterval(write, 120);
    },
    /** Seconds since the first beat. */
    clock: () => ctx.currentTime - start,
    stop() {
      window.clearInterval(timer);
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.09);
    },
    close() {
      window.clearInterval(timer);
      ctx.close();
    },
  };
}
