/* A small bronze bell: five partials that fade at their own pace. Silent until switched on. */

const PARTIALS: [ratio: number, loud: number, long: number][] = [
  [0.5, 0.18, 2.4],
  [1, 1, 1.9],
  [1.19, 0.32, 1.3],
  [2.01, 0.42, 0.9],
  [2.98, 0.2, 0.45],
];

export function makeChime() {
  let audio: AudioContext | null = null;
  let out: GainNode | null = null;
  const last = new Map<number, number>();
  return {
    on() {
      if (!audio) {
        audio = new AudioContext();
        out = audio.createGain();
        out.gain.value = 0.32;
        const calm = audio.createDynamicsCompressor();
        out.connect(calm).connect(audio.destination);
      }
      void audio.resume();
    },
    off() {
      void audio?.suspend();
    },
    strike(note: number, force: number, pan: number) {
      if (!audio || !out || audio.state !== "running") return;
      const t = audio.currentTime;
      if (t - (last.get(note) ?? -1) < 0.05) return;
      last.set(note, t);
      const side = audio.createStereoPanner();
      side.pan.value = pan;
      side.connect(out);
      for (const [ratio, loud, long] of PARTIALS) {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = note * ratio;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(loud * force * 0.5, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + long * (0.5 + 0.5 * force));
        tone.connect(gain).connect(side);
        tone.start(t);
        tone.stop(t + long);
      }
    },
    close() {
      void audio?.close();
      audio = null;
    },
  };
}
