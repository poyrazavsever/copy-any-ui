// Two quiet plucked strings a true interval apart. Nothing sounds until somebody asks for it.

let audio: AudioContext | undefined;

function pluck(ctx: AudioContext, to: AudioNode, hz: number, at: number) {
  const parts = [1, 0.42, 0.2, 0.09];
  parts.forEach((share, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const length = 5.5 / (1 + i * 0.7);
    osc.frequency.value = hz * (i + 1);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(share, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + length);
    osc.connect(gain).connect(to);
    osc.start(at);
    osc.stop(at + length);
  });
}

let out: GainNode | undefined;

export function hush() {
  if (!audio || !out) return;
  out.gain.setTargetAtTime(0, audio.currentTime, 0.08);
  out = undefined;
}

export function play(ratio: number) {
  audio ??= new AudioContext();
  void audio.resume();
  hush();
  out = audio.createGain();
  out.gain.value = 0.075;
  out.connect(audio.destination);
  const now = audio.currentTime + 0.02;
  pluck(audio, out, 196, now);
  pluck(audio, out, 196 * ratio, now + 0.09);
}
