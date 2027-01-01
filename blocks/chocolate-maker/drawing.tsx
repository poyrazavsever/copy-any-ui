import type { CSSProperties } from "react";
import s from "./chocolate-maker.module.css";
import { type Bar, PER_ROW } from "./data";

/** One piece is 150 by 150. Light comes from the top left. */
export const PIECE = 150;

export function PieceSymbol() {
  return (
    <symbol id="chocolate-piece" viewBox="0 0 150 150">
      <rect width="150" height="150" className={s.groove} />
      <path d="M5 5H145L122 28H28Z" className={s.bevelTop} />
      <path d="M5 5L28 28V122L5 145Z" className={s.bevelLeft} />
      <path d="M145 5V145L122 122V28Z" className={s.bevelRight} />
      <path d="M5 145L28 122H122L145 145Z" className={s.bevelBottom} />
      <rect x="28" y="28" width="94" height="94" className={s.face} />
      <path d="M28.500 122V28.500H122" className={s.rim} />
      <g transform="rotate(-38 75 75)">
        <ellipse cx="76" cy="76.500" rx="27" ry="17" className={s.markLight} />
        <ellipse cx="75" cy="75" rx="27" ry="17" className={s.mark} />
        <path d="M49 75Q62 66 75 75T101 75" className={s.mark} />
      </g>
    </symbol>
  );
}

const ACROSS = Array.from({ length: PER_ROW }, (_, i) => i);

/** Three pieces across the bar. `rough` draws the broken edge on that side. */
export function Row({ at, rough }: { at: number; rough?: "left" | "right" }) {
  const wide = PIECE;
  const high = PIECE * PER_ROW;
  const jag = [0, 5, -3, 4, 9, 2, -4, 6, 3, -2, 7, 1, 5, -3, 2];
  const edge = (x: number) =>
    jag.map((j, i) => `L${x + j} ${((i + 0.5) * high) / jag.length}`).join("");
  return (
    <>
      {ACROSS.map((r) => {
        const glow = Math.max(0, 0.34 - Math.hypot(at - 1.3, r - 0.2) * 0.085);
        return (
          <g key={r} transform={`translate(0 ${r * wide})`}>
            <use href="#chocolate-piece" width={wide} height={wide} />
            <path d="M28 104L104 28H122V46L46 122H28Z" fill="#fff" opacity={glow * 0.4} />
          </g>
        );
      })}
      {rough === "left" && (
        <path d={`M-6 0${edge(0)}L-6 ${high}H7${edgeBack(high, jag)}L7 0Z`} className={s.broken} />
      )}
      {rough === "right" && (
        <path d={`M${wide - 7} 0${edge(wide - 2)}L${wide - 7} ${high}Z`} className={s.broken} />
      )}
    </>
  );
}

const edgeBack = (high: number, jag: number[]) =>
  jag
    .map((_, i) => {
      const k = jag.length - 1 - i;
      return `L${8 + jag[(k + 4) % jag.length] * 0.6} ${((k + 0.5) * high) / jag.length}`;
    })
    .join("");

/** Silver paper, seen where the wrapper is torn: facets of light and dark. */
const FOIL = Array.from({ length: 14 }, (_, i) => {
  const y = -14 + i * 35;
  const out = [-52, -38, -60, -44, -34, -56, -42, -62, -40, -50, -36, -58, -46, -52, -40];
  return {
    id: `foil-${y}`,
    up: `M${out[i]} ${y}L40 ${y - 6}L${-6 + (i % 3) * 9} ${y + 19}Z`,
    down: `M${out[i]} ${y}L${-6 + (i % 3) * 9} ${y + 19}L${out[i + 1]} ${y + 35}Z`,
    fill: `M${-6 + (i % 3) * 9} ${y + 19}L40 ${y - 6}V${y + 30}L${out[i + 1]} ${y + 35}Z`,
    light: [88, 72, 94, 64, 82, 97, 70][i % 7],
  };
});

const TORN =
  "M14-16L4 12L17 40L6 71L21 96L10 131L2 158L16 190L8 222L20 249L5 281L14 312L3 344L18 371L9 402L19 433L8 466";

export function Wrapper({ bar }: { bar: Bar }) {
  return (
    <g>
      {FOIL.map((f) => (
        <g key={f.id}>
          <path d={f.up} fill={`hsl(330 8% ${f.light}%)`} />
          <path d={f.down} fill={`hsl(330 8% ${f.light - 16}%)`} />
          <path d={f.fill} fill={`hsl(330 8% ${f.light - 6}%)`} />
        </g>
      ))}
      <path d={`${TORN}H1400V-16Z`} className={s.fibre} />
      <g transform="translate(11 0)">
        <path d={`${TORN}H1400V-16Z`} className={s.paper} />
        <Shape bar={bar} />
        <path d={`${TORN}H1400V-16Z`} className={s.fold} />
        <path d={`${TORN}H1400V-16Z`} className={s.curl} />
        <text x="70" y="248" className={s.paperBig}>
          {bar.cocoa}
        </text>
        <text x="80" y="312" className={s.paperName}>
          {bar.from}
        </text>
        <text x="80" y="404" className={s.paperSmall}>
          Sixfold chocolate, 72 g
        </text>
      </g>
    </g>
  );
}

/** One plain shape for each bar, in a darker tone of its wrapper. */
function Shape({ bar }: { bar: Bar }) {
  const shapes: Record<string, string> = {
    ghana: "M500 466A241 241 0 0 1 982 466Z",
    dominican: "M560-16H680V466H560ZM780-16H900V466H780Z",
    peru: "M500 466L741-16L982 466Z",
    madagascar: "M741-16A241 241 0 0 1 741 466A241 241 0 0 1 741-16Z",
    tanzania: "M500 466V225A241 241 0 0 1 982 225V466Z",
    ecuador: "M500 225L741-16L982 225L741 466Z",
  };
  return <path d={shapes[bar.id]} className={s.shape} />;
}

/** A closed bar standing up, for the scale and the box. */
export function Closed({ bar }: { bar: Bar }) {
  return (
    <span
      className={s.closed}
      style={{ "--paper": bar.paper, "--ink": bar.ink } as CSSProperties}
      aria-hidden="true"
    >
      <b>{bar.cocoa}</b>
      <i>{bar.from}</i>
    </span>
  );
}
