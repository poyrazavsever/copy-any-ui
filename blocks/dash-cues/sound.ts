import type { Noise } from "./show";

/** The four sound cues, made on the spot. Nothing is created before somebody asks for sound. */
export class Desk {
  private ctx?: AudioContext;

  on() {
    this.ctx ??= new AudioContext();
    void this.ctx.resume();
  }

  off() {
    void this.ctx?.close();
    this.ctx = undefined;
  }

  play(noise: Noise) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.connect(ctx.destination);
    const tone = (hz: number, type: OscillatorType, from: number, long: number, loud: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t + from);
      g.gain.exponentialRampToValueAtTime(loud, t + from + (type === "sine" ? 0.01 : 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + from + long);
      o.connect(g).connect(out);
      o.start(t + from);
      o.stop(t + from + long);
    };
    if (noise === "bell") {
      for (const from of [0, 1.1, 2.2])
        for (const [k, loud] of [
          [1, 0.12],
          [2.4, 0.05],
          [3.9, 0.025],
        ])
          tone(392 * k, "sine", from, 2.4 / k + 0.4, loud);
      return;
    }
    if (noise === "horn") {
      const low = ctx.createBiquadFilter();
      low.frequency.value = 340;
      out.disconnect();
      out.connect(low).connect(ctx.destination);
      for (const hz of [98, 98.7, 146.6]) tone(hz, "sawtooth", 0, 3, 0.09);
      return;
    }
    // Sea and storm: noise through a filter that swells.
    const long = noise === "storm" ? 6 : 7;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * long, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const low = ctx.createBiquadFilter();
    const top = noise === "storm" ? 1300 : 620;
    out.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i * 2.3 < long - 1; i++) {
      low.frequency.linearRampToValueAtTime(260, t + i * 2.3);
      low.frequency.linearRampToValueAtTime(top, t + i * 2.3 + 1.1);
      out.gain.linearRampToValueAtTime(0.03, t + i * 2.3 + 0.05);
      out.gain.linearRampToValueAtTime(noise === "storm" ? 0.16 : 0.09, t + i * 2.3 + 1.1);
    }
    out.gain.linearRampToValueAtTime(0.0001, t + long);
    src.connect(low).connect(out);
    src.start();
  }
}
