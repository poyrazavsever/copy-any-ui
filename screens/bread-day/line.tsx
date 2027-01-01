import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { clock, long, type Placed } from "./data";
import { colors, fonts, tight } from "./theme";

/** Points for one minute, so a long wait really is long. */
const MINUTE = 1.2;

type Props = {
  steps: Placed[];
  length: number;
  start: number;
  done: number;
  onDone: (count: number) => void;
};

/** The day as one line: long calm stretches, and short orange marks where you are needed. */
export function Line({ steps, length, start, done, onDone }: Props) {
  const still = useReducedMotion();
  const narrow = useWindowDimensions().width < 350;
  const past = (steps[done]?.at ?? length) * MINUTE;
  const fill = useSharedValue(past);
  useEffect(() => {
    fill.set(still ? past : withTiming(past, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [past, still, fill]);
  const grown = useAnimatedStyle(() => ({ height: fill.get() }));

  return (
    <View style={{ height: length * MINUTE + 56 }}>
      <View style={[styles.band, { height: length * MINUTE }]}>
        <Animated.View style={[styles.past, grown]} />
      </View>
      {steps.map((step, index) => {
        const ticked = index < done;
        const next = index === done;
        return (
          <Pressable
            key={step.name}
            role="checkbox"
            aria-checked={ticked}
            aria-label={`${clock(start + step.at)}, ${step.name}`}
            onPress={() => onDone(ticked ? index : index + 1)}
            style={({ pressed }) => [
              styles.step,
              { top: step.at * MINUTE },
              pressed && { opacity: 0.6 },
            ]}
          >
            <View style={[styles.mark, { height: Math.max(4, step.work * MINUTE) }]} />
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.1} style={[styles.name, narrow && { fontSize: 17 }]}>
                <Text style={[styles.time, next && { color: colors.rye }]}>
                  {clock(start + step.at)}
                </Text>
                {`  ${step.name}`}
              </Text>
              {step.wait > 0 && (
                <Text maxFontSizeMultiplier={1.1} style={styles.wait}>
                  {`${long(step.wait)} ${step.doing}`}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: "absolute", left: 0, width: 56, backgroundColor: colors.ryePale },
  past: { backgroundColor: colors.rye },
  step: { position: "absolute", left: 0, right: 0, minHeight: 46, flexDirection: "row", gap: 18 },
  mark: { width: 72, backgroundColor: colors.crust },
  words: { flex: 1, marginTop: -5, paddingRight: 16 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.ink },
  time: { fontFamily: fonts.big, fontVariant: ["tabular-nums"] },
  wait: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
});
