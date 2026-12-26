/*
 * The drawings on the sheets of the card. Every sheet is a symbol, because it is used twice: once
 * standing up and once as its own shadow on the lawn. Units are those of the card, 880 wide.
 */

const round = (n: number) => Math.round(n * 10) / 10;

/** A crown of leaves: overlapping discs along an oval. */
const crown = (x: number, y: number, w: number, h: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = (0.3 + 0.05 * Math.sin(i * 2.7)) * Math.min(w, h);
    return [round(x + Math.cos(a) * (w - r)), round(y + Math.sin(a) * (h - r)), round(r)];
  });

const Tree = ({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: number }) => (
  <>
    <path
      d={`M${x - 13} 400C${x - 9} 300 ${x - 8} 240 ${x - 5} ${y}H${x + 5}C${x + 8} 240 ${x + 9} 300 ${x + 13} 400Z`}
    />
    <ellipse cx={x} cy={y} rx={w * 0.72} ry={h * 0.72} />
    {crown(x, y, w, h, n).map(([a, b, r]) => (
      <circle key={`${a} ${b}`} cx={a} cy={b} r={r} />
    ))}
  </>
);

/** Slits cut into the crown, each a leaf. */
const Slits = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g fill="var(--slit)">
    {Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.39996;
      const r = Math.sqrt((i + 0.5) / 34) * 0.84;
      const [cx, cy] = [round(x + Math.cos(a) * w * r), round(y + Math.sin(a) * h * r)];
      return (
        <path
          key={`${cx} ${cy}`}
          d="M0-13C6-5 6 5 0 13C-6 5-6-5 0-13Z"
          transform={`translate(${cx} ${cy}) rotate(${round((a * 180) / Math.PI + 60)})`}
        />
      );
    })}
  </g>
);

