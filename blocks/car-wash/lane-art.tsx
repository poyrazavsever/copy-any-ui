import type { ReactNode } from "react";
import s from "./car-wash.module.css";
import { CARS, Car, CarClips, CarWheels } from "./cars";
import { type Programme, type SizeId, STATIONS, type StationId } from "./wash";

export const LANE = { width: 1680, height: 420, floor: 376, start: 200, travel: 1280 };
const BAY = 207.5;
const TOP = 112;
const FAR = 2400;

/** What stands in each bay. x 0 is the post, so the seam between dirty and clean hides behind it. */
function Post({ id }: { id: StationId }) {
  const pipe = <rect x={-6} y={TOP} width={12} height={LANE.floor - TOP} className={s.pipe} />;
  const rows = [150, 194, 238, 282, 326];
  if (id === "rinse")
    return (
      <>
        <g className={s.jets}>
          {rows.map((y) => (
            <path key={y} d={`M-10 ${y}L-84 ${y - 20}M-10 ${y}H-94M-10 ${y}L-84 ${y + 20}`} />
          ))}
        </g>
        {pipe}
        {rows.map((y) => (
          <rect key={y} x={-14} y={y - 8} width={20} height={16} rx={3} className={s.pipe} />
        ))}
      </>
    );
  if (id === "foam")
    return (
      <>
        {pipe}
        <path d={`M-9 ${TOP + 14}V366`} className={s.foamShade} />
        <path d={`M-12 ${TOP + 14}V366`} className={s.foamFall} />
        <path d={`M9 ${TOP + 30}V366`} className={s.foamFall} />
      </>
    );
  if (id === "brush")
    return (
      <>
        {pipe}
        {[122, 153, 184, 215, 246, 277, 308, 339].map((y, i) => (
          <rect
            key={y}
            x={-28}
            y={y}
            width={56}
            height={29}
            rx={9}
            className={i % 2 ? s.bristleB : s.bristleA}
          />
        ))}
      </>
    );
  if (id === "wax")
    return (
      <>
        {pipe}
        <g className={s.cloths}>
          {[-32, -16, 0, 16].map((x, i) => (
            <rect
              key={x}
              x={x}
              y={TOP}
              width={15}
              height={i % 2 ? 236 : 220}
              rx={5}
              className={i % 2 ? s.clothB : s.clothA}
            />
          ))}
        </g>
      </>
    );
  return (
    <>
      <g className={s.air}>
        {[164, 236, 308].map((y) => (
          <path key={y} d={`M-34 ${y - 13}H-88M-34 ${y}H-104M-34 ${y + 13}H-88`} />
        ))}
      </g>
      {pipe}
      {[164, 236, 308].map((y) => (
        <g key={y}>
          <circle cy={y} r={27} className={s.pipe} />
          <circle cy={y} r={17} className={s.blower} />
          <circle cy={y} r={6} className={s.pipe} />
        </g>
      ))}
    </>
  );
}

/** Shows its children only between two fixed places on the lane, while the car rolls underneath. */
function Zone({
  id,
  from,
  to,
  children,
}: {
  id: string;
  from: number;
  to: number;
  children: ReactNode;
}) {
  return (
    <>
      <clipPath id={`lather-${id}`}>
        <rect x={from} y={-40} width={Math.max(0, to - from)} height={520} />
      </clipPath>
      <g clipPath={`url(#lather-${id})`}>
        <g className={s.car}>{children}</g>
      </g>
    </>
  );
}

