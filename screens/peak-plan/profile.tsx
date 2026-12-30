import { type AccessibilityActionEvent, StyleSheet, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { profileOf } from "./data";
import { colors } from "./theme";

/** Room above the summit for the marker, and below the valley so the lowest point still has ground. */
const ABOVE = 14;
const BELOW = 26;

type Props = {
  profile: ReturnType<typeof profileOf>;
  /** Where the finger is, 0 at the start and 1 at the end of the trip. */
  at: SharedValue<number>;
  tall: number;
  label: string;
  onStep: (by: number) => void;
};

/** The whole trip from the side. Drag anywhere on it; what you have walked turns orange. */
export function Profile({ profile, at, tall, label, onStep }: Props) {
  const { width } = useWindowDimensions();
  const { heights, ends, top, steps } = profile;
  const floor = Math.min(...heights);
  const levels = heights.map(
    (high) => ABOVE + (1 - (high - floor) / (top - floor)) * (tall - ABOVE - BELOW),
  );
  const ridge = levels.map((y, i) => `${((i / steps) * width).toFixed(1)} ${y.toFixed(1)}`);
  const line = `M${ridge.join("L")}`;
  const ground = `${line}L${width} ${tall}L0 ${tall}Z`;

  const move = (x: number) => {
    "worklet";
    at.set(Math.min(Math.max(x / width, 0), 1));
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      move(event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      move(event.x);
    },
  });
  const both = useSimultaneousGestures(pan, tap);

  const walked = useAnimatedStyle(() => ({ width: at.get() * width }));
  const marker = useAnimatedStyle(() => {
    const spot = at.get() * steps;
    const before = Math.floor(spot);
    const from = levels[before] ?? 0;
    const to = levels[Math.min(before + 1, steps)] ?? from;
    return {
      transform: [
        // Whole at both ends of the trip too.
        { translateX: Math.min(Math.max(at.get() * width, 12), width - 12) },
        { translateY: from + (to - from) * (spot - before) },
      ],
    };
  });

  return (
    <GestureDetector gesture={both} touchAction="pan-y">
      <View
        role="slider"
        aria-label="Along the way"
        aria-valuetext={label}
        accessibilityValue={{ text: label }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event: AccessibilityActionEvent) =>
          onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        tabIndex={0}
        style={{ height: tall, overflow: "hidden" }}
      >
        <Svg width={width} height={tall} style={StyleSheet.absoluteFill}>
          <Path d={ground} fill={colors.slateLight} />
        </Svg>
        <Animated.View style={[styles.walked, walked]}>
          <Svg width={width} height={tall}>
            <Path d={ground} fill={colors.orange} />
          </Svg>
        </Animated.View>
        {/* One thin cut in the ground for every night. */}
        {ends.slice(0, -1).map((end) => (
          <View key={end} style={[styles.night, { left: end * width - 1 }]} />
        ))}
        <Animated.View style={[styles.marker, marker]}>
          <View style={styles.dot} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  walked: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden" },
  night: { position: "absolute", top: 0, bottom: 0, width: 2, backgroundColor: colors.slate },
  marker: { position: "absolute", left: 0, top: 0 },
  dot: {
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
    backgroundColor: colors.snow,
    borderWidth: 5,
    borderColor: colors.slate,
    borderRadius: 12,
  },
});
