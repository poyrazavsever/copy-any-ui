import s from "./salon-colour.module.css";

const WAVES = [-20, 16, 52, 88, 124, 160, 196, 232, 268, 304, 340, 376];
const wave = (x: number) =>
  `M${x} -10C${x - 46} 90 ${x + 54} 170 ${x + 8} 270S${x - 30} 380 ${x + 6} 440`;

/** Two small drawings used many times: a lock to pick, and a fall of hair for the team. */
export function Drawings() {
  return (
    <svg className={s.hidden} aria-hidden="true">
      <defs>
        <clipPath id="sc-lock-cut">
          <path d="M4 0H56V44C56 56 46 64 30 64S4 56 4 44Z" />
        </clipPath>
        <symbol id="sc-lock" viewBox="0 0 60 64">
          <g clipPath="url(#sc-lock-cut)" fill="none">
            <path d="M0 0H60V64H0Z" fill="var(--t1)" />
            <path
              d="M12 -4C6 20 22 40 14 68M46 -4C40 20 56 40 48 68"
              stroke="var(--t0)"
              strokeWidth="7"
            />
            <path d="M29 -4C23 20 39 40 31 68" stroke="var(--t2)" strokeWidth="10" />
            <path d="M22 -4C16 20 32 40 24 68" stroke="var(--t3)" strokeWidth="2.5" />
          </g>
        </symbol>
        <symbol id="sc-fall" viewBox="0 0 360 420" preserveAspectRatio="xMidYMax slice">
          <path d="M0 0H360V420H0Z" fill="var(--t1)" />
          <g fill="none">
            {WAVES.map((x, i) => (
              <path
                key={x}
                d={wave(x)}
                stroke={`var(--t${[0, 2, 1, 2][i % 4]})`}
                strokeWidth={[20, 26, 14, 12][i % 4]}
              />
            ))}
            {WAVES.map((x, i) => (
              <path
                key={x}
                d={wave(x - 14)}
                stroke={i % 3 === 1 ? "var(--t0)" : "var(--t3)"}
                strokeWidth={i % 2 ? 2.5 : 4}
              />
            ))}
          </g>
        </symbol>
      </defs>
    </svg>
  );
}
