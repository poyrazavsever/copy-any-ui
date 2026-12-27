/* Wood on wood, made on the spot: a dry knock with two short resonances, and a low roll. */

const VOICE = {
  pin: { tones: [1180, 2050], long: 0.07, loud: 0.34 },
  ball: { tones: [430, 960], long: 0.11, loud: 0.5 },
  lane: { tones: [210, 520], long: 0.08, loud: 0.26 },
};

export function makeSound() {
  let audio: AudioContext | null = null;
  let hiss: AudioBuffer | null = null;
  let roll: { gain: GainNode; tone: BiquadFilterNode } | null = null;
  const last = { pin: 0, ball: 0, lane: 0 };

  return {
    on() {
      audio ??= new AudioContext();
      audio.resume();
      if (hiss) return;
      hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const source = audio.createBufferSource();
      source.buffer = hiss;
      source.loop = true;
      const tone = audio.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 140;
      const gain = audio.createGain();
      gain.gain.value = 0;
      source.connect(tone).connect(gain).connect(audio.destination);
      source.start();
      roll = { gain, tone };
    },
    off() {
      audio?.suspend();
    },
    rolling(speed: number) {
      if (audio?.state !== "running" || !roll) return;
      roll.gain.gain.setTargetAtTime(Math.min(0.5, speed * 0.09), audio.currentTime, 0.05);
      roll.tone.frequency.setTargetAtTime(90 + speed * 34, audio.currentTime, 0.05);
    },
    knock(kind: keyof typeof VOICE, force: number, x: number) {
      if (audio?.state !== "running" || !hiss) return;
      const now = audio.currentTime;
      if (now - last[kind] < 0.018) return;
      last[kind] = now;
      const { tones, long, loud } = VOICE[kind];
      const pan = audio.createStereoPanner();
      pan.pan.value = Math.max(-0.6, Math.min(0.6, x * 0.7));
      pan.connect(audio.destination);
      const bend = 0.92 + Math.random() * 0.16;
      tones.forEach((f, i) => {
        if (!audio || !hiss) return;
        const strike = audio.createBufferSource();
        strike.buffer = hiss;
        const body = audio.createBiquadFilter();
        body.type = "bandpass";
        body.frequency.value = f * bend;
        body.Q.value = 9;
        const gain = audio.createGain();
        gain.gain.setValueAtTime(loud * (0.15 + force) * (i ? 1.2 : 3), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + long * (i ? 0.6 : 1));
        strike.connect(body).connect(gain).connect(pan);
        strike.start(now, Math.random() * 0.8, long);
      });
    },
    end() {
      audio?.close();
      audio = null;
    },
  };
}
