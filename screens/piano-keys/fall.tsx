import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LOWEST, nameOf, type Part } from "./data";
import { keyPlace, WHITES } from "./keys";
import { colors, fonts, tight } from "./theme";

type Props = {
  part: Part;
  /** The beat that should lie on the keys now. */
  beat: number;
  /** Milliseconds for one beat. */
  pace: number;
  wide: number;
  high: number;
};

/** The part hangs above the keys as light bars and comes down one step at a time. */
export function Fall({ part, beat, pace, wide, high }: Props) {
  const still = useReducedMotion();
  const tall = Math.min(78, Math.max(44, high / 5.2));
  const at = useSharedValue(beat);
  useEffect(() => {
    const beats = Math.abs(beat - at.get());
    // Back to the start goes quickly, forward goes in time.
    const duration = beat < at.get() ? 320 : beats * pace;
    at.set(still ? beat : withTiming(beat, { duration, easing: Easing.linear }));
  }, [beat, pace, still, at]);
  const fall = useAnimatedStyle(() => ({ transform: [{ translateY: at.get() * tall }] }));

  return (
    <View aria-hidden style={{ width: wide * WHITES, height: high, overflow: "hidden" }}>
      {[LOWEST, LOWEST + 12, LOWEST + 24].map((key) => (
        <View key={key} style={[styles.line, { left: keyPlace(key, wide).left }]} />
      ))}
      <Animated.View style={[styles.sheet, fall]}>
        {part.notes.map((note) => {
          const { left, width } = keyPlace(note.key, wide);
          return (
            <View
              key={`${note.key}-${note.at}`}
              style={[
                styles.bar,
                {
                  left: left + 3,
                  width: width - 8,
                  height: note.long * tall - 4,
                  bottom: note.at * tall,
                  backgroundColor: colors[note.hand],
                },
              ]}
            >
              <Text maxFontSizeMultiplier={1} style={styles.name}>
                {nameOf(note.key)}
              </Text>
            </View>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: colors.dusk },
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, height: 0 },
  bar: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "flex-end",
    borderRadius: 6,
  },
  name: { ...tight, fontFamily: fonts.big, fontSize: 20, lineHeight: 26, color: colors.ink },
});
