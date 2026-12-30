import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

const DOT = 22;
/** Room above and below the line, so the dot is never cut. */
const EDGE = 16;
const SETTLE = { stiffness: 240, damping: 30 };

type Props = {
  prices: number[];
  color: string;
  width: number;
  height: number;
  picked: number;
  says: string;
  onPick: (at: number) => void;
};

/** One line from edge to edge. Drag anywhere on it to read an earlier price. */
export function LineChart({ prices, color, width, height, picked, says, onPick }: Props) {
  const still = useReducedMotion();
  const last = prices.length - 1;
  const at = useSharedValue(last);
  // The newest point keeps a margin from the edge, like the text above it.
  const step = (width - 24) / last;

  const { line, heights } = useMemo(() => {
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    const ys = prices.map(
      (price) => EDGE + ((high - price) / (high - low || 1)) * (height - EDGE * 2),
    );
    const path = ys.map((y, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${y.toFixed(1)}`);
    return { line: path.join(""), heights: ys };
  }, [prices, height, step]);

  useAnimatedReaction(
    () => Math.min(last, Math.max(0, Math.round(at.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(onPick, now);
    },
  );

  const pan = usePanGesture({
    // Sideways only, so the page still scrolls with a thumb on the chart.
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      const to = Math.min(last, Math.max(0, event.x / step));
      // Catches up with the finger first, then follows it exactly.
      at.set(still || Math.abs(at.get() - to) < 1.5 ? to : withSpring(to, SETTLE));
    },
    onFinalize: () => {
      "worklet";
      at.set(still ? last : withSpring(last, { stiffness: 90, damping: 20 }));
    },
  });
  const nudge = (by: number) => {
    const to = Math.min(last, Math.max(0, picked + by));
    at.set(still ? to : withSpring(to, SETTLE));
  };

  const lit = useAnimatedStyle(() => ({ width: Math.max(0, at.get() * step) }));
  const dot = useAnimatedStyle(() => {
    const spot = Math.min(last, Math.max(0, at.get()));
    const left = Math.floor(spot);
    const a = heights[left] ?? 0;
    const b = heights[Math.min(last, left + 1)] ?? a;
    return {
      transform: [
        { translateX: spot * step - DOT / 2 },
        { translateY: a + (b - a) * (spot - left) - DOT / 2 },
      ],
    };
  });

  const stroke = { d: line, strokeWidth: 4, strokeLinejoin: "round", fill: "none" } as const;
  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Price over time"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={picked}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          nudge(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={{ width, height }}
      >
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Path {...stroke} stroke={colors.line} />
        </Svg>
        <Animated.View style={[styles.lit, { height }, lit]}>
          <Svg width={width} height={height}>
            <Path {...stroke} stroke={color} />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.dot, { backgroundColor: color }, dot]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  lit: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  dot: {
    position: "absolute",
    top: 0,
    left: 0,
    width: DOT,
    height: DOT,
    borderWidth: 4,
    borderColor: colors.ground,
    borderRadius: DOT / 2,
  },
});
