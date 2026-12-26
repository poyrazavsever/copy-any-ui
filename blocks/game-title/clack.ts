/* Wood on wood, made on the spot. Silent until the player turns the sound up. */

export function makeClack() {
  let audio: AudioContext | null = null;
  let loud = 0;

  const knock = (force: number, side: number, pitch: number) => {
    if (audio?.state !== "running" || loud <= 0) return;
    const t = audio.currentTime;
    const pan = audio.createStereoPanner();
    pan.pan.value = Math.max(-0.7, Math.min(0.7, side));
    pan.connect(audio.destination);
    for (const [ratio, part, long] of [
      [1, 1, 0.09],
      [2.41, 0.5, 0.05],
      [5.2, 0.24, 0.02],
    ]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = "triangle";
      tone.frequency.setValueAtTime(pitch * ratio * 1.12, t);
      tone.frequency.exponentialRampToValueAtTime(pitch * ratio, t + 0.02);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.35 * loud * part * (0.25 + force), t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
      tone.connect(gain).connect(pan);
      tone.start(t);
      tone.stop(t + long + 0.01);
    }
  };

  return {
    /** 0 to 10. Call it from a click or a key, browsers ask for that. */
    volume: (v: number) => {
      loud = v / 10;
      if (loud > 0) {
        audio ??= new AudioContext();
        audio.resume();
      } else audio?.suspend();
    },
    stop: (force: number, side: number) => knock(force, side, 210 + (side + 0.5) * 90),
    tick: () => knock(0.12, 0, 520),
    close: () => audio?.close(),
  };
}
