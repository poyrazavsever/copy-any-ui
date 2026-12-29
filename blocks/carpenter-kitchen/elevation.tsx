import s from "./carpenter-kitchen.module.css";
import {
  canSwap,
  type Front,
  frontOf,
  type Handle,
  hasDrawers,
  isTall,
  leaves,
  ROLES,
  type Role,
} from "./kitchen";

/** One unit as it is right now: its width, and how far its doors are open (0 to 1). */
export type Unit = { w: number; open: number };
export type Units = Record<Role, Unit>;

export const ROOM = 240;
const up = (cm: number) => ROOM - cm;
const INK = "#1b3a30";
const STEEL = "#8d9a98";
const BIRCH = "#ecd8b0";
const INSIDE = "#f4e6c8";

type Look = { fill: string; handle: Handle };

function Pull({ x, y, look, flat }: { x: number; y: number; look: Look; flat?: boolean }) {
  if (look.handle === "knob") return <circle cx={x} cy={y} r={2} fill={BIRCH} className={s.ink} />;
  return (
    <path
      d={flat ? `M${x - 9} ${y}h18` : `M${x} ${y - 9}v18`}
      stroke={STEEL}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  );
}

/** The eye of whoever looks at the wall, 150 cm above the floor. Near things grow away from it. */
const EYE = up(150);

/** A door turning on its hinge, seen from the front: it gets narrower and its free edge comes closer. */
function Door(p: {
  x: number;
  y: number;
  w: number;
  h: number;
  hinge: "l" | "r";
  open: number;
  look: Look;
  /** Which end of the door the hand reaches for. */
  reach: "top" | "bottom";
}) {
  const turn = Math.max(0, p.open) * 1.22;
  const cos = Math.cos(turn);
  const near = (Math.sin(turn) * Math.min(p.w, 45)) / 900;
  const closer = (y: number) => y + (y - EYE) * near;
  const hinge = p.hinge === "l" ? p.x : p.x + p.w;
  const at = (cm: number) => hinge + (p.hinge === "l" ? cm : -cm) * cos;
  const free = at(p.w);
  const points = `${hinge},${p.y} ${free},${closer(p.y)} ${free},${closer(p.y + p.h)} ${hinge},${p.y + p.h}`;
  const top = p.reach === "top";
  const rim = top ? p.y : p.y + p.h;
  const edge = (rim + closer(rim)) / 2;
  const r = Math.min(4.5, p.w / 4);
  return (
    <g>
      <polygon points={points} fill={p.look.fill} className={s.front} />
      {near > 0.001 && <polygon points={points} fill={INK} opacity={Math.sin(turn) * 0.24} />}
      {p.look.handle === "grip" ? (
        <path
          d={`M${at(p.w / 2 - r)} ${edge}A${r * cos} ${r} 0 0 ${(p.hinge === "l") === top ? 0 : 1} ${at(p.w / 2 + r)} ${edge}Z`}
          fill={INK}
        />
      ) : (
        <Pull x={at(p.w - 4.5)} y={top ? p.y + 14 : p.y + p.h - 14} look={p.look} />
      )}
    </g>
  );
}

function Doors(p: Omit<Parameters<typeof Door>[0], "hinge"> & { single?: "l" | "r" }) {
  const { single = "l", ...door } = p;
  if (leaves(Math.round(p.w)) === 1 || p.single) return <Door {...door} hinge={single} />;
  return (
    <>
      <Door {...door} w={p.w / 2} hinge="l" />
      <Door {...door} x={p.x + p.w / 2} w={p.w / 2} hinge="r" />
    </>
  );
}

function Inside({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const middle = y + h * 0.52;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={INSIDE} className={s.ink} />
      <rect x={x} y={y} width={w} height={5} fill={INK} opacity={0.14} />
      <path d={`M${x} ${middle}h${w}`} stroke={INK} className={s.ink} />
      <rect x={x + w * 0.16} y={middle - 15} width={w * 0.2} height={15} rx={1.5} fill="#fff" />
      <rect x={x + w * 0.42} y={middle - 9} width={w * 0.36} height={9} rx={1.5} fill="#dcab3c" />
      <rect x={x + w * 0.2} y={y + h - 12} width={w * 0.52} height={12} rx={1.5} fill="#fff" />
    </g>
  );
}

const DRAWERS = [
  { from: 87, h: 17, reach: 0.55 },
  { from: 70, h: 30, reach: 0.8 },
  { from: 40, h: 30, reach: 1 },
];

