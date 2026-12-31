import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { STEPS } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { step: number; fresh?: boolean };

/** Four bars, filled as far as the application has come. */
export function Steps({ step, fresh }: Props) {
  return (
    <View
      role="img"
      aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}
      style={styles.row}
    >
      {STEPS.map((name, index) => (
        <View key={name} style={styles.step}>
          <View style={styles.bar}>
            <Fill full={index <= step} from={fresh ? 0 : 1} />
          </View>
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.word, index === step && { fontFamily: fonts.bold, color: colors.ink }]}
          >
            {name}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Fill({ full, from }: { full: boolean; from: number }) {
  const still = useReducedMotion();
  const at = useSharedValue(full ? from : 0);

  useEffect(() => {
    const to = full ? 1 : 0;
    at.set(still ? to : withTiming(to, { duration: 800, easing: Easing.inOut(Easing.cubic) }));
  }, [full, still, at]);

  const grow = useAnimatedStyle(() => ({ transform: [{ scaleX: at.get() }] }));
  return <Animated.View style={[styles.fill, grow]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 4 },
  step: { flex: 1, gap: 7 },
  bar: { height: 10, borderRadius: 2, overflow: "hidden", backgroundColor: colors.line },
  fill: { flex: 1, transformOrigin: "0% 50%", backgroundColor: colors.green },
  word: { ...tight, fontFamily: fonts.body, fontSize: 14, color: colors.muted },
});
