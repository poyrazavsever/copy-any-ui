import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { columnOf, type Move, rowOf } from "./rules";
import { colors, fonts, tight } from "./theme";

const ALL = Array.from({ length: 64 }, (_, square) => square);
const SAGE = ALL.filter((square) => (columnOf(square) + rowOf(square)) % 2)
  .map((square) => `M${columnOf(square)} ${rowOf(square)}h1v1h-1Z`)
  .join("");

type Props = {
  size: number;
  turned: boolean;
  marks: boolean;
  last?: Move;
  /** The king in check, or -1. */
  check: number;
  picked: number;
  /** Where the picked piece may go; `taking` are those with something to take. */
  free: number[];
  taking: number[];
};

/** Everything that lies flat under the pieces, drawn on a field of 8 by 8. */
export function Ground({ size, turned, marks, last, check, picked, free, taking }: Props) {
  const spot = (square: number) => ({
    x: turned ? 7 - columnOf(square) : columnOf(square),
    y: turned ? 7 - rowOf(square) : rowOf(square),
  });
  const cell = size / 8;

  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
      <Svg width={size} height={size} viewBox="0 0 8 8">
        <Rect width={8} height={8} fill={colors.ivory} />
        <Path d={SAGE} fill={colors.sage} />
        {last && <Rect {...spot(last.from)} width={1} height={1} fill={colors.coralPale} />}
        {last && <Rect {...spot(last.to)} width={1} height={1} fill={colors.coral} />}
        {check >= 0 && <Frame {...spot(check)} color={colors.check} />}
        {picked >= 0 && <Frame {...spot(picked)} color={colors.aubergine} />}
        {free.map((square) => {
          const { x, y } = spot(square);
          return <Circle key={square} cx={x + 0.5} cy={y + 0.5} r={0.15} fill={colors.plum} />;
        })}
        {taking.map((square) => (
          <Frame key={square} {...spot(square)} color={colors.plum} round />
        ))}
      </Svg>
      {marks &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((line) => (
          <View key={line} style={StyleSheet.absoluteFill}>
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.mark, { left: 3, top: line * cell + 1 }]}
            >
              {turned ? line + 1 : 8 - line}
            </Text>
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.mark, { right: (7 - line) * cell + 3, top: 7 * cell + 1 }]}
            >
              {"abcdefgh"[turned ? 7 - line : line]}
            </Text>
          </View>
        ))}
    </View>
  );
}

function Frame({ x, y, color, round }: { x: number; y: number; color: string; round?: boolean }) {
  return (
    <Rect
      x={x + 0.04}
      y={y + 0.04}
      width={0.92}
      height={0.92}
      rx={round ? 0.46 : 0}
      fill="none"
      stroke={color}
      strokeWidth={0.08}
    />
  );
}

const styles = StyleSheet.create({
  mark: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.narrow,
    fontSize: 13,
    lineHeight: 16,
    color: colors.plum,
  },
});
