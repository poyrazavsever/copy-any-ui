import Svg, { Path, Rect } from "react-native-svg";
import { colors } from "./theme";

/** How far the depth of a box leans to the right and up in the drawing. */
const LEAN = 0.42;
const RISE = 0.3;

type Props = { size: [number, number, number]; scale: number };

/** How much room a drawn box takes, in the units of its size. */
export const spread = ([wide, high, deep]: Props["size"]) => ({
  wide: wide + deep * LEAN,
  high: high + deep * RISE,
});

/** A parcel seen a little from above: front, lid and one side, with one strip of tape. */
export function Box({ size, scale }: Props) {
  const all = spread(size);
  const [w, h] = [size[0] * scale, size[1] * scale];
  const [x, y] = [size[2] * scale * LEAN, size[2] * scale * RISE];
  const tape = w * 0.2;
  const left = (w - tape) / 2;

  return (
    <Svg width={all.wide * scale} height={all.high * scale}>
      <Path d={`M0 ${y}L${x} 0H${w + x}L${w} ${y}Z`} fill={colors.yellowLight} />
      <Path d={`M${w} ${y}L${w + x} 0V${h}L${w} ${h + y}Z`} fill={colors.yellowDark} />
      <Rect y={y} width={w} height={h} fill={colors.yellow} />
      <Path
        d={`M${left} ${y}L${left + x} 0H${left + tape + x}L${left + tape} ${y}Z`}
        fill={colors.white}
      />
      <Rect x={left} y={y} width={tape} height={h * 0.34} fill={colors.white} />
    </Svg>
  );
}
