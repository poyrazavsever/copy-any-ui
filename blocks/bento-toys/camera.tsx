"use client";

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import s from "./bento-toys.module.css";
import { calm, clamp, type Spring, spring } from "./motion";
import { tick } from "./sound";

const stops = [2, 2.8, 4, 5.6, 8, 11, 16];
const LENS = { x: 292, y: 186 };
const opening = (stop: number) => 45 - stop * 5.8;

/** Seven blades: a heptagon in the middle and the line of every blade out to the rim. */
function iris(r: number) {
  const n = 7;
  const turn = r * 0.028;
  const at = (i: number, far: number, more = 0) => {
    const a = (i / n) * Math.PI * 2 + turn + more;
    return [Math.cos(a) * far, Math.sin(a) * far];
  };
  const points = Array.from({ length: n }, (_, i) => at(i, r));
  const hole = points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");
  const lines = points
    .map(([x, y], i) => {
      const [qx, qy] = points[(i + 1) % n];
      const len = Math.hypot(x - qx, y - qy) || 1;
      const [ux, uy] = r < 0.5 ? at(i, 1, 2.2) : [(x - qx) / len, (y - qy) / len];
      const b = x * ux + y * uy;
      const far = -b + Math.sqrt(b * b + 52 * 52 - r * r);
      return `M${x.toFixed(1)} ${y.toFixed(1)}l${(ux * far).toFixed(1)} ${(uy * far).toFixed(1)}`;
    })
    .join("");
  return { leaf: `M-52 0a52 52 0 1 0 104 0a52 52 0 1 0 -104 0Z${hole}Z`, lines };
}

const views = [
  { id: "hill", alt: "a hill at sunset" },
  { id: "cat", alt: "a cat on a windowsill" },
  { id: "plant", alt: "a plant in a pot" },
  { id: "boat", alt: "a small boat" },
] as const;

function View({ id }: { id: (typeof views)[number]["id"] }) {
  if (id === "hill")
    return (
      <>
        <rect width="104" height="104" fill="#f6a56b" />
        <circle cx="66" cy="50" r="17" fill="#fff0c4" />
        <path d="M0 72q30 -26 60 -8t44 -10v50H0Z" fill="#c9573f" />
        <path d="M0 88q34 -20 62 -6t42 -4v26H0Z" fill="#6d2f45" />
      </>
    );
  if (id === "cat")
    return (
      <>
        <rect width="104" height="104" fill="#a9cbe8" />
        <path d="M50 0h6v84h-6ZM0 34h104v5H0Z" fill="#f4f1e8" />
        <rect y="84" width="104" height="20" fill="#e8d9be" />
        <path
          d="M30 84q-3 -26 10 -34l-3 -17l10 7h9l10 -7l-3 17q14 9 11 34q12 2 15 -10q4 3 0 9q-5 9 -17 8H30Z"
          fill="#2f2a33"
        />
        <path d="M45 48l3 2M58 50l3 -2" stroke="#f6d25c" strokeWidth="2.6" strokeLinecap="round" />
      </>
    );
  if (id === "plant")
    return (
      <>
        <rect width="104" height="104" fill="#f3c9c0" />
        <rect y="82" width="104" height="22" fill="#e09d90" />
        <path
          d="M52 66q-4 -30 -30 -34q2 28 30 34q-2 -38 14 -50q14 26 -14 50q10 -22 32 -20q-6 22 -32 20"
          fill="#2f7a55"
        />
        <path d="M36 64h32l-5 28H41Z" fill="#c2512f" />
        <path d="M34 60h36v8H34Z" fill="#d9663f" />
      </>
    );
  return (
    <>
      <rect width="104" height="104" fill="#cfe4e3" />
      <rect y="60" width="104" height="44" fill="#2e6f87" />
      <path d="M52 14v44H24Z" fill="#fff" />
      <path d="M56 24v34h20Z" fill="#e2492f" />
      <path d="M22 62h62l-10 16H32Z" fill="#4a2c22" />
      <path
        d="M8 84h22M64 90h28M38 96h16"
        stroke="#8fc0cd"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  );
}

