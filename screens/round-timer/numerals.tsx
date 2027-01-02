import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

/**
 * Numbers drawn to fill any box. A font would stretch its lines too; here only the shape
 * gets taller or wider and the line keeps its weight, so they stay strong at every size.
 */
type NumeralsProps = { text: string; width: number; height: number; color: string };

/** Line weight as a part of a digit's width, and its limit in a low, wide box. */
const WEIGHT = 0.37;
const LIMIT = 0.205;

export function Numerals({ text, width, height, color }: NumeralsProps) {
  const signs = text.split("");
  const colons = signs.filter((sign) => sign === ":").length;
  const gap = width * (signs.length > 2 ? 0.026 : 0.045);
  const wide = (width - gap * (signs.length - 1)) / (signs.length - colons + colons * WEIGHT);
  const line = Math.min(wide * WEIGHT, height * LIMIT);
  let x = 0;
  const drawn = signs.map((sign, index) => {
    const own = sign === ":" ? wide * WEIGHT : wide;
    const left = x;
    x += own + gap;
    return { key: `${index}${sign}`, left, d: digit(sign, left, own, height, line) };
  });
  if (width <= 0 || height <= 0) return null;
  return (
    <View aria-hidden style={{ width, height }}>
      <Svg width={width} height={height}>
        {drawn.map(({ key, d }) => (
          <Path key={key} d={d} fill="none" stroke={color} strokeWidth={line} />
        ))}
      </Svg>
    </View>
  );
}

/** The middle line of one sign, in a box `w` wide and `h` high, for a line `s` thick. */
function digit(sign: string, x: number, w: number, h: number, s: number) {
  const half = s / 2;
  const [l, r, t, b] = [x + half, x + w - half, half, h - half];
  const m = h / 2;
  const q = Math.min((r - l) * 0.46, (m - t) * 0.46);
  // How far an open end, like the top of a 2, comes down.
  const end = Math.max(s * 0.1, (m - t) * 0.5 - q);
  const to = (px: number, py: number, turn: 0 | 1 = 1) => `A${q} ${q} 0 0 ${turn} ${px} ${py}`;
  const mid = (l + r) / 2;
  const loop = (top: number, low: number) =>
    `M${l + q} ${top}H${r - q}${to(r, top + q)}V${low - q}${to(r - q, low)}H${l + q}${to(l, low - q)}V${top + q}${to(l + q, top)}Z`;
  const roof = `M${l} ${t + q + end}V${t + q}${to(l + q, t)}H${r - q}${to(r, t + q)}V${m - q}${to(r - q, m)}`;
  const belly = `H${r - q}${to(r, m + q)}V${b - q}${to(r - q, b)}H${l + q}${to(l, b - q)}V${b - q - end}`;
  switch (sign) {
    case "0":
      return loop(t, b);
    case "1":
      return `M${x} ${b}H${x + w}M${mid} ${b}V${t}H${x + w * 0.06}`;
    case "2":
      return `${roof}H${l + q}${to(l, m + q, 0)}V${b}H${x + w}`;
    case "3":
      return `${roof}H${l + s * 0.3}M${l + s * 0.3} ${m}${belly}`;
    case "4":
      return `M${l} 0V${h * 0.6}H${x + w}M${r} 0V${h}`;
    case "5":
      return `M${x + w} ${t}H${l}V${m}${belly}`;
    case "6":
      return `M${r} ${t + q + end}V${t + q}${to(r - q, t, 0)}H${l + q}${to(l, t + q, 0)}V${b - q}${to(l + q, b, 0)}H${r - q}${to(r, b - q, 0)}V${m + q}${to(r - q, m, 0)}H${l}`;
    case "7":
      return `M${x} ${t}H${r}V${h * 0.26}C${r} ${h * 0.56} ${mid - half * 0.4} ${h * 0.5} ${mid - half * 0.4} ${h}`;
    case "8":
      return loop(t, m) + loop(m, b);
    case "9":
      return `M${l} ${b - q - end}V${b - q}${to(l + q, b, 0)}H${r - q}${to(r, b - q, 0)}V${t + q}${to(r - q, t, 0)}H${l + q}${to(l, t + q, 0)}V${m - q}${to(l + q, m, 0)}H${r}`;
    default: {
      // The colon: two squares as wide as the line.
      const [up, down] = [h * 0.34, h * 0.7];
      return `M${x} ${up}H${x + w}M${x} ${down}H${x + w}`;
    }
  }
}