export function LaneArt({ programme, size }: { programme: Programme; size: SizeId }) {
  const car = CARS[size];
  const on = (id: StationId) => programme.stations.includes(id);
  const [rinse, foam, brush, wax, dry] = STATIONS;
  const roofLeft = rinse.x - BAY / 2;
  const roofWidth = dry.x - rinse.x + BAY;

  return (
    <svg
      className={s.laneArt}
      viewBox={`0 0 ${LANE.width} ${LANE.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <CarClips size={size} />
        <clipPath id="lather-sill">
          <rect x={-220} y={-240} width={440} height={213} />
        </clipPath>
        <pattern id="lather-bubbles" width="58" height="46" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="13" r="8" className={s.bubble} />
          <circle cx="40" cy="30" r="11" className={s.bubble} />
          <circle cx="33" cy="6" r="4" className={s.bubble} />
          <circle cx="13" cy="37" r="5" className={s.bubble} />
        </pattern>
        <pattern id="lather-drops" width="44" height="38" patternUnits="userSpaceOnUse">
          <ellipse cx="9" cy="10" rx="2.6" ry="4" className={s.drop} />
          <ellipse cx="31" cy="20" rx="2" ry="3.2" className={s.drop} />
          <ellipse cx="17" cy="30" rx="1.8" ry="2.6" className={s.drop} />
        </pattern>
      </defs>

      <text x={34} y={250} className={s.giant}>
        In
      </text>
      <text x={LANE.width - 34} y={250} textAnchor="end" className={s.giant}>
        Out
      </text>

      <rect x={roofLeft} y={100} width={roofWidth} height={280} className={s.wall} />
      {STATIONS.slice(1).map((st) => (
        <path key={st.id} d={`M${st.x - BAY / 2} 112V376`} className={s.joint} />
      ))}
      <rect y={LANE.floor} width={LANE.width} height={80} className={s.floor} />

      <g className={s.car}>
        <ellipse cy={3} rx={car.wheels[1] + 62} ry={7} className={s.shadow} />
        <Car size={size} rolling />
      </g>

      {/* Each station takes one layer off: mud, then road film, then the last haze. */}
      <Zone id="haze" from={-FAR} to={on("brush") ? brush.x : FAR}>
        <path d={car.body} className={s.haze} />
      </Zone>
      <Zone id="film" from={-FAR} to={on("foam") ? foam.x : FAR}>
        <path d={car.body} className={s.film} />
        {car.wheels.map((x) => (
          <circle key={x} cx={x} cy={-car.radius} r={car.radius} className={s.film} />
        ))}
      </Zone>
      <Zone id="mud" from={-FAR} to={rinse.x}>
        <g clipPath="url(#lather-body)">
          <path
            className={s.mud}
            d="M-210 0V-74C-194-86-184-60-170-66S-146-98-128-86S-100-54-82-62S-52-84-34-70S-4-48 14-58S46-90 66-78S92-50 112-60S140-92 158-78S184-58 210-70V0Z"
          />
          {[
            [-150, -106, 7],
            [-118, -112, 5],
            [-66, -98, 6],
            [-22, -88, 5],
            [30, -92, 7],
            [82, -96, 5],
            [136, -98, 5],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} className={s.mud} />
          ))}
        </g>
        {car.wheels.map((x) => (
          <circle key={x} cx={x} cy={-car.radius} r={car.radius} className={s.mudWheel} />
        ))}
      </Zone>
      <Zone id="wet" from={rinse.x} to={dry.x}>
        <path d={car.body} fill="url(#lather-drops)" />
      </Zone>
      <Zone
        id="suds"
        from={foam.x}
        to={on("foam") ? brush.x - (on("brush") ? 0 : BAY / 2) : foam.x}
      >
        <path d={car.body} className={s.sudsShade} />
        <path d={car.body} className={s.suds} />
        <path d={car.body} fill="url(#lather-bubbles)" />
        <path d={car.glass} className={s.sudsGlass} />
        <CarWheels size={size} />
      </Zone>
      <Zone id="shine" from={on("wax") ? wax.x : FAR} to={FAR}>
        <path d={car.glare} className={s.glare} />
        <path d={car.shine} className={s.shine} />
        <path
          transform={`translate(${car.star[0]} ${car.star[1]})`}
          d="M0-34C3-8 8-3 34 0C8 3 3 8 0 34C-3 8-8 3-34 0C-8-3-3-8 0-34Z"
          className={s.star}
        />
      </Zone>

      {STATIONS.map((st) => {
        const lit = on(st.id);
        return (
          <g key={st.id} transform={`translate(${st.x} 0)`} data-on={lit} className={s.station}>
            <g className={s.post}>
              <Post id={st.id} />
            </g>
            <rect x={-BAY / 2} y={34} width={BAY} height={78} className={s.sign} />
            <text y={68} textAnchor="middle" className={s.signName}>
              {st.name}
            </text>
            <text y={95} textAnchor="middle" className={s.signTime}>
              {lit ? `${st.minutes} min` : "Skipped"}
            </text>
          </g>
        );
      })}
      <path
        d={`M${roofLeft} 34H${roofLeft + roofWidth}M${roofLeft} 112H${roofLeft + roofWidth}`}
        className={s.beam}
      />
    </svg>
  );
}
