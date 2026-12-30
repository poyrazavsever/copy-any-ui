import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

const CELLS = 19;

/** The same text always gives the same pattern. */
function cells(text: string) {
  let seed = 7;
  for (const letter of text) seed = (seed * 31 + letter.charCodeAt(0)) % 65521;
  const dots: [number, number][] = [];
  for (let y = 0; y < CELLS; y++) {
    for (let x = 0; x < CELLS; x++) {
      seed = (seed * 171 + 11213) % 53125;
      const middle = Math.abs(x - 9) < 3 && Math.abs(y - 9) < 3;
      if (!middle && seed % 100 < 47) dots.push([x, y]);
    }
  }
  return dots;
}

/** A picture of a code, not a real one. Put the code of your airline or a QR library here. */
export function SquareCode({ text, size }: { text: string; size: number }) {
  // All dots are one path, which keeps the drawing light.
  const dots = cells(text).map(([x, y]) => `M${x + 0.5} ${y + 0.5}h0.010`);
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${CELLS} ${CELLS}`}
      role="img"
      aria-label="Boarding code"
    >
      <Path d={dots.join("")} stroke={colors.ink} strokeWidth={0.86} strokeLinecap="round" />
      <Rect x={7} y={7} width={5} height={5} rx={1.5} fill={colors.violet} />
      <Circle cx={9.5} cy={9.5} r={1.1} fill={colors.white} />
    </Svg>
  );
}
