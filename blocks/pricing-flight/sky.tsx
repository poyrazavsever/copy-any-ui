import s from "./pricing-flight.module.css";

/** Flat cloud: a row of circles on a straight base. */
function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 220 80" className={`${s.cloud} ${className}`} aria-hidden="true">
      <path d="M26 80a26 26 0 0 1-2-52 34 34 0 0 1 56-14 44 44 0 0 1 74 12 30 30 0 0 1 40 14 20 20 0 0 1 2 40Z" />
    </svg>
  );
}

// Fixed places, so the server and the browser draw the same night.
const stars = Array.from({ length: 74 }, (_, i) => ({
  x: (i * 197.3 + 31) % 1600,
  y: (i * 89.7 + (i % 7) * 23) % 560,
  r: i % 11 === 0 ? 2.4 : i % 3 === 0 ? 1.5 : 1,
}));

export function Land({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 300"
      preserveAspectRatio="xMidYMax slice"
      className={`${s.land} ${className}`}
      aria-hidden="true"
    >
      <path
        className={s.hillFar}
        d="M0 150C140 96 250 80 380 118s210 74 340 30 230-92 380-46 250 66 500-14v212H0Z"
      />
      <path
        className={s.hillMid}
        d="M0 214c160-52 320-52 470-14s300 44 470 0 380-70 660-4v104H0Z"
      />
      <g className={s.town}>
        <path d="M1078 194v-34l18-14 18 14v34ZM1120 192v-52h26v52ZM1152 194v-30l16-12 16 12v32Z" />
        <path d="M1130 140l3-26 3 26Z" />
      </g>
      <g className={s.trees}>
        <path d="M208 196l12-44 12 44ZM232 200l10-34 10 34ZM1262 206l12-46 12 46ZM1288 208l9-32 9 32ZM770 212l11-40 11 40Z" />
      </g>
      <path className={s.hillNear} d="M0 262c220-44 420-34 640-8s520 20 960-30v76H0Z" />
    </svg>
  );
}

/** Everything behind the page head, from the ground to the stars. It only listens to --f. */
export function Sky() {
  return (
    <div className={s.sky} aria-hidden="true">
      <div className={s.high} />
      <div className={s.space} />
      <svg viewBox="0 0 1600 560" preserveAspectRatio="xMidYMid slice" className={s.stars}>
        <title>Stars</title>
        {stars.map((p) => (
          <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={p.r} />
        ))}
      </svg>
      <div className={s.moon} />
      <div className={s.earth} />
      <Land />
      <div className={s.weather}>
        <div className={s.cloudsFar}>
          <Cloud className={s.c1} />
          <Cloud className={s.c2} />
          <Cloud className={s.c3} />
        </div>
        <div className={s.cloudsNear}>
          <Cloud className={s.c4} />
          <Cloud className={s.c5} />
          <Cloud className={s.c6} />
        </div>
      </div>
    </div>
  );
}
