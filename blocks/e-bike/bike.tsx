import s from "./e-bike.module.css";
import {
  arc,
  BB,
  CHAIN,
  COG_R,
  FRONT,
  n,
  post,
  RING_R,
  SIZES,
  type Size,
  SPOKES,
  steer,
  WHEEL,
} from "./geometry";

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={s.wheel}>
        <path d={SPOKES} className={s.spokes} />
        <circle r={WHEEL - 21} className={s.tyre} />
        <circle r={WHEEL - 21} className={s.tread} />
        <circle r={306} className={s.rim} />
        <circle r={300} className={s.rimEdge} />
        <path d="M0 -300v-17" className={s.valve} />
        <circle r={80} className={s.disc} />
        <path d="M0 -76V76M-76 0H76M-54 -54L54 54M54 -54L-54 54" className={s.discArms} />
        <circle r={31} className={s.hub} />
      </g>
      <circle r={11} className={s.axle} />
    </g>
  );
}

type Props = { size?: Size; saddle?: number };

/** One step-through bike, seen from the chain side. Every length is a real one in millimetres. */
export function Bike({ size = "M", saddle = 707 }: Props) {
  const { seat, head } = SIZES[size];
  const low = steer(440);
  const top = steer(440 + head);
  const stem = steer(440 + head + 78);
  const seatTop = post(seat);
  const seatAt = post(saddle);
  const crown = steer(424);
  const bar = { x: stem.x + 34, y: stem.y - 10 };
  return (
    <g>
      {/* far side */}
      <g transform={`translate(${BB.x} ${BB.y})`}>
        <g className={s.crank}>
          <path d="M0 0L-161 55" className={s.crankFar} />
          <g transform="translate(-161 55)">
            <rect x="-48" y="-10" width="96" height="20" rx="8" className={s.pedal} />
          </g>
        </g>
      </g>
      <Wheel x={0} />
      <Wheel x={FRONT} />

      {/* guards, rack and rear light */}
      <path d={arc(0, 0, 384, 158, 334)} className={s.guard} />
      <path d={arc(FRONT, 0, 384, 158, 322)} className={s.guard} />
      <path d="M-14 -6L-86 -424M0 0L70 -424M-168 -424H318" className={s.rack} />
      <rect x="-190" y="-436" width="30" height="42" rx="7" className={s.tail} />

      {/* stays and chain */}
      <path d={`M0 0L${post(seat - 105).x} ${post(seat - 105).y}`} className={s.stay} />
      <circle r={n(COG_R)} className={s.cog} />
      <path d="M0 0L420 52" className={s.chainStay} />
      <path d={CHAIN} className={s.chain} />
      <circle r={17} className={s.axle} />

      {/* fork, under the head tube */}
      <path d={`M${crown.x} ${crown.y}L${n(FRONT - 74)} -148L${FRONT} 0`} className={s.fork} />
      <circle cx={FRONT} r={17} className={s.axle} />

      {/* seat post, saddle */}
      <path d={`M${seatTop.x} ${seatTop.y}L${seatAt.x} ${seatAt.y + 24}`} className={s.silver} />
      <path
        transform={`translate(${seatAt.x} ${seatAt.y})`}
        d="M-128 -8C-124 -34 -84 -34 -44 -22C0 -10 66 -14 128 -8C146 -6 146 8 128 12C70 20 36 34 0 44C-50 58 -112 46 -128 -8Z"
        className={s.saddle}
      />
      <path d={`M${BB.x} ${BB.y}L${seatTop.x} ${seatTop.y}`} className={s.seatTube} />
      <path
        d={`M${post(seat - 26).x} ${post(seat - 26).y}L${seatTop.x} ${seatTop.y}`}
        className={s.clamp}
      />

      {/* motor, then the one big tube over it */}
      <path
        d="M392 74C380 -2 420 -46 486 -54L590 -72C640 -40 618 40 574 84C538 150 408 160 392 74Z"
        className={s.motor}
      />
      <path d="M873 -485L612 -60Q590 -24 556 -10" className={s.beam} />
      <path d="M850 -500L589 -75" className={s.beamLight} />
      <g className={s.battery}>
        <g transform="translate(736 -278) rotate(121.6)">
          <rect x="-172" y="-4" width="344" height="46" rx="12" className={s.batteryCase} />
          <rect x="-150" y="22" width="110" height="7" rx="3.5" className={s.batteryMark} />
          <circle cx="146" cy="20" r="8" className={s.lock} />
        </g>
      </g>
      <path d={`M${low.x} ${low.y}L${top.x} ${top.y}`} className={s.headTube} />

      {/* stem, bar, light */}
      <path d={`M${top.x} ${top.y}L${stem.x} ${stem.y}L${bar.x} ${bar.y}`} className={s.stem} />
      <path
        d={`M${bar.x} ${bar.y}C${bar.x + 26} ${bar.y - 50} ${bar.x - 20} ${bar.y - 62} ${bar.x - 90} ${bar.y - 58}L${bar.x - 216} ${bar.y - 38}`}
        className={s.bar}
      />
      <path
        d={`M${bar.x - 100} ${bar.y - 34}Q${bar.x - 150} ${bar.y - 6} ${bar.x - 196} ${bar.y + 6}`}
        className={s.lever}
      />
      <path d={`M${bar.x - 104} ${bar.y - 56}L${bar.x - 222} ${bar.y - 37}`} className={s.grip} />
      <g transform={`translate(${low.x + 8} ${low.y - 92})`}>
        <path d="M-34 4L34 -4" className={s.bracket} />
        <path d="M26 -34L78 -40Q92 -4 78 32L30 28Q14 -2 26 -34Z" className={s.lamp} />
        <path d="M78 -40Q94 -4 78 32Q70 -4 78 -40Z" className={s.lens} />
      </g>

      {/* near side: ring, crank, pedal */}
      <g transform={`translate(${BB.x} ${BB.y})`}>
        <g className={s.crank}>
          <circle r={n(RING_R)} className={s.ring} />
          <circle r={n(RING_R)} className={s.teeth} />
          <path d="M0 0L161 -55" className={s.crankNear} />
          <circle r={24} className={s.crankHub} />
          <g transform="translate(161 -55)">
            <g className={s.pedalLevel}>
              <rect x="-52" y="-12" width="104" height="24" rx="9" className={s.pedal} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
