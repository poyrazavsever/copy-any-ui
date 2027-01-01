import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "./theme";

const CELLS = 23;
const MIDDLE = 11;

/** The same text always gives the same pattern: rings in the middle, blocks around them. */
function blocks(text: string) {
  let seed = 11;
  for (const letter of text) seed = (seed * 33 + letter.charCodeAt(0)) % 65521;
  let d = "";
  for (let y = 0; y < CELLS; y++) {
    for (let x = 0; x < CELLS; x++) {
      seed = (seed * 171 + 11213) % 53125;
      const ring = Math.max(Math.abs(x - MIDDLE), Math.abs(y - MIDDLE));
      if (ring <= 4 ? ring % 2 === 0 : ring > 5 && seed % 100 < 50) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

/** A picture of a code, not a real one. Put the code of your operator here. */
export function Code({ text, size }: { text: string; size: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`-2 -2 ${CELLS + 4} ${CELLS + 4}`}
      role="img"
      aria-label="Ticket code"
    >
      <Rect x={-2} y={-2} width={CELLS + 4} height={CELLS + 4} fill={colors.white} />
      <Path d={blocks(text)} fill={colors.ink} />
    </Svg>
  );
}
