"use client";

import type { Clap } from "./clapper";
import { ROOMS, type RoomId } from "./data";
import s from "./recording-studio.module.css";
import { Rings } from "./rings";

const KEYS = Array.from({ length: 17 }, (_, i) => i);

/** A concert grand from above, keys to the left, 232 by 134. */
function Piano() {
  return (
    <g transform="translate(232 372)">
      <path
        d="M8 0H150C196 0 232 22 232 56C232 88 204 92 176 98C146 104 134 134 96 134H8Z"
        className={s.lid}
      />
      <path
        d="M34 12H150C190 12 220 30 220 56C220 78 198 82 172 87C140 94 126 122 94 122H34Z"
        className={s.board}
      />
      <path
        d="M50 24L196 44M50 38L204 56M50 54L192 68M50 70L160 80M50 86L134 96M50 102L112 110"
        className={s.strings}
      />
      <rect x="0" y="0" width="26" height="134" className={s.keybed} />
      <rect x="3" y="5" width="18" height="124" className={s.keys} />
      {KEYS.map((i) => (
        <rect
          key={i}
          x="10"
          y={9 + i * 7.1}
          width="11"
          height={i % 7 === 2 || i % 7 === 6 ? 0 : 3.6}
          className={s.keybed}
        />
      ))}
      <rect x="-52" y="42" width="34" height="52" rx="5" className={s.lid} />
    </g>
  );
}

function Mic({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M0 0H34M0 0L-12-13M0 0L-12 13" className={s.stand} />
      <circle cx="38" r="7" className={s.mic} />
    </g>
  );
}

/** The studio from above. Walls are what is left between the floors. */
export function Plan({ inside, claps }: { inside: RoomId | null; claps: Record<RoomId, Clap> }) {
  return (
    <>
      <defs>
        {ROOMS.map((r) => (
          <clipPath key={r.id} id={`clip-${r.id}`}>
            <rect x={r.box.x} y={r.box.y} width={r.box.w} height={r.box.h} />
          </clipPath>
        ))}
      </defs>
      <rect x="8" y="8" width="804" height="660" className={s.walls} />
      {ROOMS.map((r) => (
        <rect
          key={r.id}
          x={r.box.x}
          y={r.box.y}
          width={r.box.w}
          height={r.box.h}
          className={s.floor}
          data-on={inside === r.id}
        />
      ))}
      <g className={s.other}>
        <rect x="356" y="20" width="240" height="192" />
        <rect x="608" y="200" width="192" height="192" />
        <rect x="608" y="404" width="192" height="252" />
      </g>

      {/* Doorways, and the big doors to the water */}
      <g className={s.other}>
        <rect x="270" y="210" width="52" height="16" />
        <rect x="520" y="210" width="52" height="16" />
        <rect x="594" y="290" width="16" height="60" />
        <rect x="690" y="390" width="52" height="16" />
        <rect x="622" y="186" width="48" height="16" />
        <rect x="798" y="270" width="16" height="60" />
      </g>
      <rect x="6" y="330" width="16" height="220" className={s.gate} />
      <path d="M20 400H150M20 480H150" className={s.railIn} />

      {/* Window to the desk */}
      <rect x="384" y="214" width="110" height="8" className={s.glass} />

      {ROOMS.map((r) => (
        <Rings key={r.id} room={r} clap={claps[r.id]} />
      ))}

      <Piano />
      <Mic x={400} y={590} turn={-112} />
      <Mic x={520} y={560} turn={-142} />

      {/* Boiler House: an amplifier and nothing else */}
      <g className={s.thing}>
        <rect x="268" y="54" width="36" height="76" rx="3" />
      </g>
      <Mic x={180} y={92} turn={0} />

      {/* Rope Store: wool on the walls, a chair, a microphone */}
      <path d="M608 27H800M793 20V188M615 20V188M672 181H800" className={s.wool} />
      <circle cx="748" cy="86" r="17" className={s.thing} />
      <Mic x={664} y={52} turn={22} />

      {/* Desk, kitchen */}
      <g className={s.quiet}>
        <path d="M392 162H560V186H392Z" />
        <rect x="400" y="190" width="26" height="16" />
        <rect x="526" y="190" width="26" height="16" />
        <circle cx="476" cy="140" r="14" />
        <rect x="396" y="34" width="160" height="42" rx="8" />
        <circle cx="704" cy="540" r="40" />
        <circle cx="704" cy="482" r="11" />
        <circle cx="704" cy="598" r="11" />
        <circle cx="646" cy="540" r="11" />
        <circle cx="762" cy="540" r="11" />
      </g>
    </>
  );
}
