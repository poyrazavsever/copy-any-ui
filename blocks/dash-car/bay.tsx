"use client";

import { DoorOpen, Lightbulb, Minus, PanelTopOpen, Plug, Plus, Unplug } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import s from "./dash-car.module.css";
import { Dial } from "./dial";
import { FLOOR, ROOF, Van } from "./van";

const BATTERY = 60; // kWh
const RATE = 11; // kW
const PRICE = 0.28; // euro per kWh
const HOURS_PER_SECOND = 1 / 6; // one second on screen is ten minutes in the bay
const START_CLOCK = 21 * 60 + 40;
const TRIPS = [
  { name: "Harbour", km: 180 },
  { name: "The lake", km: 260 },
  { name: "Grandma", km: 340 },
];

type Mode = "idle" | "charging" | "driving";
type Sim = {
  mode: Mode;
  kwh: number;
  hours: number;
  added: number;
  plug: number;
  slosh: number;
  time: number;
  tripEnd: number;
};

const clock = (minutes: number) => {
  const m = Math.round(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const span = (hours: number) => {
  const m = Math.round(hours * 60);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const levelOf = (kwh: number) => FLOOR - (kwh / BATTERY) * (FLOOR - ROOF);

export function Bay() {
  const [mode, setMode] = useState<Mode>("idle");
  const [plugged, setPlugged] = useState(false);
  const [kwh, setKwh] = useState(24);
  const [hours, setHours] = useState(0);
  const [added, setAdded] = useState(0);
  const [wish, setWish] = useState(260);
  const [temp, setTemp] = useState(20);
  const [rearBar, setRearBar] = useState(2.1);
  const [doorOpen, setDoorOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [lights, setLights] = useState(true);
  const [wheel, setWheel] = useState<"front" | "rear" | null>(null);

  // A colder or warmer cabin and a soft tyre both cost distance.
  const use = 15 + Math.abs(temp - 20) * 0.3 + (rearBar < 2.8 ? 0.6 : 0);
  const max = Math.min(400, Math.floor(((BATTERY / use) * 100) / 5) * 5);
  const range = Math.min((kwh / use) * 100, 400);
  const km = Math.round(range);
  const target = Math.min(max, Math.max(wish, Math.min(max, Math.ceil(km / 5) * 5)));
  const need = Math.max(0, (target * use) / 100 - kwh);
  const enough = need < 0.05;

  const liquid = useRef<SVGPathElement>(null);
  const surface = useRef<SVGPathElement>(null);
  const bubbles = useRef<SVGGElement>(null);
  const cable = useRef<SVGPathElement>(null);
  const pulse = useRef<SVGPathElement>(null);
  const plug = useRef<SVGGElement>(null);
  const frame = useRef(0);
  const sim = useRef<Sim>({
    mode: "idle",
    kwh: 24,
    hours: 0,
    added: 0,
    plug: 0,
    slosh: 0,
    time: 0,
    tripEnd: 0,
  });
  const wants = useRef({ goal: 0, plugged: false });
  wants.current = { goal: (target * use) / 100, plugged };

  const draw = useCallback(() => {
    const v = sim.current;
    const y = levelOf(v.kwh);
    const a = v.slosh;
    let top = "";
    for (let x = 60; x <= 900; x += 28) {
      const w = Math.sin(x / 74 + v.time * 3.1) * 6 + Math.sin(x / 41 - v.time * 4.3) * 3;
      top += `${top ? "L" : "M"}${x} ${(y + w * a).toFixed(1)}`;
    }
    liquid.current?.setAttribute("d", `${top}V420H60Z`);
    surface.current?.setAttribute("d", top);
    bubbles.current?.childNodes.forEach((n, i) => {
      const t = (v.time * (0.34 + (i % 4) * 0.07) + i * 0.37) % 1;
      const c = n as SVGCircleElement;
      c.setAttribute("cx", String(170 + ((i * 197) % 590) + Math.sin(v.time * 3 + i) * 5));
      c.setAttribute("cy", (FLOOR - t * (FLOOR - y)).toFixed(1));
      c.setAttribute("opacity", (a * Math.min(1, (1 - t) * 4)).toFixed(2));
    });
    const p = ease(v.plug);
    const x = 967 - 210 * p;
    const cy = 286 + 4 * p - Math.sin(p * Math.PI) * 54;
    const d =
      p < 0.02
        ? "M967 340C967 410 1040 402 1030 334S990 286 967 286"
        : `M967 340C${967 + 30 * (1 - p)} ${420 - 6 * p} ${x + 70 + 40 * p} ${430 - 14 * p} ${x} ${cy}`;
    cable.current?.setAttribute("d", d);
    pulse.current?.setAttribute("d", d);
    plug.current?.setAttribute("transform", `translate(${x} ${cy})`);
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (now: number) => {
      const v = sim.current;
      const dt = calm ? 10 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = wants.current;
      const goal = w.plugged ? 1 : 0;
      v.plug += Math.sign(goal - v.plug) * Math.min(Math.abs(goal - v.plug), dt / 0.75);
      if (v.mode === "charging" && v.plug === 1) {
        const h = Math.min(dt * HOURS_PER_SECOND, Math.max(0, (w.goal - v.kwh) / RATE));
        v.kwh += h * RATE;
        v.added += h * RATE;
        v.hours += h;
        if (v.kwh >= w.goal - 0.001) {
          v.mode = "idle";
          setMode("idle");
        }
      }
      if (v.mode === "driving") {
        v.kwh = Math.max(v.tripEnd, v.kwh - dt * 4.6);
        v.hours += dt * 0.3;
        if (v.kwh <= v.tripEnd) {
          v.mode = "idle";
          setMode("idle");
        }
      }
      const busy = v.mode === "driving" || (v.mode === "charging" && v.plug === 1);
      v.slosh += ((busy && !calm ? 1 : 0) - v.slosh) * Math.min(1, dt * (busy ? 3 : 1.6));
      if (!calm) v.time += dt;
      setKwh(v.kwh);
      setHours(v.hours);
      setAdded(v.added);
      draw();
      const settled = !busy && v.slosh < 0.01 && v.plug === goal && v.mode === "idle";
      frame.current = settled ? 0 : requestAnimationFrame(step);
      if (settled) v.slosh = 0;
    };
    frame.current = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => {
    draw();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [draw]);

  // The dashed line on the van is the same number as the knob on the dial.
  const markY = levelOf(Math.min(BATTERY, (target * use) / 100));

  const go = (next: Mode) => {
    sim.current.mode = next;
    setMode(next);
    wake();
  };
  const press = () => {
    if (mode === "driving") return;
    if (plugged) {
      setPlugged(false);
      wants.current.plugged = false;
      go("idle");
    } else if (enough) {
      setDoorOpen(false);
      setGateOpen(false);
      sim.current.tripEnd = Math.max((40 * use) / 100, kwh - (160 * use) / 100);
      go("driving");
    } else {
      sim.current.added = 0;
      setPlugged(true);
      wants.current.plugged = true;
      go("charging");
    }
  };
  const choose = (value: number) => {
    setWish(value);
    // Asking for more while the cable is in simply carries on charging.
    if (plugged && mode === "idle" && (value * use) / 100 > kwh + 0.05) go("charging");
  };

  const percent = Math.round((kwh / BATTERY) * 100);
  const status =
    mode === "charging"
      ? `Charging at ${RATE} kW, 600x speed`
      : mode === "driving"
        ? "Out for a spin"
        : plugged
          ? "Full enough to go"
          : "Resting in bay 4";
  const action =
    mode === "driving" ? "On the road" : plugged ? "Unplug" : enough ? "Go for a spin" : "Plug in";
  const cost = (plugged ? added + need : need) * PRICE;

  return (
    <>
      <section className={s.stage} aria-labelledby="bay-title">
        <div className={s.head}>
          <h1 id="bay-title">Pip, the small van</h1>
          <p className={s.status} role="status">
            <i data-on={mode === "charging"} aria-hidden="true" />
            {status}
          </p>
        </div>
        <p className={s.range}>
          <span>{km}</span> km
        </p>
        <p className={s.percent}>{percent}% in the battery</p>
        <p className={s.clock}>{clock(START_CLOCK + hours * 60)}</p>
        <Van
          doorOpen={doorOpen}
          gateOpen={gateOpen}
          lights={lights}
          charging={mode === "charging"}
          driving={mode === "driving"}
          temp={temp}
          rearSoft={rearBar < 2.8}
          level={levelOf(kwh)}
          wheel={wheel}
          onDoor={() => setDoorOpen((o) => !o)}
          onGate={() => setGateOpen((o) => !o)}
          onLights={() => setLights((o) => !o)}
          liquidRef={liquid}
          surfaceRef={surface}
          bubblesRef={bubbles}
          cableRef={cable}
          pulseRef={pulse}
          plugRef={plug}
          targetY={markY}
          targetOn={!enough}
        />
      </section>

      <section className={s.trip} aria-labelledby="bay-trip">
        <h2 id="bay-trip">How far tomorrow?</h2>
        <Dial now={range} target={target} max={max} onChange={choose} />
        <fieldset className={s.trips}>
          <legend className={s.hidden}>Usual trips</legend>
          {TRIPS.map((t) => (
            <button
              key={t.name}
              type="button"
              aria-pressed={wish === t.km}
              disabled={t.km < km || t.km > max}
              onClick={() => choose(t.km)}
            >
              {t.name}
            </button>
          ))}
        </fieldset>
        <dl className={s.sums}>
          <div>
            <dt>Time</dt>
            <dd>{span(need / RATE)}</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>€{cost.toFixed(2)}</dd>
          </div>
          <div>
            <dt>Ready</dt>
            <dd>{clock(START_CLOCK + (hours + need / RATE) * 60)}</dd>
          </div>
        </dl>
        <button
          type="button"
          className={s.action}
          onClick={press}
          aria-disabled={mode === "driving"}
        >
          {plugged ? <Unplug aria-hidden="true" /> : <Plug aria-hidden="true" />}
          {action}
        </button>
      </section>

      <section className={s.panel} aria-labelledby="bay-cabin">
        <h2 id="bay-cabin">Cabin</h2>
        <div className={s.cabin}>
          <button
            type="button"
            className={s.round}
            aria-label="Cooler"
            disabled={temp <= 16}
            onClick={() => setTemp((t) => t - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <p className={s.big} aria-live="polite">
            {temp}°
          </p>
          <button
            type="button"
            className={s.round}
            aria-label="Warmer"
            disabled={temp >= 28}
            onClick={() => setTemp((t) => t + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className={s.panel} aria-labelledby="bay-doors">
        <h2 id="bay-doors">Doors and lights</h2>
        <div className={s.switches}>
          <button type="button" aria-pressed={doorOpen} onClick={() => setDoorOpen(!doorOpen)}>
            <DoorOpen aria-hidden="true" />
            Side door
          </button>
          <button type="button" aria-pressed={gateOpen} onClick={() => setGateOpen(!gateOpen)}>
            <PanelTopOpen aria-hidden="true" />
            Tailgate
          </button>
          <button type="button" aria-pressed={lights} onClick={() => setLights(!lights)}>
            <Lightbulb aria-hidden="true" />
            Lights
          </button>
        </div>
      </section>

      <section className={s.panel} aria-labelledby="bay-tyres">
        <h2 id="bay-tyres">Tyres, bar</h2>
        <div className={s.tyres}>
          <button
            type="button"
            onPointerEnter={() => setWheel("front")}
            onPointerLeave={() => setWheel(null)}
            onFocus={() => setWheel("front")}
            onBlur={() => setWheel(null)}
          >
            <span className={s.big}>2.6</span>
            Front, good
          </button>
          <button
            type="button"
            data-soft={rearBar < 2.8}
            onPointerEnter={() => setWheel("rear")}
            onPointerLeave={() => setWheel(null)}
            onFocus={() => setWheel("rear")}
            onBlur={() => setWheel(null)}
            onClick={() => setRearBar(2.8)}
          >
            <span className={s.big}>{rearBar.toFixed(1)}</span>
            {rearBar < 2.8 ? "Rear, pump up" : "Rear, good"}
          </button>
        </div>
      </section>
    </>
  );
}
