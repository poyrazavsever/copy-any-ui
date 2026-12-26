/* Two short high tones and a breath of noise: glass on glass, made on the spot. */

export function makeClicks() {
  let audio: AudioContext | null = null;
  let noise: AudioBuffer | null = null;
  let last = 0;

  return {
    on: () => {
      audio ??= new AudioContext();
      audio.resume();
      if (!noise) {
        noise = audio.createBuffer(1, audio.sampleRate * 0.03, audio.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      }
    },
    off: () => audio?.suspend(),
    click: (force: number, side: number) => {
      if (audio?.state !== "running" || !noise) return;
      const t = audio.currentTime;
      if (t - last < 0.012) return;
      last = t;
      const out = audio.createStereoPanner();
      out.pan.value = Math.max(-0.7, Math.min(0.7, side * 0.7));
      out.connect(audio.destination);
      const base = 2300 + Math.random() * 1500;
      for (const [ratio, loud, long] of [
        [1, 0.09, 0.07],
        [2.72, 0.05, 0.035],
      ]) {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = base * ratio;
        gain.gain.setValueAtTime(loud * (0.3 + 0.7 * force), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
        tone.connect(gain).connect(out);
        tone.start(t);
        tone.stop(t + long);
      }
      const hiss = audio.createBufferSource();
      const gain = audio.createGain();
      hiss.buffer = noise;
      gain.gain.value = 0.05 * force;
      hiss.connect(gain).connect(out);
      hiss.start(t);
    },
    stop: () => audio?.close(),
  };
}
