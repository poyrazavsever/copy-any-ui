import type { CSSProperties, ReactNode } from "react";
import s from "./app-download.module.css";

/** One element that rises off the glass. z is its resting height, i its place in the stagger. */
function Lift({
  z,
  i,
  className,
  children,
}: {
  z: number;
  i: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`${s.lift} ${className ?? ""}`}
      style={{ "--z": `${z / 16}em`, "--i": i } as CSSProperties}
    >
      {children}
    </div>
  );
}

const edge = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
// Minutes in the water, Monday to Sunday.
const week = [
  { d: "M", v: 34 },
  { d: "T", v: 52 },
  { d: "W", v: 0 },
  { d: "T", v: 61 },
  { d: "F", v: 44 },
  { d: "S", v: 100 },
  { d: "S", v: 0 },
];

/** A phone drawn in CSS: stacked slabs for the metal edge, a clipped screen, and layers floating above it. */
export function Phone({ scene }: { scene: number }) {
  return (
    <div className={s.phone}>
      {edge.map((n) => (
        <span key={n} className={s.slab} style={{ "--n": n } as CSSProperties} />
      ))}
      <span className={s.bezel} />

      {/* 1: tide */}
      <div className={s.view} data-on={scene === 0 || undefined} data-idle={scene < 0 || undefined}>
        <div className={s.base}>
          <div className={s.viewHead}>
            <b>Porth Wen</b>
            <span>Tuesday</span>
          </div>
          <p className={s.big}>
            2h 10m
            <span>until high water</span>
          </p>
          <svg
            aria-hidden="true"
            className={s.curve}
            viewBox="0 0 320 210"
            preserveAspectRatio="none"
          >
            <path
              className={s.curveFill}
              d="M0 150C40 190 70 190 110 130S180 22 225 30s60 90 95 126v54H0z"
            />
            <path
              className={s.curveLine}
              d="M0 150C40 190 70 190 110 130S180 22 225 30s60 90 95 126"
            />
            <path className={s.curveNow} d="M130 98V210" />
          </svg>
          <div className={s.hours}>
            <span>06</span>
            <span>10</span>
            <span>14</span>
            <span>18</span>
          </div>
        </div>
        <Lift z={46} i={0} className={s.nowDot} />
        <Lift z={78} i={1} className={s.nowTag}>
          3.4 m, rising
        </Lift>
        <Lift z={104} i={2} className={s.window}>
          <span>Calm window</span>
          <b>14:10 to 15:40</b>
        </Lift>
        <Lift z={40} i={3} className={`${s.cell} ${s.cellL}`}>
          <span>Water</span>
          <b>13.8°</b>
        </Lift>
        <Lift z={40} i={4} className={`${s.cell} ${s.cellR}`}>
          <span>Wind</span>
          <b>6 kn</b>
        </Lift>
      </div>

      {/* 2: map */}
      <div className={s.view} data-on={scene === 1 || undefined}>
        <div className={`${s.base} ${s.map}`}>
          <svg aria-hidden="true" viewBox="0 0 340 710" preserveAspectRatio="xMidYMid slice">
            <path
              className={s.land}
              d="M340 0H214c-14 46 22 74 8 118s-74 46-86 96 34 74 30 122-62 62-64 112 44 66 52 114-14 88-34 148h220z"
            />
            <path
              className={s.contour}
              d="M192 0c-14 50 14 76 2 112s-74 50-84 104 32 72 28 116-62 66-64 118 44 70 52 112-14 86-34 148M164 0c-12 48 6 74-4 104S84 158 76 214s30 72 26 110-60 68-62 124 42 74 50 114-10 86-30 148"
            />
            <path
              className={s.road}
              d="M340 92c-40 20-62 62-58 118s-44 84-40 146-52 88-40 156 38 96 30 198"
            />
          </svg>
          <div className={s.viewHead}>
            <b>Ways in</b>
            <span>3 near you</span>
          </div>
        </div>
        <Lift z={34} i={0} className={`${s.pin} ${s.pinA}`} />
        <Lift z={34} i={1} className={`${s.pin} ${s.pinB}`} />
        <Lift z={34} i={2} className={`${s.pin} ${s.pinC}`} />
        <Lift z={84} i={2} className={s.pinTag}>
          North slipway
        </Lift>
        <Lift z={104} i={3} className={s.sheet}>
          <b>North slipway</b>
          <span>Six minutes on foot. Sand underfoot, gentle slope.</span>
          <i>Take me there</i>
        </Lift>
      </div>

      {/* 3: log */}
      <div className={s.view} data-on={scene === 2 || undefined}>
        <div className={s.base}>
          <div className={s.viewHead}>
            <b>Your swims</b>
            <span>This week</span>
          </div>
          <p className={s.big}>
            1h 51m
            <span>in the water</span>
          </p>
          <div className={s.days}>
            {week.map((w, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed list, day letters repeat
              <span key={i}>{w.d}</span>
            ))}
          </div>
        </div>
        {week.map(
          (w, i) =>
            w.v > 0 && (
              <Lift
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed list, day letters repeat
                key={i}
                z={w.v === 100 ? 34 : 22}
                i={i * 0.5}
                className={`${s.col} ${w.v === 100 ? s.colBest : ""}`}
              >
                <span style={{ "--h": w.v / 100, "--x": i } as CSSProperties} />
              </Lift>
            ),
        )}
        <Lift z={104} i={4} className={s.saved}>
          <b>Saturday, 38 min</b>
          <span>Cold for the first two, then perfect.</span>
        </Lift>
      </div>

      <span className={s.island} />
      <span className={s.glare} />
    </div>
  );
}
