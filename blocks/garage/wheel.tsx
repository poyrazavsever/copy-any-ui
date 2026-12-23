import type { CSSProperties, Ref } from "react";
import s from "./garage.module.css";

/** The order every fitter knows: never the neighbour, always across. */
export const STAR = [0, 2, 4, 1, 3];

/**
 * A wheel in layers (tyre, rim, bolts, brake), each rendered for this page. The light sits on top and
 * does not turn. `rim` is the rim's share of the whole wheel, so a size change moves real proportions.
 */
export function Wheel({
  ref,
  rim = 0.7,
  className,
  lazy,
}: {
  ref?: Ref<HTMLDivElement>;
  rim?: number;
  className?: string;
  lazy?: boolean;
}) {
  const loading = lazy ? "lazy" : undefined;
  return (
    <div
      ref={ref}
      className={`${s.wheel} ${className ?? ""}`}
      style={{ "--rim": rim } as CSSProperties}
      aria-hidden="true"
    >
      <div className={s.well} />
      {/* biome-ignore lint/performance/noImgElement: small transparent render */}
      <img
        className={s.disc}
        src="/blocks/garage/disc.webp"
        alt=""
        width={520}
        height={520}
        loading={loading}
      />
      {/* biome-ignore lint/performance/noImgElement: small transparent render */}
      <img
        className={s.caliper}
        src="/blocks/garage/caliper.webp"
        alt=""
        width={190}
        height={294}
        loading={loading}
      />
      <div className={s.spin} data-spin>
        {/* biome-ignore lint/performance/noImgElement: transparent render */}
        <img
          className={s.tyre}
          src="/blocks/garage/tyre.webp"
          alt=""
          width={900}
          height={900}
          loading={loading}
        />
        <div className={s.rim}>
          {/* biome-ignore lint/performance/noImgElement: transparent render */}
          <img src="/blocks/garage/rim.webp" alt="" width={760} height={760} loading={loading} />
          {STAR.map((_, i) => {
            const a = ((36 + i * 72) * Math.PI) / 180;
            return (
              <span
                key={a}
                data-bolt={i}
                className={s.bolt}
                style={{
                  left: `${(50 + 9.67 * Math.cos(a)).toFixed(3)}%`,
                  top: `${(50 + 9.67 * Math.sin(a)).toFixed(3)}%`,
                }}
              />
            );
          })}
        </div>
      </div>
      <div className={s.light} />
    </div>
  );
}
