import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { FIRST, HIGH, LAST, LOW, RAIN, tempAt } from "./day";
import { colors, fonts, tight } from "./theme";

const THUMB = 30;
const LABEL = 76;
/** Room for the time above the highest point of the line. */
const HEAD = 46;
const SETTLE = { stiffness: 200, damping: 26 };
const MARKS = [6, 12, 18, 23];

type Props = {
  hour: SharedValue<number>;
  shown: number;
  says: string;
  width: number;
  /** Height of the temperature line itself. */
  rise: number;
};

/** The day as one temperature line. Drag or tap anywhere on it; it settles on a whole hour. */
export function Hours({ hour, shown, says, width, rise }: Props) {
  const still = useReducedMotion();
  const perHour = width / (LAST - FIRST);

  const go = (to: number) => {
    const next = Math.min(LAST, Math.max(FIRST, to));
    hour.set(still ? next : withSpring(next, SETTLE));
  };
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      const at = Math.min(LAST, Math.max(FIRST, FIRST + event.x / perHour));
      hour.set(still ? Math.round(at) : withSpring(at, { stiffness: 320, damping: 34 }));
    },
    onUpdate: (event) => {
      "worklet";
      const at = Math.min(LAST, Math.max(FIRST, FIRST + event.x / perHour));
      // The first touches are still catching up with the finger; after that it follows exactly.
      hour.set(
        Math.abs(event.translationX) < 12 && !still
          ? withSpring(at, { stiffness: 320, damping: 34 })
          : at,
      );
    },
    onFinalize: (event) => {
      "worklet";
      const at = Math.min(LAST, Math.max(FIRST, FIRST + event.x / perHour));
      hour.set(still ? Math.round(at) : withSpring(Math.round(at), SETTLE));
    },
  });

  const [dry, wet, after] = useMemo(() => {
    const line = (from: number, to: number) => {
      const steps = Math.round((to - from) * 6);
      return Array.from({ length: steps + 1 }, (_, i) => {
        const at = from + i / 6;
        const y = ((HIGH - tempAt(at)) / (HIGH - LOW)) * rise;
        return `${i ? "L" : "M"}${((at - FIRST) * perHour).toFixed(1)} ${(y + 4).toFixed(1)}`;
      }).join("");
    };
    return [line(FIRST, RAIN.from), line(RAIN.from, RAIN.to), line(RAIN.to, LAST)];
  }, [perHour, rise]);

  const thumb = useAnimatedStyle(() => ({
    transform: [
      { translateX: (hour.get() - FIRST) * perHour - THUMB / 2 },
      { translateY: ((HIGH - tempAt(hour.get())) / (HIGH - LOW)) * rise + 4 - THUMB / 2 },
    ],
  }));
  const time = useAnimatedStyle(() => {
    const x = (hour.get() - FIRST) * perHour - LABEL / 2;
    return {
      transform: [
        { translateX: Math.min(width - LABEL + 12, Math.max(-12, x)) },
        { translateY: ((HIGH - tempAt(hour.get())) / (HIGH - LOW)) * rise - 44 },
      ],
    };
  });

  const stroke = {
    stroke: colors.words,
    strokeWidth: 4,
    fill: "none",
    strokeLinecap: "round",
  } as const;
  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Hour of the day"
        aria-valuemin={FIRST}
        aria-valuemax={LAST}
        aria-valuenow={shown}
        aria-valuetext={`${shown}:00, ${says}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          go(shown + (event.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        style={{ width, height: HEAD + rise + 58 }}
      >
        <View pointerEvents="none" style={{ marginTop: HEAD }}>
          <Svg width={width} height={rise + 8} style={styles.line}>
            <Path d={dry} {...stroke} />
            {/* Dots where it rains. */}
            <Path d={wet} {...stroke} strokeDasharray="0.1 9" />
            <Path d={after} {...stroke} />
          </Svg>
          <Animated.View style={[styles.thumb, thumb]} />
          <Animated.View style={[styles.time, time]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.now}>
              {shown}:00
            </Text>
          </Animated.View>
          <View aria-hidden style={styles.marks}>
            {MARKS.map((mark) => (
              <Text
                key={mark}
                maxFontSizeMultiplier={1.1}
                style={[
                  styles.mark,
                  { left: (mark - FIRST) * perHour - 20 },
                  mark === FIRST && { left: 0, textAlign: "left" },
                  mark === LAST && { left: width - 40, textAlign: "right" },
                ]}
              >
                {mark}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  line: { overflow: "visible" },
  thumb: {
    position: "absolute",
    top: 0,
    left: 0,
    width: THUMB,
    height: THUMB,
    backgroundColor: colors.words,
    borderRadius: THUMB / 2,
    boxShadow: "0px 3px 10px rgba(10, 18, 48, 0.35)",
  },
  time: { position: "absolute", top: 0, left: 0, width: LABEL, alignItems: "center" },
  now: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.words },
  marks: { height: 24, marginTop: 14 },
  mark: {
    ...tight,
    position: "absolute",
    width: 40,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.words,
  },
});
