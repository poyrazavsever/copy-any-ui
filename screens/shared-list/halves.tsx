import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { money, NAMES, type Who } from "./data";
import { colors, fonts, tight } from "./theme";

/** No side gets narrower than this, so its sum can always be read. */
const LEAST = 0.38;

/** The bill as two blocks side by side; the border moves with what each one has to pay. */
export function Halves({ parts, tall }: { parts: Record<Who, number>; tall: number }) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const total = parts.nell + parts.otto;
  const share = total ? parts.nell / total : 0.5;
  const to = Math.min(1 - LEAST, Math.max(LEAST, share));
  const at = useSharedValue(to);

  useEffect(() => {
    at.set(still ? to : withSpring(to, { stiffness: 170, damping: 20 }));
  }, [to, still, at]);
  const left = useAnimatedStyle(() => ({ width: `${at.get() * 100}%` }));

  const size = Math.min(width * 0.092, 40);
  const side = (who: Who) => (
    <>
      <Text maxFontSizeMultiplier={1.15} style={styles.name}>
        {NAMES[who]}
      </Text>
      <Text
        aria-live="polite"
        numberOfLines={1}
        maxFontSizeMultiplier={1.05}
        style={[styles.sum, { fontSize: size, lineHeight: size * 1.15 }]}
      >
        {money(parts[who])}
      </Text>
    </>
  );
  return (
    <View style={[styles.both, { minHeight: tall }]}>
      <Animated.View style={[styles.side, { backgroundColor: colors.tomato }, left]}>
        {side("nell")}
      </Animated.View>
      <View style={[styles.side, styles.rest]}>{side("otto")}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  both: { flexDirection: "row" },
  side: { justifyContent: "space-between", paddingVertical: 16, paddingLeft: 24 },
  rest: { flex: 1, paddingLeft: 16, backgroundColor: colors.spinach },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.white },
  sum: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -1.2,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
});
