import s from "./car-hire.module.css";
import type { Car } from "./fleet";

const spokes = [0, 72, 144, 216, 288];

/** One car from the side, light from above. `id` keeps the clip path unique on the page. */
export function CarView({ car, id }: { car: Car; id: string }) {
  const clip = `ch-${id}-${car.id}`;
  const r = car.wheel;
  return (
    <svg className={s.car} viewBox="20 10 560 248" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={car.body} />
        </clipPath>
      </defs>
      <ellipse
        cx={(car.axles[0] + car.axles[1]) / 2}
        cy={250}
        rx={(car.axles[1] - car.axles[0]) / 2 + 74}
        ry={5}
        fill="#14283a"
        opacity={0.28}
      />
      {car.rails ? (
        <path d={car.rails} fill="none" stroke="#22384b" strokeWidth={4} strokeLinecap="round" />
      ) : null}
      <path d={car.body} fill={car.paint} stroke="#14283a" strokeOpacity={0.22} strokeWidth={1.5} />
      <g clipPath={`url(#${clip})`}>
        <path d="M0 196H600V260H0Z" fill="#14283a" opacity={0.13} />
        <path d="M0 216H600V260H0Z" fill="#22384b" />
        {car.axles.map((x) => (
          <circle key={x} cx={x} cy={250 - r} r={r + 6} fill="#182b3c" />
        ))}
        <path
          d={car.lights.front}
          fill="#fffbe8"
          stroke="#14283a"
          strokeOpacity={0.25}
          strokeWidth={1.5}
        />
        <path d={car.lights.back} fill="#cf2f28" />
      </g>
      {car.glass.map((d) => (
        <path key={d} d={d} fill="#22384b" />
      ))}
      <path d={car.seams} fill="none" stroke="#14283a" strokeOpacity={0.32} strokeWidth={1.8} />
      {car.handles.map(([x, y]) => (
        <rect key={x} x={x} y={y} width={20} height={4.5} rx={2.2} fill="#14283a" opacity={0.55} />
      ))}
      {car.axles.map((x) => (
        <g key={x} data-wheel={r} style={{ transformOrigin: `${x}px ${250 - r}px` }}>
          <circle cx={x} cy={250 - r} r={r} fill="#101f2c" />
          <circle cx={x} cy={250 - r} r={r * 0.68} fill="#dfe6eb" />
          <circle cx={x} cy={250 - r} r={r * 0.56} fill="#4c6072" />
          {spokes.map((a) => (
            <path
              key={a}
              d={`M${x - 3.6} ${250 - r}L${x - 2.6} ${250 - r * 1.62}H${x + 2.6}L${x + 3.6} ${250 - r}Z`}
              fill="#dfe6eb"
              transform={`rotate(${a} ${x} ${250 - r})`}
            />
          ))}
          <circle cx={x} cy={250 - r} r={r * 0.17} fill="#dfe6eb" />
        </g>
      ))}
    </svg>
  );
}
