import { LENGTH, stops, sunOn, where } from "./journey";
import s from "./seat-picker.module.css";

const H = 400;
const W = 240;
const K = 352 / (41.149 - 38.768);
const plot = (p: { lat: number; lon: number }) => ({
  x: 116 + (p.lon + 8.8) * 0.77 * K,
  y: H - 24 - (p.lat - 38.768) * K,
});
const track = Array.from({ length: 86 }, (_, i) => {
  const { x, y } = plot(where((i / 85) * LENGTH, false));
  return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join("");

/** The line as it runs on the map, the train on it, and the side the sun is on. */
export function RouteMap({
  minute,
  leaves,
  back,
}: {
  minute: number;
  leaves: number;
  back: boolean;
}) {
  const at = plot(where(minute, back));
  const sun = sunOn(minute, leaves, back);
  // Rounded, so the server and every browser write the same figures.
  const deg = (r: number) => ((r * 180) / Math.PI).toFixed(1);
  const east = sun.azimuth < Math.PI;
  const gone = minute / LENGTH;
  return (
    <svg className={s.map} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of the route">
      <path d={track} className={s.track} />
      <path
        d={track}
        className={s.gone}
        pathLength={1}
        strokeDasharray={back ? `0 ${1 - gone} ${gone} 1` : `${gone} 2`}
      />
      {stops
        .filter((p) => p.name !== "Entroncamento" && p.name !== "Pombal")
        .map((p) => {
          const [x, y] = [plot(p).x, plot(p).y].map((v) => Math.round(v * 10) / 10);
          return (
            <g key={p.name}>
              <circle cx={x} cy={y} r="4" className={s.stop} />
              {/* The names stand on the side the sun is not. */}
              <text x={x + 14} y={y + 5} data-on={!east || undefined}>
                {p.name}
              </text>
              <text x={x - 14} y={y + 5} textAnchor="end" data-on={east || undefined}>
                {p.name}
              </text>
            </g>
          );
        })}
      <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>
        <g
          transform={`rotate(${deg(sun.azimuth)})`}
          className={s.ray}
          style={{ opacity: Math.min(1, Math.max(0, sun.high / 0.05)).toFixed(2) }}
        >
          <path d="M0 -13V-30" />
          <circle cy="-39" r="7" />
        </g>
        <circle r="10" className={s.train} />
        <path
          d="M0 -5L4 4L0 2L-4 4Z"
          transform={`rotate(${deg(sun.heading)})`}
          className={s.nose}
        />
      </g>
    </svg>
  );
}