const Rose = ({ x, y, r, tone }: { x: number; y: number; r: number; tone: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 14})`}>
    <path
      fill={tone}
      d="M0-14C6-16 12-11 12-6C17-2 15 6 10 8C8 14 0 16-4 12C-11 14-16 7-13 2C-17-4-12-12-6-11C-4-14-2-15 0-14Z"
    />
    <path
      fill="none"
      stroke="var(--grape)"
      strokeLinecap="round"
      strokeOpacity=".45"
      strokeWidth="1.8"
      d="M-6-3C-3-8 5-7 6-1C6 5-2 7-4 2C-4-1 0-2 2 0"
    />
  </g>
);

const Cypress = ({ x, top }: { x: number; top: number }) => (
  <>
    <path
      d={`M${x} ${top}C${x + 20} ${top + 60} ${x + 36} ${top + 130} ${x + 30} 292H${x - 30}C${x - 36} ${top + 130} ${x - 20} ${top + 60} ${x} ${top}Z`}
    />
    <g fill="none" stroke="var(--slit)" strokeLinecap="round" strokeWidth="3">
      <path
        d={`M${x} ${top + 44}V${top + 74}M${x - 9} ${top + 92}V${top + 126}M${x + 9} ${top + 108}V${top + 144}M${x - 13} ${top + 158}V${top + 190}M${x + 3} ${top + 164}V${top + 204}M${x + 16} ${top + 176}V${top + 200}`}
      />
    </g>
  </>
);

const Chair = ({ x }: { x: number }) => (
  <g fill="var(--chair)">
    <path
      fillRule="evenodd"
      d={`M${x - 29} 190V58Q${x - 29} 38 ${x} 38T${x + 29} 58V190H${x + 21}V132H${x - 21}V190ZM${x - 20} 62V84H${x + 20}V62Q${x + 20} 47 ${x} 47T${x - 20} 62ZM${x - 20} 93V112H${x + 20}V93Z`}
    />
  </g>
);

const Candle = ({ x, h }: { x: number; h: number }) => (
  <>
    <path fill="var(--white)" d={`M${x - 5.5} 80V${80 - h}H${x + 5.5}V80Z`} />
    <path
      fill="var(--apricot)"
      d={`M${x} ${80 - h - 25}C${x + 12} ${80 - h - 11} ${x + 8} ${80 - h - 3} ${x} ${80 - h - 3}S${x - 12} ${80 - h - 11} ${x} ${80 - h - 25}Z`}
    />
  </>
);

const Glass = ({ x }: { x: number }) => (
  <path
    fill="var(--lilac)"
    d={`M${x - 9} 80V77L${x - 1.5} 74V60Q${x - 11} 57 ${x - 10} 38H${x + 10}Q${x + 11} 57 ${x + 1.5} 60V74L${x + 9} 77V80Z`}
  />
);

const Flower = ({ x, y, tone, r = 15 }: { x: number; y: number; tone: string; r?: number }) => (
  <>
    <path
      d={`M${x} ${y}C${x + 3} ${y + 30} ${x - 3} 70 ${x} 100`}
      fill="none"
      stroke="var(--stem)"
      strokeWidth="4.5"
    />
    <path
      fill="var(--stem)"
      d={`M${x} 82C${x + 7} 62 ${x + 21} 60 ${x + 27} 52C${x + 26} 72 ${x + 15} 84 ${x} 90ZM${x} 92C${x - 7} 74 ${x - 19} 72 ${x - 25} 66C${x - 24} 84 ${x - 13} 94 ${x} 98Z`}
    />
    <g transform={`translate(${x} ${y})`}>
      <g fill={tone}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy={-r * 0.62} rx={r * 0.46} ry={r * 0.66} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={r * 0.32} fill="var(--grape)" />
    </g>
  </>
);

const blades = Array.from({ length: 59 }, (_, i) => {
  const x = 8 + i * 15;
  const h = 26 + 15 * Math.abs(Math.sin(i * 1.9)) + 12 * Math.abs((x - 440) / 440) ** 2;
  const lean = round(Math.sin(i * 3.1) * 9);
  return `M${x - 9} 100Q${x - 3} ${round(100 - h * 0.5)} ${x + lean} ${round(100 - h)}Q${x + 5} ${round(100 - h * 0.45)} ${x + 9} 100Z`;
}).join("");

export const heights = { trees: 400, hedge: 292, table: 190, meadow: 100 } as const;
export type Sheet = keyof typeof heights;

export function Sheets() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="pop-trees" viewBox="0 0 880 400">
        <g fill="var(--tree)">
          <Tree x={118} y={138} w={128} h={134} n={13} />
          <Tree x={768} y={126} w={120} h={122} n={12} />
          <path d="M0 400V330Q40 306 88 326T186 322T300 334T440 324T580 334T700 322T800 328T880 322V400Z" />
        </g>
        <Slits x={118} y={138} w={112} h={118} />
        <Slits x={768} y={126} w={104} h={106} />
        <path d="M196 92Q440 214 690 88" fill="none" stroke="var(--lilac)" strokeWidth="2.6" />
      </symbol>
      <symbol id="pop-hedge" viewBox="0 0 880 292">
        <g fill="var(--hedge)">
          <Cypress x={66} top={22} />
          <Cypress x={142} top={78} />
          <Cypress x={742} top={64} />
          <Cypress x={818} top={10} />
          <path d="M0 292V214Q30 196 62 208T150 196T236 172T318 158T398 166T480 156T560 168T640 164T716 190T800 204T880 198V292Z" />
        </g>
        {(
          [
            [214, 200, 13, 0],
            [258, 184, 16, 1],
            [306, 192, 12, 0],
            [352, 180, 15, 1],
            [408, 188, 12, 0],
            [456, 178, 16, 1],
            [512, 188, 13, 0],
            [556, 184, 15, 1],
            [610, 188, 12, 0],
            [652, 196, 16, 1],
            [690, 212, 12, 0],
          ] as const
        ).map(([x, y, r, warm]) => (
          <Rose key={x} x={x} y={y} r={r} tone={warm ? "var(--apricot)" : "var(--lilac)"} />
        ))}
      </symbol>
      <symbol id="pop-table" viewBox="0 0 880 190">
        <path
          fill="var(--white)"
          d="M132 76H748L760 168Q738 182 716 168T672 168T628 168T584 168T540 168T496 168T452 168T408 168T364 168T320 168T276 168T232 168T188 168T144 168L120 172Z"
        />
        <path fill="var(--fold)" d="M132 76H748L749 86H131Z" />
        <path fill="var(--fold)" d="M150 168L156 190H164L160 168ZM720 168L716 190H724L730 168Z" />
        <Candle x={232} h={40} />
        <Glass x={258} />
        <Glass x={128 + 12} />
        <path fill="var(--hedge)" d="M382 80V42Q382 33 389 28V6H399V28Q406 33 406 42V80Z" />
        <path fill="var(--white)" d="M382 48H406V66H382Z" />
        <Glass x={358} />
        <g fill="var(--apricot)">
          <circle cx="491" cy="45" r="11" />
          <circle cx="513" cy="42" r="12" />
          <circle cx="503" cy="27" r="11" />
        </g>
        <path fill="var(--tree)" d="M499 81Q498 68 476 50H532Q510 68 509 81Z" />
        <Candle x={620} h={46} />
        <Glass x={646} />
        <Glass x={738} />
        {[184, 312, 440, 568, 696].map((x) => (
          <Chair key={x} x={x} />
        ))}
      </symbol>
      <symbol id="pop-meadow" viewBox="0 0 880 100">
        <path fill="var(--grass)" d={`M0 100V82H880V100Z${blades}`} />
        <Flower x={44} y={30} tone="var(--apricot)" r={19} />
        <Flower x={98} y={46} tone="var(--white)" />
        <Flower x={150} y={36} tone="var(--lilac)" r={17} />
        <Flower x={214} y={56} tone="var(--apricot)" r={13} />
        <Flower x={668} y={54} tone="var(--white)" r={14} />
        <Flower x={730} y={38} tone="var(--apricot)" r={17} />
        <Flower x={786} y={50} tone="var(--lilac)" r={15} />
        <Flower x={838} y={28} tone="var(--apricot)" r={20} />
      </symbol>
    </svg>
  );
}

export const Sky = () => (
  <svg viewBox="0 0 880 520" aria-hidden="true">
    <path fill="var(--sky)" d="M0 0H880V520H0Z" />
    <circle cx="592" cy="150" r="88" fill="var(--moon)" />
    <g fill="var(--lilac)">
      {[
        [60, 40, 3],
        [208, 70, 2.4],
        [262, 28, 3.2],
        [318, 104, 2.2],
        [372, 48, 2.8],
        [446, 92, 2],
        [470, 30, 3],
        [724, 60, 2.4],
        [700, 176, 2],
        [836, 34, 3],
        [402, 150, 2.2],
        [276, 168, 2.6],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <path fill="var(--hill)" d="M0 330Q120 262 260 300T520 286T760 300T880 268V520H0Z" />
  </svg>
);

/** The table seen from above: this strip is also what pulls the table upright. */
export const TableTop = () => (
  <svg viewBox="0 0 616 100" preserveAspectRatio="none" aria-hidden="true">
    <path fill="var(--white)" d="M0 0H616V100H0Z" />
    {[52, 180, 308, 436, 564].map((x) =>
      [26, 74].map((y) => (
        <g key={`${x} ${y}`}>
          <ellipse cx={x} cy={y} rx="25" ry="17" fill="var(--lilac)" />
          <ellipse cx={x} cy={y} rx="16" ry="10.5" fill="var(--white)" />
        </g>
      )),
    )}
  </svg>
);

export const Cover = () => (
  <svg viewBox="0 0 880 520" aria-hidden="true">
    <path fill="var(--grape)" d="M0 0H880V520H0Z" />
    <path d="M0 74Q440 210 880 62" fill="none" stroke="var(--lilac)" strokeWidth="3" />
    {(
      [
        [120, 109, 0.9],
        [292, 134, 1.15],
        [588, 132, 1.15],
        [760, 100, 0.9],
      ] as const
    ).map(([x, y, k]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M0 0V16" stroke="var(--lilac)" strokeWidth="3" />
        <ellipse cy="50" rx="37" ry="34" fill="var(--apricot)" />
        <path
          d="M0 16V84M-19 21Q-33 50-19 79M19 21Q33 50 19 79"
          fill="none"
          stroke="var(--grape)"
          strokeOpacity=".35"
          strokeWidth="2.4"
        />
        <path fill="var(--lilac)" d="M-13 14H13V20H-13ZM-13 80H13V86H-13Z" />
      </g>
    ))}
    <text
      x="440"
      y="376"
      fill="var(--lilac)"
      fontFamily="var(--font-display)"
      fontSize="112"
      fontStyle="italic"
      letterSpacing="-4"
      textAnchor="middle"
    >
      Open outdoors
    </text>
  </svg>
);
