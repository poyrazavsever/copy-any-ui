import { StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

export const EDGE = 13;
const HOLE = 3;

type EdgeProps = { width: number; color: string; side: "above" | "below" };

/** The torn side of the paper: a big bite in each corner and half a row of holes. */
export function Edge({ width, color, side }: EdgeProps) {
  const inside = width - EDGE * 2;
  const holes = Math.max(1, Math.floor(inside / 13));
  const gap = (inside - holes * HOLE * 2) / (holes + 1);
  const bites = `h${gap}a${HOLE} ${HOLE} 0 0 1 ${HOLE * 2} 0`.repeat(holes);
  // Drawn as the top of the stub; the ticket uses the same line upside down, so the halves meet.
  const line = `M0 ${EDGE + 1}V${EDGE}A${EDGE} ${EDGE} 0 0 0 ${EDGE} 0${bites.replaceAll("0 0 1", "0 0 0")}H${width - EDGE}A${EDGE} ${EDGE} 0 0 0 ${width} ${EDGE}V${EDGE + 1}Z`;
  return (
    <Svg
      aria-hidden
      width={width}
      height={EDGE + 1}
      style={side === "above" ? styles.above : styles.below}
    >
      <Path d={line} fill={color} />
    </Svg>
  );
}

/** A pattern of bars that means nothing: swap it for the real code of the booking. */
const BARS = [
  3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 2, 1, 4, 1, 1, 3, 1, 2, 1, 1, 2, 4, 1, 1, 3, 2, 1, 3,
];

export function Bars({ height, color }: { height: number; color: string }) {
  let x = 0;
  return (
    <Svg aria-hidden width={BARS.reduce((sum, bar) => sum + bar, 0) * 1.8} height={height}>
      {BARS.map((bar, index) => {
        const from = x;
        x += bar * 1.8;
        const key = `${from}`;
        return index % 2 === 0 ? (
          <Rect key={key} x={from} width={bar * 1.8} height={height} fill={color} />
        ) : null;
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  // One point over the paper next to it, so no hairline shows between them.
  above: { marginTop: -1, transform: [{ scaleY: -1 }] },
  below: { marginBottom: -1 },
});
