import { almucantar, EDGE, ecliptic, figures, HORIZON, milky, START, sidereal, stars } from "./sky";
import s from "./star-atlas.module.css";

const n = (v: number) => Math.round(v * 1000) / 1000;
const tick = (r: number, parts: number) => `0.004 ${n((2 * Math.PI * r) / parts - 0.004)}`;

/** The same map as a drawing: what you see before the canvas is ready, and without scripts. */
export function Still() {
  const turn = `rotate(${n(-sidereal(START))})`;
  return (
    <svg className={s.still} viewBox="0 0 1 1" aria-hidden="true">
      <circle r={n(EDGE)} className={s.disc} />
      <circle cy={n(HORIZON.y)} r={n(HORIZON.r)} className={s.up} />
      {[30, 60].map((alt) => {
        const c = almucantar(alt);
        return <circle key={alt} cy={n(c.y)} r={n(c.r)} className={s.hair} />;
      })}
      <g transform={turn}>
        <circle r="1" className={s.hair} />
        <circle r="0.577" className={s.hair} />
        <circle cx={n(ecliptic.x)} r={n(ecliptic.r)} className={s.hair} />
        <path
          className={s.hair}
          d={milky
            .map(
              (line) =>
                `M${line
                  .filter((p) => p.dec > -38)
                  .map((p) => `${n(p.x)} ${n(p.y)}`)
                  .join("L")}`,
            )
            .join("")}
        />
        <path
          className={s.join}
          d={figures
            .flatMap((f) => f.lines)
            .map((l) => `M${n(l.a.x)} ${n(l.a.y)}L${n(l.b.x)} ${n(l.b.y)}`)
            .join("")}
        />
        {stars.map((p) => (
          <circle
            key={`${p.ra} ${p.dec}`}
            cx={n(p.x)}
            cy={n(p.y)}
            r={n(Math.max(0.0028, (5 - p.mag) * 0.0021))}
            className={s.star}
          />
        ))}
      </g>
      <path
        className={s.under}
        d={`M0 ${n(-EDGE)}a${n(EDGE)} ${n(EDGE)} 0 1 1-.001 0zM0 ${n(HORIZON.y - HORIZON.r)}a${n(HORIZON.r)} ${n(HORIZON.r)} 0 1 1-.001 0z`}
      />
      <circle cy={n(HORIZON.y)} r={n(HORIZON.r)} className={s.rim} />
      <circle r={n(EDGE)} className={s.ring} />
      <circle r={n(EDGE + 0.12)} className={s.ring} />
      <circle r={n(EDGE + 0.27)} className={s.ring} />
      <circle
        r={n(EDGE + 0.02)}
        className={s.ticks}
        strokeWidth="0.03"
        strokeDasharray={tick(EDGE + 0.02, 96)}
      />
      <circle
        r={n(EDGE + 0.14)}
        className={s.ticks}
        strokeWidth="0.03"
        strokeDasharray={tick(EDGE + 0.14, 365)}
      />
    </svg>
  );
}
