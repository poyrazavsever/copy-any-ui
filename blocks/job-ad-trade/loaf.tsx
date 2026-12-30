import s from "./job-ad-trade.module.css";
import { part } from "./sky";

const BODY =
  "M-150 22C-150-50-90-86 0-86S150-50 150 22C150 50 132 60 108 60H-108C-132 60-150 50-150 22Z";

/** One loaf through the shift: a ball of dough, shaped, baked, and sold slice by slice. */
export function Loaf({ time }: { time: number }) {
  const shaped = part(time, 200, 240);
  const baked = part(time, 240, 268);
  const sold = part(time, 420, 615);
  const steam = part(time, 276, 286) * (1 - part(time, 330, 360));

  const cut = 150 - 158 * sold;
  const top = 22 - 108 * Math.sqrt(Math.max(0, 1 - (cut / 150) ** 2));
  const r = (n: number) => Math.round(n * 100) / 100;
  const wide = 0.6 + 0.4 * shaped;
  const high = 0.94 - 0.16 * shaped + 0.22 * baked;

  return (
    <g>
      <g transform={`translate(0 72) scale(${r(1.18 * wide)} ${r(1.18 * high)}) translate(0 -60)`}>
        <clipPath id="job-ad-body">
          <path d={BODY} />
        </clipPath>
        <clipPath id="job-ad-left">
          <rect height="190" width={r(cut + 170)} x="-170" y="-110" />
        </clipPath>
        <g clipPath="url(#job-ad-left)">
          <g clipPath="url(#job-ad-body)">
            <path className={s.under} d={BODY} />
            <path className={s.crust} d="M-170 10C-120 44-60 46 20 40S140 14 170-30V-110H-170Z" />
            <path className={s.shine} d="M-128-8C-122-30-108-46-92-55" />
            {[-84, -8, 68].map((x) => (
              <g key={x} transform={`translate(${x} -26) rotate(24)`}>
                <path
                  className={s.score}
                  d="M0-50C20-24 20 20 0 46C-14 20-14-24 0-50Z"
                  transform={`scale(${r(0.12 + 0.88 * baked)} 1)`}
                  opacity={shaped}
                />
              </g>
            ))}
          </g>
        </g>
        {sold > 0 && (
          <ellipse
            className={s.face}
            cx={r(cut)}
            cy={r((top + 60) / 2)}
            rx={r(30 * Math.min(1, sold * 8))}
            ry={r((60 - top) / 2 - 3)}
          />
        )}
      </g>
      <g className={s.steam} opacity={r(steam)}>
        {[-62, 0, 62].map((x) => (
          <path d="M0 0C-16-16 16-30 0-48S-12-72 0-84" key={x} transform={`translate(${x} -66)`} />
        ))}
      </g>
    </g>
  );
}
