import { type CSSProperties, memo } from "react";
import s from "./footer-evening.module.css";
import { GROUND, type House, houses, isLit, panes, turn } from "./town-plan";

const poles = [150, 452, 860, 1106];
const trees = [
  { x: 432, y: 226, r: 27 },
  { x: 466, y: 200, r: 36 },
  { x: 1115, y: 206, r: 34 },
];

function Front({ house }: { house: House }) {
  const { x, w, wall, roof, shape, tone, columns, door, shop, solar, chimney } = house;
  const top = GROUND - wall;
  const gable = `M${x} ${top}L${x + w / 2} ${top - roof}L${x + w} ${top}Z`;
  return (
    <g>
      {chimney !== undefined && (
        <rect className={s.roof} x={x + chimney} y={top - roof - 14} width="16" height="30" />
      )}
      <rect className={s[tone]} x={x} y={top} width={w} height={wall} />
      {shape === "gable" ? (
        <>
          <path className={s[tone]} d={gable} />
          <path
            className={s.edge}
            d={`M${x - 5} ${top + 3}L${x + w / 2} ${top - roof}L${x + w + 5} ${top + 3}`}
          />
        </>
      ) : (
        <>
          <path
            className={s.roof}
            d={`M${x - 5} ${top}L${x + 17} ${top - roof}H${x + w - 17}L${x + w + 5} ${top}Z`}
          />
          <rect className={s.eave} x={x} y={top} width={w} height="5" />
        </>
      )}
      {solar && (
        <path
          className={s.solar}
          d={[0, 1, 2]
            .map((i) => {
              const left = x + w / 2 - 47 + i * 32;
              return `M${left} ${top - 10}V${top - roof + 9}h29V${top - 10}Z`;
            })
            .join("")}
        />
      )}
      {door !== undefined && (
        <path
          className={s.door}
          d={`M${x + columns[door] - 12} ${GROUND}v-38a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v38Z`}
        />
      )}
      {shop && (
        <>
          <rect className={s.door} x={x + 118} y={GROUND - 46} width="26" height="46" />
          <path className={s.awning} d={`M${x + 18} ${GROUND - 60}h130l6 14h-142Z`} />
        </>
      )}
    </g>
  );
}

const Tram = () => (
  <g className={s.tram}>
    <path className={s.arm} d="M146 262L130 242L148 223M138 223h20" />
    <rect className={s.undercarriage} x="18" y="322" width="250" height="10" rx="3" />
    <path
      className={s.tramBody}
      d="M10 326V276a14 14 0 0 1 14-14H250c14 0 21 8 24 20l5 26v12a6 6 0 0 1-6 6Z"
    />
    <path className={s.tramSkirt} d="M10 306H278.700l.3 2v12a6 6 0 0 1-6 6H10Z" />
    <path
      className={s.tramGlass}
      d="M20 274h34v24H20ZM92 274h40v24H92ZM136 274h40v24h-40ZM214 274h28v24h-28ZM247 274h3c8 0 12 5 14 12l3 12h-20Z"
    />
    <path
      className={s.tramGlass}
      d="M60 272h11v46H60ZM74 272h11v46H74ZM182 272h11v46h-11ZM196 272h11v46h-11Z"
    />
    <circle className={s.headlight} cx="270" cy="313" r="3.500" />
  </g>
);

/** Everything that does not depend on the hour in React; its colours follow --now in CSS. */
const Still = memo(function Still() {
  return (
    <>
      <circle className={s.moon} cx="690" cy="118" r="40" />
      <path
        className={s.far}
        d="M-20 300V214C120 178 250 186 372 204S520 212 640 190S860 166 980 166S1300 180 1460 212V300Z"
      />
      {trees.map(({ x, y, r }) => (
        <g key={x}>
          <rect className={s.trunk} x={x - 3} y={y} width="6" height={GROUND - y} />
          <ellipse className={s.tree} cx={x} cy={y} rx={r * 0.82} ry={r * 1.3} />
        </g>
      ))}
      <rect className={s.cream} x="868" y="92" width="74" height="208" />
      <path className={s.roof} d="M860 92L905 26L950 92Z" />
      <rect className={s.eave} x="868" y="92" width="74" height="5" />
      <path className={s.door} d="M891 300v-34a14 14 0 0 1 28 0v34Z" />
      <circle className={s.face} cx="905" cy="130" r="23" />
      <path className={s.hourHand} d="M905 130V118" />
      <path className={s.minuteHand} d="M905 130V112" />
      {houses.map((house) => (
        <Front key={house.x} house={house} />
      ))}
    </>
  );
});

const Street = memo(function Street() {
  return (
    <>
      <rect className={s.pavement} x="-20" y={GROUND} width="1480" height="14" />
      <rect className={s.road} x="-20" y={GROUND + 14} width="1480" height="30" />
      {poles.map((x) => (
        <circle key={x} className={s.halo} cx={x + 17} cy="246" r="17" />
      ))}
      <path className={s.wire} d="M-20 222H1460" />
      <path className={s.pole} d={poles.map((x) => `M${x} ${GROUND + 6}V214`).join("")} />
      <path className={s.pole} d={poles.map((x) => `M${x} 236H${x + 17}v5`).join("")} />
      {poles.map((x) => (
        <path key={x} className={s.lamp} d={`M${x + 9} 241h16l3 8h-22Z`} />
      ))}
      <Tram />
    </>
  );
});

export function Town({ now }: { now: number }) {
  return (
    <svg
      className={s.town}
      viewBox="0 0 1440 340"
      role="img"
      aria-label="A street of low houses with a clock tower and a tram, under a rising moon"
    >
      <Still />
      {panes.map(({ id, x, y, w, h, ...pane }) => (
        <g key={id}>
          <rect className={s.glass} x={x} y={y} width={w} height={h} rx="1.5" />
          <rect
            className={`${s.light} ${isLit({ id, x, y, w, h, ...pane }, now) ? s.lit : ""}`}
            style={{ "--turn": turn.get(id) ?? 0 } as CSSProperties}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="1.5"
          />
          <path
            className={s.bar}
            d={`M${x + w / 2} ${y}v${h}${h > 20 && w < 40 ? `M${x} ${y + 11}h${w}` : ""}`}
          />
        </g>
      ))}
      <Street />
    </svg>
  );
}
