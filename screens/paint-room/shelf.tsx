import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInUp, LinearTransition, ReduceMotion } from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import type { Need } from "./data";
import { colors } from "./theme";

/** The tins to buy, standing in a row. They shrink together when there are many. */
export function Shelf({ need, hex }: { need: Need; hex: string }) {
  const { width } = useWindowDimensions();
  const tins = need.tins.flatMap((tin) =>
    Array.from({ length: tin.count }, (_, index) => ({
      key: `${tin.size}-${index}`,
      // A litre tin is about three quarters as wide as the large one.
      wide: tin.size > 2 ? 104 : 76,
    })),
  );
  const all = tins.reduce((sum, tin) => sum + tin.wide + 10, -10);
  const scale = Math.min(1, (width - 40) / all);

  return (
    <View aria-hidden style={styles.shelf}>
      {tins.map((tin) => (
        <Animated.View
          key={tin.key}
          entering={FadeInUp.duration(260).reduceMotion(ReduceMotion.System)}
          layout={LinearTransition.duration(220).reduceMotion(ReduceMotion.System)}
        >
          <Svg width={tin.wide * scale} height={tin.wide * 1.12 * scale} viewBox="0 0 100 112">
            <Path
              d="M10 30 C10 74 90 74 90 30"
              fill="none"
              stroke={colors.metalDark}
              strokeWidth={3}
            />
            <Rect x={4} y={14} width={92} height={98} rx={3} fill={colors.metal} />
            <Rect x={4} y={32} width={92} height={64} fill={hex} />
            <Rect x={0} y={4} width={100} height={12} rx={3} fill={colors.metalDark} />
            <Path d="M9 24 C14 78 86 78 91 24" fill="none" stroke="#FFFFFF" strokeWidth={3} />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: {
    minHeight: 138,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginTop: 14,
    marginBottom: 6,
    marginHorizontal: 20,
    borderBottomWidth: 3,
    borderColor: colors.ink,
  },
});