function Drawers({ x, w, open, look }: { x: number; w: number; open: number; look: Look }) {
  const middle = x + w / 2;
  return (
    <>
      <rect x={x} y={up(87)} width={w} height={77} fill={INSIDE} className={s.ink} />
      <rect x={x} y={up(87)} width={w} height={77} fill={INK} opacity={0.12} />
      {DRAWERS.map((d) => {
        const out = Math.max(0, open) * d.reach;
        const grow = out * 1.6;
        const y = up(d.from) + out * 6;
        return (
          <g key={d.from}>
            <rect
              x={x - grow}
              y={y}
              width={w + grow * 2}
              height={d.h}
              fill={look.fill}
              className={s.front}
            />
            {look.handle === "grip" ? (
              <path d={`M${middle - 6} ${y}a6 4.5 0 0 0 12 0z`} fill={INK} />
            ) : (
              <Pull x={middle} y={y + 7} look={look} flat />
            )}
          </g>
        );
      })}
    </>
  );
}

function Dishwasher({ x, w, open, look }: { x: number; w: number; open: number; look: Look }) {
  const turn = Math.max(0, open) * 0.62;
  const top = up(10) - 77 * Math.cos(turn);
  const near = Math.sin(turn) * 4;
  const middle = x + w / 2;
  return (
    <>
      <rect x={x} y={up(87)} width={w} height={77} fill="#c9d1cf" className={s.ink} />
      <path d={`M${x + 4} ${up(80)}h${Math.max(0, w - 8)}`} stroke={INK} className={s.ink} />
      <polygon
        points={`${x},${up(10)} ${x - near},${top} ${x + w + near},${top} ${x + w},${up(10)}`}
        fill={look.fill}
        className={s.front}
      />
      {look.handle === "grip" ? (
        <path d={`M${middle - 6} ${top}a6 4.5 0 0 0 12 0z`} fill={INK} />
      ) : (
        <Pull x={middle} y={top + 7} look={look} flat />
      )}
    </>
  );
}

function Tall({ x, unit, look, side }: { x: number; unit: Unit; look: Look; side: "l" | "r" }) {
  const { w, open } = unit;
  return (
    <>
      <Inside x={x} y={up(215)} w={w} h={63} />
      <Inside x={x} y={up(92)} w={w} h={82} />
      <Door
        x={x}
        y={up(215)}
        w={w}
        h={63}
        hinge={side}
        open={open * 0.8}
        look={look}
        reach="bottom"
      />
      <rect x={x} y={up(152)} width={w} height={60} fill={INK} className={s.ink} />
      <rect
        x={x + w * 0.1}
        y={up(136)}
        width={w * 0.8}
        height={36}
        rx={1.5}
        fill="#3c5a50"
        className={s.ink}
      />
      <path d={`M${x + w * 0.14} ${up(142)}h${w * 0.72}`} stroke={STEEL} strokeWidth={1.8} />
      <Door x={x} y={up(92)} w={w} h={82} hinge={side} open={open} look={look} reach="top" />
    </>
  );
}

function Shelf({ x, w, role }: { x: number; w: number; role: Role }) {
  const board = up(168);
  const c = x + w / 2;
  return (
    <g>
      <rect x={x} y={board + 3} width={w} height={4} fill={INK} opacity={0.1} />
      <rect x={x} y={board} width={w} height={3} fill={BIRCH} className={s.ink} />
      {w > 38 &&
        (role === "dishwasher" || role === "side" || role === "end" ? (
          <g className={s.ink}>
            <rect x={c - 17} y={board - 24} width={13} height={24} rx={2} fill="#fff" />
            <rect x={c - 15.5} y={board - 28} width={10} height={4} rx={1} fill={BIRCH} />
            <rect x={c + 3} y={board - 16} width={13} height={16} rx={2} fill="#dcab3c" />
          </g>
        ) : (
          <g className={s.ink}>
            <path
              d={`M${c - 19} ${board - 9}h24l-5 9h-14zM${c - 19} ${board - 14}h24v5h-24z`}
              fill="#fff"
            />
            <path d={`M${c + 11} ${board - 11}h10v7q0 4-4 4h-2q-4 0-4-4z`} fill="#8fb0c2" />
          </g>
        ))}
    </g>
  );
}

