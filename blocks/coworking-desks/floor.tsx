import s from "./coworking-desks.module.css";
import type { Desk, Room } from "./plan";
import { desks, rooms } from "./plan";

/** Somebody at work, from above: shoulders, then a head. */
function Person({ x, y }: { x: number; y: number }) {
  return (
    <g className={s.person}>
      <rect x={x - 19} y={y - 8} width={38} height={17} rx={8.5} />
      <circle cx={x} cy={y} r={8} />
    </g>
  );
}

function DeskShape({ desk, taken, on }: { desk: Desk; taken: boolean; on: boolean }) {
  const { x, y, chair } = desk;
  const cy = chair === "up" ? y - 14 : y + 58;
  const lampY = chair === "up" ? y + 32 : y + 12;
  return (
    <g className={s.desk} data-taken={taken || undefined} data-on={on || undefined}>
      <circle className={s.glow} cx={x + 40} cy={y + 22} r={150} fill="url(#cd-glow)" />
      <rect className={s.chair} x={x + 25} y={cy - 11} width={30} height={22} rx={7} />
      <rect className={s.top} x={x + 1} y={y} width={78} height={44} rx={3} />
      {taken ? (
        <>
          <rect
            className={s.laptop}
            x={x + 27}
            y={chair === "up" ? y + 8 : y + 18}
            width={26}
            height={18}
            rx={2}
          />
          <Person x={x + 40} y={cy} />
        </>
      ) : (
        <text x={x + 34} y={y + 29} textAnchor="middle">
          {desk.id}
        </text>
      )}
      <g className={s.lamp}>
        <path d={`M${x + 70} ${chair === "up" ? y + 38 : y + 6}L${x + 61} ${lampY}`} />
        <circle cx={x + 59} cy={lampY} r={6} />
      </g>
    </g>
  );
}

function Table({ room, taken, on }: { room: Room; taken: boolean; on: boolean }) {
  const side = room.seats / 2;
  const w = side * 46 + 20;
  const x = room.x + 205 - w / 2;
  const y = room.y + room.h / 2 - 22;
  const seats = Array.from({ length: side }, (_, i) => x + 33 + i * 46);
  return (
    <g className={s.table} data-taken={taken || undefined} data-on={on || undefined}>
      <rect className={s.roomFloor} x={room.x} y={room.y} width={room.w} height={room.h} />
      {seats.map((cx) => (
        <g key={cx}>
          <rect className={s.chair} x={cx - 14} y={y - 24} width={28} height={20} rx={7} />
          <rect className={s.chair} x={cx - 14} y={y + 48} width={28} height={20} rx={7} />
        </g>
      ))}
      <rect className={s.top} x={x} y={y} width={w} height={44} rx={4} />
      {taken ? seats.map((cx) => <Person key={cx} x={cx} y={y - 14} />) : null}
      <text x={room.x + 24} y={room.y + room.h - 16}>
        {room.name}
      </text>
    </g>
  );
}

/** The whole floor from above. Clicks are taken by real buttons laid over it. */
export function Floor({
  taken,
  takenRooms,
  desk,
  room,
}: {
  taken: number[];
  takenRooms: string[];
  desk: number | null;
  room: string | null;
}) {
  return (
    <svg viewBox="0 0 1360 500" aria-hidden="true" className={s.floor}>
      <defs>
        <radialGradient id="cd-glow">
          <stop offset="0" stopColor="#ffd7a1" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#ffb983" stopOpacity="0.26" />
          <stop offset="1" stopColor="#ffb983" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path className={s.ground} d="M20 20H1340V480H20Z" />

      {rooms.map((r) => (
        <Table key={r.id} room={r} taken={takenRooms.includes(r.id)} on={room === r.id} />
      ))}

      {/* kitchen: counter, sink, hob, four stools */}
      <g className={s.kitchen}>
        <rect x={1085} y={440} width={250} height={35} />
        <rect x={1115} y={447} width={42} height={21} rx={4} />
        <circle cx={1278} cy={457} r={8} />
        <circle cx={1303} cy={457} r={8} />
        <rect x={1120} y={372} width={170} height={28} rx={3} />
        {[1141, 1184, 1227, 1270].map((x) => (
          <circle key={x} cx={x} cy={356} r={9} />
        ))}
        <text x={1014} y={373}>
          Kitchen
        </text>
      </g>

      {/* shelves and a round rug in the quiet room */}
      <g className={s.kitchen}>
        <circle cx={193} cy={250} r={56} />
        <rect x={134} y={236} width={34} height={34} rx={9} />
        <rect x={218} y={236} width={34} height={34} rx={9} />
        <circle cx={193} cy={252} r={14} />
        <path d="M25 170H45V330H25M25 202H45M25 234H45M25 266H45M25 298H45" />
      </g>

      {desks.map((d) => (
        <DeskShape key={d.id} desk={d} taken={taken.includes(d.id)} on={desk === d.id} />
      ))}

      {/* walls last, so light never spills over them */}
      <g className={s.walls}>
        <path d="M630 480H20V20H1340V480H720" />
        <path d="M370 20V205M370 295V480" />
        <path d="M985 20V60M985 120V222M985 282V340M985 440V480" />
        <path d="M985 172H1340M985 332H1340" />
      </g>
      <g className={s.windows}>
        <path d="M60 20H330M410 20H650M700 20H940M1040 20H1300M60 480H330" />
      </g>
      <g className={s.doors}>
        <path d="M630 480V435A45 45 0 0 1 675 480M720 480V435A45 45 0 0 0 675 480" />
        <path d="M985 60H1045A60 60 0 0 1 985 120M985 222H1045A60 60 0 0 1 985 282" />
      </g>
    </svg>
  );
}
