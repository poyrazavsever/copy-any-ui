import Svg, { Rect } from "react-native-svg";
import { colors } from "./theme";

/** Interleaved 2 of 5: each digit is five bars or gaps, two of them wide. A real reader can read it. */
const DIGITS = [
  "00110",
  "10001",
  "01001",
  "11000",
  "00101",
  "10100",
  "01100",
  "00011",
  "10010",
  "01010",
];
const WIDE = 3;

/** Digits go in pairs, one in the bars and the next in the gaps between them. */
function lay(digits: string) {
  const bars: { x: number; width: number }[] = [];
  let x = 0;
  const add = (bar: string, gap: string) => {
    const width = bar === "1" ? WIDE : 1;
    bars.push({ x, width });
    x += width + (gap === "1" ? WIDE : 1);
  };
  add("0", "0");
  add("0", "0");
  for (let at = 0; at < digits.length; at += 2) {
    const first = DIGITS[Number(digits[at])] ?? "";
    const second = DIGITS[Number(digits[at + 1])] ?? "";
    for (let bar = 0; bar < 5; bar++) add(first[bar] ?? "0", second[bar] ?? "0");
  }
  add("1", "0");
  add("0", "0");
  return { bars, long: x - 1 };
}

export function Code({ digits, height }: { digits: string; height: number }) {
  const { bars, long } = lay(digits);
  return (
    <Svg
      role="img"
      aria-label={`Card number ${digits}`}
      width="100%"
      height={height}
      viewBox={`0 0 ${long} 10`}
      preserveAspectRatio="none"
    >
      {bars.map((bar) => (
        <Rect key={bar.x} x={bar.x} y={0} width={bar.width} height={10} fill={colors.ink} />
      ))}
    </Svg>
  );
}
