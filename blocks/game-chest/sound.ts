/* Wood on wood, made on the spot: a short knock with a hollow ring, and a small chime. */

export type Sounds = ReturnType<typeof makeSounds>;

export function makeSounds() {
  let audio: AudioContext | null = null;
  let grit: AudioBuffer | null = null;

  const tone = (
    hz: number,
    loud: number,
    long: number,
    wait = 0,
    shape: OscillatorType = "sine",
  ) => {
    if (audio?.state !== "running") return;
    const t = audio.currentTime + wait;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = shape;
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + long);
  };
  const tap = (loud: number, hz: number) => {
    if (audio?.state !== "running" || !grit) return;
    const s = audio.createBufferSource();
    const f = audio.createBiquadFilter();
    const g = audio.createGain();
    s.buffer = grit;
    f.type = "bandpass";
    f.frequency.value = hz;
    f.Q.value = 1.2;
    g.gain.value = loud;
    s.connect(f).connect(g).connect(audio.destination);
    s.start();
  };
  return {
    on: () => {
      audio ??= new AudioContext();
      audio.resume();
      if (grit) return;
      grit = audio.createBuffer(1, audio.sampleRate * 0.06, audio.sampleRate);
      const d = grit.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
    },
    off: () => audio?.suspend(),
    /** The panel meets its stop. */
    click: () => {
      tap(0.9, 1500);
      tone(410, 0.16, 0.09);
      tone(655, 0.07, 0.06);
    },
    /** Pushed, and nothing gives. */
    knock: () => {
      tap(0.5, 500);
      tone(170, 0.2, 0.11);
    },
    chime: (i: number) => {
      const hz = [523.25, 659.25, 880][i] ?? 523.25;
      tone(hz, 0.12, 1.1);
      tone(hz * 2.01, 0.04, 0.6);
    },
    stop: () => audio?.close(),
  };
}
