import { pitch } from "./tune";

/* One steel tooth: a clear tone, two overtones of a clamped bar that die at once, and a tick. */

export function makeComb() {
  let audio: AudioContext | null = null;
  let out: GainNode | null = null;

  function build() {
    audio = new AudioContext({ latencyHint: "interactive" });
    out = audio.createGain();
    out.gain.value = 0.5;
    const calm = audio.createDynamicsCompressor();
    // A little wooden room.
    const room = audio.createDelay(0.2);
    const again = audio.createGain();
    const dull = audio.createBiquadFilter();
    room.delayTime.value = 0.047;
    again.gain.value = 0.24;
    dull.type = "lowpass";
    dull.frequency.value = 2600;
    out.connect(calm);
    out.connect(room).connect(dull).connect(again).connect(room);
    again.connect(calm);
    calm.connect(audio.destination);
  }

  return {
    /** Call from a press: browsers keep sound off until then. */
    wake() {
      if (!audio) build();
      if (audio?.state !== "running") void audio?.resume();
    },
    pluck(note: number, loud: number) {
      if (!audio || !out) return;
      const t = audio.currentTime;
      const base = pitch(note);
      const long = 2.1 - note * 0.075;
      for (const [ratio, level, time] of [
        [1, 0.34, long],
        [2.002, 0.05, long * 0.5],
        [6.267, 0.055, 0.12],
      ]) {
        if (base * ratio > 15000) continue;
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = base * ratio;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(level * loud, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + time);
        tone.connect(gain).connect(out);
        tone.start(t);
        tone.stop(t + time);
      }
    },
    close() {
      void audio?.close();
      audio = null;
    },
  };
}
