"use client";

import { type ReactNode, useEffect, useRef } from "react";
import type { SystemId } from "./plan";
import s from "./pricing-home-cover.module.css";

/** A pipe or cable: pale while it is off, then the colour runs along it. */
function Run({ d, flow = true }: { d: string; flow?: boolean }) {
  return (
    <>
      <path className={s.idle} d={d} />
      <path className={s.run} d={d} pathLength={1} />
      {flow && <path className={s.flow} d={d} />}
    </>
  );
}

function Lamp({ x, y, long }: { x: number; y: number; long: number }) {
  const top = y + long;
  return (
    <>
      <path className={s.glow} d={`M${x - 22} ${top + 18}h44l46 82h-136z`} />
      <path className={s.cord} d={`M${x} ${y}v${long}`} />
      <circle className={s.bulb} cx={x} cy={top + 19} r="8" />
      <path className={s.shade} d={`M${x - 9} ${top}h18l15 19h-48z`} />
    </>
  );
}

function Radiator({ x, y }: { x: number; y: number }) {
  return (
    <g className={s.radiator}>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x + i * 13} y={y} width="11" height="36" rx="4" />
      ))}
    </g>
  );
}

export function House({ on, onToggle }: { on: SystemId[]; onToggle: (id: SystemId) => void }) {
  const svg = useRef<SVGSVGElement>(null);

  // Water and flame rest while the house is off screen.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      el.dataset.live = String(e.isIntersecting);
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const system = (id: SystemId, plus: [number, number], hit: ReactNode, drawing: ReactNode) => (
    // biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the pointer, the row of buttons is the real control
    <g className={s.system} data-system={id} data-on={on.includes(id)} onClick={() => onToggle(id)}>
      {drawing}
      <g className={s.hit}>{hit}</g>
      <g className={s.plus} transform={`translate(${plus[0]} ${plus[1]})`}>
        <circle r="13" />
        <path d="M-5.5 0h11M0 -5.5v11" />
      </g>
    </g>
  );

  return (
    <svg
      ref={svg}
      className={s.house}
      viewBox="0 0 860 560"
      aria-hidden="true"
      data-lit={on.includes("wiring")}
    >
      <rect className={s.soil} x="-2000" y="466" width="5000" height="400" />

      {/* Shell */}
      <path className={s.wall} d="M596 30h40v90h-40z" />
      <path className={s.roof} d="M60 160 430 14l370 146z" />
      <path className={s.attic} d="M152 150 430 40l278 110z" />
      <path className={s.wall} d="M104 150h652v316h-652z" />
      <path className={s.room} d="M120 162h304v138h-304z" />
      <path className={s.warm} d="M436 162h304v138h-304z" />
      <path className={s.warm} d="M120 314h304v138h-304z" />
      <path className={s.warm} d="M436 314h304v138h-304z" />

      {/* Furniture, kept quiet */}
      <g className={s.thing}>
        <path d="M588 264a8 8 0 0 1 8-8h40v16h92v22h-10v6h-8v-6h-104v6h-8v-6h-10z" />
        <path d="M132 392h168v60h-168z" />
        <path d="M150 236h156v22q0 32-32 32h-92q-32 0-32-32z" />
        <path d="M166 290h14v10h-14zM276 290h14v10h-14z" />
      </g>
      <path className={s.counter} d="M126 384h180v9h-180z" />
      <path className={s.counter} d="M144 230h168v9h-168z" />
      <path className={s.window} d="M592 184h96v50h-96zM140 330h40v34h-40z" />

      {system(
        "drains",
        [92, 410],
        <path d="M80 300h110v24h-84v110h130v28h-130v90h-26zM-400 515h506v34h-506z" />,
        <g className={s.thick}>
          <Run d="M196 288V307H88V530H-500" />
          <Run d="M222 393V443H88V530H-500" />
        </g>,
      )}

      {system(
        "pipes",
        [318, 275],
        <path d="M300 200h36v310h-36zM194 348h120v24h-120zM336 484h600v24h-600z" />,
        <>
          <Run d="M1400 496H318V212Q318 204 310 204H298Q290 204 290 212V218" />
          <Run d="M318 362H214Q206 362 206 370V374" />
          <Run d="M318 424H362V400" />
          <path className={s.stream} d="M290 220V231" />
          <path className={s.stream} d="M206 375V385" />
        </>,
      )}

      {system(
        "boiler",
        [371, 346],
        <path d="M338 326h66v80h-66z" />,
        <>
          <Run d="M384 400V440H446" />
          <Run d="M430 440V288H446" />
          <Radiator x={446} y={258} />
          <Radiator x={446} y={410} />
          <rect className={s.boiler} x="342" y="328" width="58" height="74" rx="6" />
          <rect className={s.hatch} x="354" y="358" width="34" height="32" rx="4" />
          <g className={s.flame}>
            <path d="M371 364c9 8 11 12 11 16a11 9 0 0 1-22 0c0-5 3-7 5-9 1 2 2 3 3 3 2-2 3-6 3-10z" />
          </g>
        </>,
      )}

      {system(
        "wiring",
        [714, 352],
        <path d="M692 330h42v50h-42zM476 166h52v60h-52zM528 318h52v60h-52zM232 318h52v60h-52z" />,
        <>
          <Run flow={false} d="M714 336V166H504" />
          <Run flow={false} d="M714 336V318H258" />
          <Lamp x={504} y={166} long={22} />
          <Lamp x={556} y={318} long={20} />
          <Lamp x={258} y={318} long={14} />
          <rect className={s.unit} x="698" y="334" width="32" height="40" rx="3" />
          <path className={s.switches} d="M705 346v12M714 346v12M723 346v12" />
        </>,
      )}

      {system(
        "locks",
        [634, 420],
        <path d="M606 340h80v112h-80z" />,
        <>
          <path className={s.frame} d="M606 342h80v110h-80z" />
          <rect className={s.bolt} x="656" y="402" width="22" height="7" />
          <path className={s.door} d="M613 349h59v103h-59z" />
          <path className={s.pane} d="M624 360h37v24h-37z" />
          <rect className={s.plate} x="655" y="393" width="12" height="26" rx="3" />
          <circle className={s.key} cx="661" cy="406" r="3" />
        </>,
      )}
    </svg>
  );
}
