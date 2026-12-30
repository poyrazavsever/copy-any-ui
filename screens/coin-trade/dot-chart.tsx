import { useEffect, useMemo } from "react";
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
import { dotPath } from "./dots";
import { colors } from "./theme";

const SETTLE = { stiffness: 260, damping: 30 };

type Props = {
  points: number[];
  width: number;
  height: number;
  picked: number;
  says: string;
  onPick: (index: number) => void;
};

/** A chart of dots, one column per point. Drag across it: what is behind your finger stays lit. */
export function DotChart({ points, width, height, picked, says, onPick }: Props) {
  const still = useReducedMotion();
  const last = points.length - 1;
  const cell = width / points.length;
  const rows = Math.max(6, Math.floor(height / cell));
  const at = useSharedValue(last);

  const { grid, under, top, levels } = useMemo(() => {
    const low = Math.min(...points);
    const high = Math.max(...points);
    // The lowest point still stands on two dots, so no column looks empty.
    const heights = points.map((p) => 1 + Math.round(((p - low) / (high - low)) * (rows - 2)));
    const place = (column: number, row: number) => ({
      x: (column + 0.5) * cell,
      y: (rows - row - 0.5) * cell,
    });
    const all = heights.flatMap((_, c) => Array.from({ length: rows }, (_, r) => place(c, r)));
    const filled = heights.flatMap((h, c) => Array.from({ length: h }, (_, r) => place(c, r)));
    return {
      grid: dotPath(all, cell * 0.17),
      under: dotPath(filled, cell * 0.26),
      top: dotPath(
        heights.map((h, c) => place(c, h)),
        cell * 0.36,
      ),
      levels: heights,
    };
  }, [points, rows, cell]);

  // Another range starts at its newest point.
  useEffect(() => at.set(last), [last, at]);

  useAnimatedReaction(
    () => Math.min(last, Math.max(0, Math.round(at.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(onPick, now);
    },
  );

  const reach = (x: number) => {
    "worklet";
    return Math.min(last, Math.max(0, x / cell - 0.5));
  };
  const pan = usePanGesture({
    // Sideways only, so the page can still be scrolled with a thumb on the chart.
    activeOffsetX: [-6, 6],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      at.set(still ? reach(event.x) : withSpring(reach(event.x), SETTLE));
    },
    onUpdate: (event) => {
      "worklet";
      const to = reach(event.x);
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

  const lit = useAnimatedStyle(() => ({ width: (at.get() + 1) * cell }));
  const ring = useAnimatedStyle(() => {
    const left = Math.floor(at.get());
    const a = levels[Math.max(0, left)] ?? 0;
    const b = levels[Math.min(last, left + 1)] ?? a;
    const level = a + (b - a) * (at.get() - left);
    return {
      transform: [
        { translateX: (at.get() + 0.5) * cell - RING / 2 },
        { translateY: (rows - level - 0.5) * cell - RING / 2 },
      ],
    };
  });

  const box = { width, height: rows * cell };
  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Worth over time"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={picked}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          nudge(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={box}
      >
        <Svg {...box} style={StyleSheet.absoluteFill}>
          <Path d={grid} fill={colors.dot} />
          <Path d={top} fill={colors.dotFilled} />
        </Svg>
        <Animated.View style={[styles.lit, { height: box.height }, lit]}>
          <Svg {...box}>
            <Path d={under} fill={colors.dotFilled} />
            <Path d={top} fill={colors.lime} />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.ring, ring]} />
      </View>
    </GestureDetector>
  );
}

const RING = 24;

const styles = StyleSheet.create({
  lit: { position: "absolute", top: 0, left: 0, overflow: "hidden" },
  ring: {
    position: "absolute",
    top: 0,
    left: 0,
    width: RING,
    height: RING,
    borderWidth: 2.5,
    borderColor: colors.lime,
    borderRadius: RING / 2,
  },
});
