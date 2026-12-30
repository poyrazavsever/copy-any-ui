import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef } from "react";
import { Platform, StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { marksIn, type Scale, valueAt } from "./data";
import { Marks } from "./marks";
import { colors } from "./theme";

/** Room between two marks. */
const GAP = 12;
const SETTLE = { stiffness: 170, damping: 28 };

type Props = {
  scale: Scale;
  /** A tall ruler grows upwards, a wide one to the right. */
  tall: boolean;
  width: number;
  height: number;
  index: number;
  label: string;
  onIndex: (index: number) => void;
};

/** The ruler slides under a fixed line. Drag it, throw it, or tap the mark you want. */
export function Ruler({ scale, tall, width, height, index, label, onIndex }: Props) {
  const still = useReducedMotion();
  const last = marksIn(scale);
  const at = useSharedValue(index);
  const from = useSharedValue(index);
  /** True while the ruler moves because of a finger; only then does it report numbers. */
  const byHand = useSharedValue(false);
  const told = useRef(index);
  const middle = (tall ? height : width) / 2;
  const sign = tall ? 1 : -1;

  // A button changed the number: the ruler follows.
  useEffect(() => {
    if (told.current === index) return;
    told.current = index;
    byHand.set(false);
    at.set(still ? index : withSpring(index, SETTLE));
  }, [index, still, at, byHand]);

  const report = useCallback(
    (now: number) => {
      told.current = now;
      if (Platform.OS !== "web") Haptics.selectionAsync();
      onIndex(now);
    },
    [onIndex],
  );
  useAnimatedReaction(
    () => Math.min(last, Math.max(0, Math.round(at.get()))),
    (now, before) => {
      if (before !== null && now !== before && byHand.get()) scheduleOnRN(report, now);
    },
  );

  const settle = (to: number) => {
    "worklet";
    const mark = Math.min(last, Math.max(0, Math.round(to)));
    at.set(still ? mark : withSpring(mark, SETTLE));
  };
  const pan = usePanGesture({
    // Each ruler only listens along its own length, so the page around it can scroll.
    activeOffsetY: tall ? [-4, 4] : undefined,
    activeOffsetX: tall ? undefined : [-4, 4],
    failOffsetY: tall ? undefined : [-14, 14],
    onActivate: () => {
      "worklet";
      byHand.set(true);
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      const next = from.get() + (sign * (tall ? event.translationY : event.translationX)) / GAP;
      const edge = Math.min(last, Math.max(0, next));
      // Past the ends the ruler pulls against a rubber band.
      at.set(edge + (next - edge) * 0.25);
    },
    onDeactivate: (event) => {
      "worklet";
      settle(at.get() + (sign * (tall ? event.velocityY : event.velocityX) * 0.22) / GAP);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      byHand.set(true);
      settle(at.get() - (sign * ((tall ? event.y : event.x) - middle)) / GAP);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const slide = useAnimatedStyle(() => {
    const to = middle + sign * at.get() * GAP;
    return { transform: [tall ? { translateY: to } : { translateX: to }] };
  });

  const value = valueAt(scale, index);
  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={label}
        aria-valuemin={scale.min}
        aria-valuemax={scale.max}
        aria-valuenow={value}
        aria-valuetext={`${scale.show(value)} ${scale.unit}`.trim()}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onIndex(Math.min(last, Math.max(0, index + by)));
        }}
        style={[styles.ruler, { width, height }]}
      >
        <Animated.View aria-hidden style={[styles.slide, slide]}>
          <Marks
            scale={scale}
            tall={tall}
            gap={GAP}
            deep={tall ? width : height}
            near={Math.floor(index / scale.group)}
            reach={Math.ceil(middle / (GAP * scale.group)) + 2}
          />
        </Animated.View>
        <View
          style={
            tall
              ? [styles.line, { top: middle - 2, left: 0, width: width * 0.72, height: 4 }]
              : [styles.line, { left: middle - 2, top: 0, height: height * 0.66, width: 4 }]
          }
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  ruler: { overflow: "hidden", backgroundColor: colors.violet },
  slide: { position: "absolute", top: 0, left: 0, width: 0, height: 0, pointerEvents: "none" },
  line: { position: "absolute", pointerEvents: "none", backgroundColor: colors.onViolet },
});
