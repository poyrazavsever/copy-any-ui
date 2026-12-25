import {
  hertz,
  type KnobId,
  type Link,
  SHAPES,
  type SocketId,
  seconds,
  type Values,
  wobbles,
} from "./rack";

/** The machine behind the panel: every cable is a real connection between two audio nodes. */
export function createEngine() {
  let ctx: AudioContext | null = null;
  let rack: ReturnType<typeof build> | null = null;
  let values: Values | null = null;
  let links: Link[] = [];
  const wires = new Map<string, GainNode>();

  const build = (c: AudioContext) => {
    const gain = (v: number) => new GainNode(c, { gain: v });
    const soft = () => {
      const curve = Float32Array.from(
        { length: 513 },
        (_, i) => Math.tanh((i / 256 - 1) * 2) / 1.4,
      );
      return new WaveShaperNode(c, { curve });
    };
    const voice = () => {
      const osc = new OscillatorNode(c, { frequency: 130.8 });
      const pitch = gain(1200);
      const gate = gain(0);
      pitch.connect(osc.detune);
      osc.connect(gate);
      osc.start();
      return { osc, pitch, gate };
    };
    const a = voice();
    const b = voice();

    // A short delay in front lets a filter be patched into itself.
    const one = gain(0.6);
    const two = gain(0.6);
    const bend = gain(3600);
    const drive = soft();
    const lead = new DelayNode(c, { delayTime: 0.003 });
    const filter = new BiquadFilterNode(c, { type: "lowpass" });
    one.connect(drive);
    two.connect(drive);
    drive.connect(lead).connect(filter);
    bend.connect(filter.detune);
    const filtered = gain(1);
    filter.connect(filtered);

    const intoEcho = gain(1);
    const tape = new DelayNode(c, { maxDelayTime: 1 });
    const again = gain(0.4);
    const worn = new BiquadFilterNode(c, { type: "lowpass", frequency: 3200 });
    const press = soft();
    const echoed = gain(0.9);
    intoEcho.connect(echoed);
    intoEcho.connect(press).connect(tape).connect(worn).connect(echoed);
    worn.connect(again).connect(press);

    const lfo = new OscillatorNode(c, { frequency: 1 });
    const w1 = gain(0);
    const w2 = gain(0);
    lfo.connect(w1);
    lfo.connect(w2);
    lfo.start();

    const s1 = gain(0.5);
    const s2 = gain(0.5);
    const rumble = new BiquadFilterNode(c, { type: "highpass", frequency: 28 });
    const volume = gain(0.6);
    const limit = new DynamicsCompressorNode(c, { threshold: -12, ratio: 12, attack: 0.002 });
    const scope = new AnalyserNode(c, { fftSize: 4096 });
    s1.connect(new StereoPannerNode(c, { pan: -0.4 })).connect(rumble);
    s2.connect(new StereoPannerNode(c, { pan: 0.4 })).connect(rumble);
    rumble.connect(volume).connect(limit);
    limit.connect(scope);
    limit.connect(gain(0.6)).connect(c.destination);

    const sockets: Record<SocketId, AudioNode> = {
      "a.pitch": a.pitch,
      "a.out": a.gate,
      "b.pitch": b.pitch,
      "b.out": b.gate,
      "f.one": one,
      "f.two": two,
      "f.cutoff": bend,
      "f.out": filtered,
      "e.in": intoEcho,
      "e.out": echoed,
      "w.one": w1,
      "w.two": w2,
      "s.one": s1,
      "s.two": s2,
    };
    return { a, b, filter, tape, again, lfo, w1, w2, volume, scope, sockets };
  };

  const slide = (p: AudioParam, to: number, slow = 0.02) => {
    if (ctx) p.setTargetAtTime(to, ctx.currentTime, slow);
  };
  const turn = (id: KnobId, v: number) => {
    if (values) values = { ...values, [id]: v };
    if (!rack) return;
    if (id === "shapeA") rack.a.osc.type = SHAPES[v];
    if (id === "shapeB") rack.b.osc.type = SHAPES[v];
    if (id === "tuneA") slide(rack.a.osc.detune, v * 100);
    if (id === "tuneB") slide(rack.b.osc.detune, v * 100 + 4);
    if (id === "cutoff") slide(rack.filter.frequency, hertz(v));
    if (id === "edge") slide(rack.filter.Q, 0.5 + (v / 100) * 17);
    if (id === "time") slide(rack.tape.delayTime, seconds(v), 0.12);
    if (id === "repeats") slide(rack.again.gain, v / 100);
    if (id === "speed") slide(rack.lfo.frequency, wobbles(v));
    if (id === "depth") {
      slide(rack.w1.gain, v / 100);
      slide(rack.w2.gain, v / 100);
    }
    if (id === "volume") slide(rack.volume.gain, (v / 100) ** 2);
  };
  const patch = (next: Link[]) => {
    links = next;
    if (!ctx || !rack) return;
    const want = new Set(next.map((l) => `${l.from}>${l.to}`));
    for (const [name, wire] of wires)
      if (!want.has(name)) {
        wires.delete(name);
        slide(wire.gain, 0, 0.012);
        setTimeout(() => wire.disconnect(), 120);
      }
    for (const l of next) {
      const name = `${l.from}>${l.to}`;
      if (wires.has(name)) continue;
      const wire = new GainNode(ctx, { gain: 0 });
      rack.sockets[l.from].connect(wire).connect(rack.sockets[l.to]);
      slide(wire.gain, 1, 0.012);
      wires.set(name, wire);
    }
  };

  return {
    /** Only ever called from a press. */
    async start(v: Values, l: Link[]) {
      if (!ctx) {
        ctx = new AudioContext();
        rack = build(ctx);
        values = v;
        links = l;
        for (const [id, n] of Object.entries(v)) turn(id as KnobId, n);
        patch(links);
      }
      if (ctx.state !== "running") await ctx.resume();
    },
    turn,
    patch,
    now: () => ctx?.currentTime ?? 0,
    note(semis: number, at?: number, off?: number) {
      if (!ctx || !rack) return;
      const t = Math.max(ctx.currentTime, at ?? 0);
      for (const { osc, gate } of [rack.a, rack.b]) {
        osc.frequency.setTargetAtTime(130.81 * 2 ** (semis / 12), t, 0.006);
        if (at === undefined) gate.gain.cancelScheduledValues(t);
        gate.gain.setTargetAtTime(0.7, t, 0.008);
        if (off) gate.gain.setTargetAtTime(0, off, 0.09);
      }
    },
    hush() {
      if (!ctx || !rack) return;
      for (const { gate, osc } of [rack.a, rack.b]) {
        osc.frequency.cancelScheduledValues(ctx.currentTime);
        gate.gain.cancelScheduledValues(ctx.currentTime);
        gate.gain.setTargetAtTime(0, ctx.currentTime, 0.09);
      }
    },
    scope: () => (ctx?.state === "running" ? (rack?.scope ?? null) : null),
    sleep(on: boolean) {
      if (on) ctx?.suspend();
      else ctx?.resume();
    },
    stop() {
      ctx?.close();
      ctx = null;
      rack = null;
      wires.clear();
    },
  };
}
export type Engine = ReturnType<typeof createEngine>;
