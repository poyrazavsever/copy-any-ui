import type { Night } from "./nights";
import s from "./ticket-stubs.module.css";

type T = {
  x: number;
  y: number;
  /** width the word is stretched to, and its height in capitals */
  w: number;
  h: number;
  children: string;
  weight?: number;
};
/** A word pressed into an exact box. Capitals of this face are 0.7 em high. */
function Word({ x, y, w, h, children, weight = 800 }: T) {
  const size = 60;
  return (
    <text
      transform={`translate(${x} ${y + h}) scale(1 ${(h / (size * 0.7)).toFixed(3)})`}
      fontSize={size}
      fontWeight={weight}
      textLength={w}
      lengthAdjust="spacingAndGlyphs"
    >
      {children}
    </text>
  );
}

function Print({ night }: { night: Night }) {
  switch (night.key) {
    case "thunder":
      return (
        <>
          <Word x={22} y={24} w={256} h={92} weight={900}>
            SLOW
          </Word>
          {[64, 46, 32, 21, 13].map((h, i) => (
            <Word
              key={h}
              x={22}
              y={[126, 198, 252, 292, 321][i]}
              w={256}
              h={h}
              weight={900 - i * 150}
            >
              THUNDER
            </Word>
          ))}
        </>
      );
    case "ladder":
      return (
        <>
          <circle cx="212" cy="92" r="66" fill="currentColor" />
          <path d="M58 350V18M150 350V18" stroke="currentColor" strokeWidth="9" />
          {["M", "O", "O", "N"].map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one word never move.
            <g key={i}>
              <Word x={75} y={36 + i * 78} w={58} h={54} weight={900}>
                {l}
              </Word>
              <path d={`M58 ${103 + i * 78}H150`} stroke="currentColor" strokeWidth="9" />
            </g>
          ))}
          <g transform="translate(270 334) rotate(-90)">
            <Word x={0} y={-68} w={154} h={68} weight={900}>
              LADDER
            </Word>
          </g>
        </>
      );
    case "chair":
      return (
        <>
          <g transform="translate(96 206) rotate(-90)">
            <Word x={0} y={-70} w={184} h={70} weight={900}>
              BRING
            </Word>
          </g>
          <Word x={118} y={148} w={48} h={58}>
            A
          </Word>
          <Word x={26} y={218} w={248} h={62} weight={900}>
            CHAIR
          </Word>
          <path d="M26 290H50V350H26ZM250 290H274V350H250Z" fill="currentColor" />
        </>
      );
    case "accordions":
      return (
        <>
          {[..."ACCORDIONS"].map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one word never move.
            <g key={i} transform={`translate(${i * 30} 0) skewY(${i % 2 ? -24 : 24})`}>
              {i % 2 === 1 && (
                <rect x="0" y="-40" width="30.5" height="470" fill="currentColor" opacity="0.18" />
              )}
              <Word x={3} y={i % 2 ? 62 : 48} w={24} h={248} weight={900}>
                {l}
              </Word>
            </g>
          ))}
        </>
      );
    case "dust":
      return (
        <>
          <defs>
            {[118, 95, 73].map((r) => (
              <path key={r} id={`ts-ring-${r}`} d={`M150 ${182 - r}a${r} ${r} 0 1 1-.1 0`} />
            ))}
          </defs>
          {(
            [
              [118, "A SILENT FILM WITH A LIVE ORGAN, A SILENT FILM WITH A LIVE ORGAN, ", 20],
              [95, "ONE ROAD, NO WORDS, ONE ROAD, NO WORDS, ", 20],
              [73, "BRING WATER, BRING WATER, ", 20],
            ] as const
          ).map(([r, text, size]) => (
            <text key={r} fontSize={size} fontWeight="700">
              <textPath
                href={`#ts-ring-${r}`}
                textLength={(2 * Math.PI * r - 2).toFixed(0)}
                lengthAdjust="spacingAndGlyphs"
              >
                {text}
              </textPath>
            </text>
          ))}
          <circle cx="150" cy="182" r="60" fill="currentColor" />
          <g className={s.reverse}>
            <Word x={106} y={165} w={88} h={34} weight={900}>
              DUST
            </Word>
          </g>
        </>
      );
    case "piano":
      return (
        <>
          <Word x={22} y={24} w={256} h={72} weight={900}>
            WRONG
          </Word>
          <g transform="rotate(180 150 141)">
            <Word x={22} y={105} w={256} h={72} weight={900}>
              PIANO
            </Word>
          </g>
          <path
            d="M22 194H278M22 194V350M58.6 194V350M95.1 194V350M131.7 194V350M168.3 194V350M204.9 194V350M241.4 194V350M278 194V350"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            d="M46 194H71V286H46ZM82 194H108V286H82ZM156 194H181V286H156ZM192 194H218V312H192ZM229 194H254V286H229Z"
            fill="currentColor"
          />
        </>
      );
    case "tide":
      return (
        <>
          {(
            [
              ["LOW", 30, 60],
              ["TIDE", 108, 60],
              ["DISCO", 186, 84],
            ] as const
          ).map(([word, y, h], row) =>
            [...word].map((l, i) => {
              const w = 256 / word.length;
              const swell = Math.round(Math.sin(((i + 0.5) / word.length) * 6.28 + row * 0.5) * 11);
              return (
                <Word
                  // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one word never move.
                  key={`${word}${i}`}
                  x={22 + i * w + 2}
                  y={y + swell}
                  w={w - 5}
                  h={h}
                  weight={900}
                >
                  {l}
                </Word>
              );
            }),
          )}
          <path
            d="M-10 298q20-22 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0M-10 326q20-22 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="9"
          />
        </>
      );
    default:
      return (
        <g transform="translate(0 350) rotate(-90)">
          <Word x={20} y={20} w={310} h={70} weight={900}>
            GOOD
          </Word>
          <Word x={20} y={100} w={310} h={46} weight={900}>
            NIGHT
          </Word>
          <Word x={20} y={156} w={310} h={124} weight={900}>
            BOILER
          </Word>
        </g>
      );
  }
}

export function Art({ night }: { night: Night }) {
  return (
    <g fill="currentColor" style={{ color: night.ink }}>
      <Print night={night} />
    </g>
  );
}

/** What stays with you: the seat, the day, and a few bars for the door. */
export function StubArt({ night, number }: { night: Night; number: string }) {
  return (
    <g fill="currentColor" style={{ color: night.ink }}>
      <Word x={22} y={374} w={night.seat > 9 ? 116 : 84} h={74} weight={900}>
        {`${night.row}${night.seat}`}
      </Word>
      <text x="278" y="391" fontSize="19" fontWeight="700" textAnchor="end">
        {night.day}
      </text>
      <text x="278" y="414" fontSize="19" fontWeight="700" textAnchor="end">
        {night.time}
      </text>
      <path
        d="M178 426h3v22h-3zM184 426h7v22h-7zM194 426h2v22h-2zM199 426h4v22h-4zM207 426h2v22h-2zM212 426h8v22h-8z"
        opacity="0.9"
      />
      <text x="278" y="446" fontSize="19" fontWeight="700" textAnchor="end">
        {number}
      </text>
    </g>
  );
}