export function Camera() {
  const [stop, setStop] = useState(2);
  const [prints, setPrints] = useState<{ n: number; stop: number }[]>([]);
  const toy = useRef<HTMLDivElement>(null);
  const leaf = useRef<SVGPathElement>(null);
  const lines = useRef<SVGPathElement>(null);
  const ring = useRef<SVGGElement>(null);
  const flash = useRef<SVGGElement>(null);
  const blades = useRef<Spring>(null);
  const collar = useRef<Spring>(null);
  const body = useRef<Spring>(null);
  const hand = useRef({ held: false, from: 0, stop: 0 });
  const count = useRef(0);
  const busy = useRef<ReturnType<typeof setTimeout>[]>([]);
  const start = iris(opening(2));

  useEffect(() => {
    const show = (r: number) => {
      const d = iris(Math.max(0, r));
      leaf.current?.setAttribute("d", d.leaf);
      lines.current?.setAttribute("d", d.lines);
    };
    const a = spring(show, 900, 44, opening(2));
    const b = spring(
      (v) => ring.current?.setAttribute("transform", `rotate(${v.toFixed(2)})`),
      420,
      22,
      52,
    );
    const c = spring(
      (v) => {
        if (toy.current)
          toy.current.style.transform = `translate(${v * 0.5}px, ${v}px) rotate(${v * 0.22}deg)`;
      },
      380,
      13,
    );
    blades.current = a;
    collar.current = b;
    body.current = c;
    const waits = busy.current;
    return () => {
      for (const x of [a, b, c]) x.stop();
      for (const w of waits) clearTimeout(w);
    };
  }, []);

  const set = (next: number) => {
    const n = clamp(Math.round(next), 0, stops.length - 1);
    if (n !== stop) tick(4200);
    setStop(n);
    blades.current?.to(opening(n));
    if (!hand.current.held) collar.current?.to(n * 26);
  };

  const shoot = () => {
    tick(1200);
    blades.current?.to(0);
    body.current?.kick(-110);
    const wait = (ms: number, run: () => void) => busy.current.push(setTimeout(run, ms));
    wait(110, () => {
      tick(1800);
      blades.current?.to(opening(stop));
    });
    if (!calm())
      flash.current?.animate([{ opacity: 1 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], {
        duration: 420,
        easing: "ease-out",
      });
    const n = ++count.current;
    wait(calm() ? 0 : 260, () => setPrints((old) => [...old.slice(-1), { n, stop }]));
  };

  const angle = (e: PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) /
      Math.PI
    );
  };
  const grab = (e: PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { held: true, from: angle(e), stop: stop * 26 };
  };
  const turn = (e: PointerEvent) => {
    const h = hand.current;
    if (!h.held) return;
    const now = angle(e);
    let d = now - h.from;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    h.from = now;
    h.stop = clamp(h.stop + d, -8, 164);
    collar.current?.to(h.stop);
    set(h.stop / 26);
  };
  const free = () => {
    if (!hand.current.held) return;
    hand.current.held = false;
    collar.current?.to(stop * 26);
  };
  const keys = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: stop + 1,
      ArrowUp: stop + 1,
      ArrowLeft: stop - 1,
      ArrowDown: stop - 1,
      Home: 0,
      End: stops.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    set(to);
  };

  const last = prints.at(-1);
  return (
    <div className={`${s.toy} ${s.camera}`}>
      <div ref={toy} className={s.sway}>
        <svg viewBox="0 0 480 340" aria-hidden="true">
          <defs>
            <linearGradient id="cm-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f7f8f7" />
              <stop offset="1" stopColor="#c4c8c6" />
            </linearGradient>
            <linearGradient id="cm-hide" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0" stopColor="#3a3f3f" />
              <stop offset="1" stopColor="#1e2222" />
            </linearGradient>
            <pattern
              id="cm-grain"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(38)"
            >
              <circle cx="2" cy="2" r="1.3" fill="#565c5b" opacity="0.5" />
              <circle cx="5.4" cy="5.2" r="1" fill="#0d1010" opacity="0.6" />
            </pattern>
            <linearGradient id="cm-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.45" stopColor="#b3b8b6" />
              <stop offset="0.6" stopColor="#8b918f" />
              <stop offset="1" stopColor="#e4e7e5" />
            </linearGradient>
            <radialGradient id="cm-deep" cx="0.4" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#5d4a9c" />
              <stop offset="0.5" stopColor="#1f2350" />
              <stop offset="1" stopColor="#090a16" />
            </radialGradient>
            <linearGradient id="cm-leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#565b5e" />
              <stop offset="1" stopColor="#25282a" />
            </linearGradient>
            <radialGradient id="cm-flash">
              <stop offset="0" stopColor="#fffdf0" />
              <stop offset="0.35" stopColor="#ffeb9e" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffd84a" stopOpacity="0" />
            </radialGradient>
            <filter id="cm-soft" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow
                dx="0"
                dy="7"
                stdDeviation="8"
                floodColor="#1f2a2a"
                floodOpacity="0.28"
              />
            </filter>
          </defs>

          {prints.map((p) => (
            <g key={p.n} className={s.print} data-old={p.n !== last?.n ? "" : undefined}>
              <g filter="url(#cm-soft)">
                <rect width="124" height="150" rx="5" fill="#fdfcf8" />
              </g>
              <g transform="translate(10 11)">
                <rect width="104" height="104" fill="#39413a" />
                <g className={s.develop} style={{ filter: `brightness(${1.16 - p.stop * 0.09})` }}>
                  <View id={views[(p.n - 1) % views.length].id} />
                </g>
              </g>
            </g>
          ))}

          <g className={s.shutter}>
            <rect x="78" y="30" width="58" height="32" rx="9" fill="#a32a17" />
            <rect x="78" y="28" width="58" height="22" rx="9" fill="#e2492f" />
            <rect x="84" y="30.5" width="46" height="5" rx="2.5" fill="#ff8f7a" />
          </g>
          <g fill="#101313">
            {[16, 12, 8, 4].map((d) => (
              <rect key={d} x={36 + d} y={48 + d * 0.6} width="424" height="262" rx="42" />
            ))}
          </g>
          <rect x="36" y="48" width="424" height="262" rx="42" fill="url(#cm-hide)" />
          <rect x="36" y="48" width="424" height="262" rx="42" fill="url(#cm-grain)" />
          <path d="M36 122V90q0 -42 42 -42h340q42 0 42 42v32Z" fill="url(#cm-metal)" />
          <path
            d="M37.5 121V90q0 -40.5 40.5 -40.500h340q40.5 0 40.5 40.5"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
          />
          <path d="M36 122.500h424" stroke="#0c0e0e" strokeOpacity="0.55" strokeWidth="3" />
          <path
            d="M36 288q8 22 42 22h340q34 0 42 -22"
            fill="none"
            stroke="#6a706f"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />

          <rect x="62" y="70" width="80" height="38" rx="9" fill="#8f9593" />
          <rect x="64" y="72" width="76" height="34" rx="7" fill="#e9eef0" />
          <g stroke="#c3ccd0" strokeWidth="1.6">
            {[74, 84, 94, 104, 114, 124, 134].map((x) => (
              <path key={x} d={`M${x} 72v34`} />
            ))}
          </g>
          <path d="M64 72h34l-20 34H64Z" fill="#fff" opacity="0.6" />
          <g ref={flash} className={s.flash}>
            <circle cx="102" cy="89" r="120" fill="url(#cm-flash)" />
          </g>
          <rect x="398" y="68" width="42" height="34" rx="9" fill="#8f9593" />
          <rect x="400" y="70" width="38" height="30" rx="7" fill="#12161c" />
          <path d="M400 76q0 -6 6 -6h14l-16 28q-4 -2 -4 -5Z" fill="#54617a" opacity="0.7" />
          <text className={s.stamp} x="64" y="278">
            blink
          </text>
          <circle cx="76" cy="152" r="7" fill="#e2492f" />
          <circle cx="74" cy="150" r="2.4" fill="#ffb3a4" />

          <g transform={`translate(${LENS.x} ${LENS.y})`}>
            <circle cx="6" cy="9" r="108" fill="#070909" opacity="0.5" />
            <circle r="106" fill="url(#cm-ring)" />
            <circle r="98" fill="#1a1d1e" />
            <g ref={ring} transform="rotate(52)">
              {Array.from({ length: 60 }, (_, i) => (
                <rect
                  // biome-ignore lint/suspicious/noArrayIndexKey: sixty equal ridges
                  key={i}
                  x="-1.7"
                  y="-97"
                  width="3.4"
                  height="13"
                  rx="1.5"
                  fill={i ? "#3d4244" : "#ffc93c"}
                  transform={`rotate(${i * 6})`}
                />
              ))}
            </g>
            <circle r="81" fill="url(#cm-ring)" />
            <circle r="77" fill="#0d0f10" />
            <circle r="66" fill="none" stroke="#3a3f41" strokeWidth="1.5" />
            <text className={s.scale} y="-68.5">
              f/{stops[stop]}
            </text>
            <circle r="53" fill="url(#cm-deep)" />
            <circle cx="9" cy="12" r="15" fill="#8f7bff" opacity="0.32" />
            <path ref={leaf} d={start.leaf} fill="url(#cm-leaf)" fillRule="evenodd" />
            <path ref={lines} d={start.lines} stroke="#0c0e0f" strokeWidth="1.3" />
            <circle r="52.5" fill="none" stroke="#050607" strokeWidth="3" />
            <path
              d="M-42 -14a44 44 0 0 1 40 -30q6 0 5 4q-28 2 -38 30q-4 4 -7 -4Z"
              fill="#fff"
              opacity="0.5"
            />
            <circle cx="25" cy="29" r="5" fill="#fff" opacity="0.28" />
          </g>
        </svg>
        <button
          type="button"
          className={`${s.hit} ${s.release}`}
          style={{ left: "15%", top: "3%", width: "15%", height: "14%", borderRadius: 12 }}
          aria-label="Take a picture"
          onClick={shoot}
        />
        <div
          role="slider"
          tabIndex={0}
          className={`${s.hit} ${s.dial}`}
          style={{ left: "39%", top: "24%", width: "43.7%", height: "61.8%", borderRadius: "50%" }}
          aria-label="Aperture"
          aria-valuemin={0}
          aria-valuemax={stops.length - 1}
          aria-valuenow={stop}
          aria-valuetext={`f/${stops[stop]}`}
          onPointerDown={grab}
          onPointerMove={turn}
          onPointerUp={free}
          onPointerCancel={free}
          onKeyDown={keys}
        />
      </div>
      <p className={s.quiet} aria-live="polite">
        {last ? `A print comes out: ${views[(last.n - 1) % views.length].alt}.` : ""}
      </p>
    </div>
  );
}