/** The whole wall from the front. `id` keeps the wood patterns of several drawings apart. */
export function Elevation(p: {
  id: string;
  units: Units;
  front: Front;
  handle: Handle;
  shelves: Role[];
}) {
  let sum = 0;
  const placed = ROLES.map((role) => {
    const x = sum;
    sum += p.units[role].w;
    return { role, x, unit: p.units[role] };
  }).filter((u) => u.unit.w > 1.5);
  const wood = p.front === "oak" || p.front === "birch";
  const look: Look = {
    fill: wood ? `url(#${p.id}-${p.front})` : frontOf(p.front).colour,
    handle: p.handle,
  };
  const low = placed.filter((u) => !isTall(u.role));
  const runX = low[0]?.x ?? 0;
  const runW = low.reduce((w, u) => w + u.unit.w, 0);
  const closed = (role: Role) => !canSwap(role) || !p.shelves.includes(role);

  return (
    <>
      <defs>
        <Grain id={`${p.id}-oak`} base="#cfa46b" line="#a87a40" />
        <Grain id={`${p.id}-birch`} base="#ecd8b0" line="#d3b57c" />
      </defs>

      {/* light from the upper left */}
      <g fill={INK} opacity={0.1}>
        {low
          .filter((u) => closed(u.role))
          .map((u) => (
            <rect key={u.role} x={u.x + 3} y={up(215)} width={u.unit.w} height={76} />
          ))}
        {placed
          .filter((u) => u.role === "tallLeft")
          .map((u) => (
            <rect key={u.role} x={u.x + 4} y={up(211)} width={u.unit.w} height={211} />
          ))}
      </g>

      {/* plinth */}
      <rect x={-0.5} y={up(10)} width={sum + 1} height={10.5} fill={INK} />

      {low.map(({ role, x, unit }) => {
        const c = x + unit.w / 2;
        return (
          <g key={role}>
            {role === "dishwasher" ? (
              <Dishwasher x={x} w={unit.w} open={unit.open} look={look} />
            ) : hasDrawers(role) ? (
              <Drawers x={x} w={unit.w} open={unit.open} look={look} />
            ) : (
              <>
                <Inside x={x} y={up(87)} w={unit.w} h={77} />
                <Doors
                  x={x}
                  y={up(87)}
                  w={unit.w}
                  h={77}
                  open={unit.open}
                  look={look}
                  reach="top"
                />
              </>
            )}
            {role === "sink" && unit.w > 30 && (
              <path
                d={`M${c - 6} ${up(90)}v-22a7 7 0 0 1 14 0v4`}
                fill="none"
                stroke={STEEL}
                strokeWidth={3}
                strokeLinecap="round"
              />
            )}
            {role === "hob" && unit.w > 40 && (
              <g className={s.ink}>
                <rect x={c - 28} y={up(91.4)} width={56} height={1.4} fill={INK} />
                <path d={`M${c - 21} ${up(103)}h30`} stroke={INK} strokeWidth={2.4} />
                <rect x={c - 17} y={up(107.4)} width={22} height={16} rx={2.5} fill="#dcab3c" />
                <rect x={c - 18} y={up(109.4)} width={24} height={3} rx={1.5} fill="#dcab3c" />
              </g>
            )}
            {role === "middle" && unit.w > 40 && (
              <rect
                x={c - 11}
                y={up(126)}
                width={22}
                height={36}
                rx={3}
                fill={BIRCH}
                className={s.ink}
              />
            )}
          </g>
        );
      })}

      <rect x={runX} y={up(90)} width={runW} height={3} fill={BIRCH} className={s.ink} />

      {low.map(({ role, x, unit }) =>
        closed(role) ? (
          <g key={role}>
            <Inside x={x} y={up(215)} w={unit.w} h={70} />
            <Doors
              x={x}
              y={up(215)}
              w={unit.w}
              h={70}
              open={unit.open}
              look={look}
              reach="bottom"
            />
            {role === "hob" && (
              <rect x={x} y={up(145)} width={unit.w} height={4} fill={STEEL} className={s.ink} />
            )}
          </g>
        ) : (
          <Shelf key={role} x={x} w={unit.w} role={role} />
        ),
      )}

      {placed
        .filter((u) => isTall(u.role))
        .map((u) => (
          <Tall
            key={u.role}
            x={u.x}
            unit={u.unit}
            look={look}
            side={u.role === "tallLeft" ? "l" : "r"}
          />
        ))}
    </>
  );
}

function Grain({ id, base, line }: { id: string; base: string; line: string }) {
  return (
    <pattern id={id} width={43} height={240} patternUnits="userSpaceOnUse">
      <rect width={43} height={240} fill={base} />
      <path
        d="M4 0q3 60 0 120t0 120M9 0q4 60 1 120t-1 120M17 0q-3 60 1 120t-1 120M21 0q-2 60 1 120t-1 120M30 0q3 60-1 120t1 120M38 0q-2 60 1 120t-1 120"
        fill="none"
        stroke={line}
        strokeWidth={0.7}
        opacity={0.6}
      />
    </pattern>
  );
}
