import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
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
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Lamp } from "./data";
import { colors } from "./theme";
import { TableEdge, Wall } from "./wall";

type Props = {
  name: string;
  kind: Lamp["kind"];
  /** What the lamp gives now, 0 to 100. */
  level: number;
  width: number;
  height: number;
  /** Room kept free above the brightness line. */
  top: number;
  onLevel: (level: number) => void;
};

const EDGE = 3;
const HANDLE = 28;

/** The lamp and its wall. Drag up or down anywhere on it, or tap the line at the side. */
export function Dimmer({ name, kind, level, width, height, top, onLevel }: Props) {
  const still = useReducedMotion();
  const light = useSharedValue(level);
  const held = useSharedValue(false);
  const from = useSharedValue(0);
  const [holding, setHolding] = useState(false);
  const wall = height - EDGE;
  const line = Math.max(80, wall - top - 28);

  // Switched, tapped or stepped: the light eases there. Under a finger it is there already.
  useEffect(() => {
    if (holding || Math.round(light.get()) === level) return;
    light.set(still ? level : withTiming(level, { duration: 380 }));
  }, [level, holding, still, light]);

  const tell = (next: number) => {
    onLevel(next);
    if (Platform.OS !== "web" && next % 10 === 0) Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => (held.get() ? Math.round(light.get()) : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(tell, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetY: [-4, 4],
    onActivate: () => {
      "worklet";
      from.set(light.get());
      light.set(light.get());
      held.set(true);
      scheduleOnRN(setHolding, true);
    },
    onUpdate: (event) => {
      "worklet";
      const next = from.get() - (event.translationY / line) * 100;
      light.set(Math.min(100, Math.max(0, next)));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(setHolding, false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      if (event.x < width - 72) return;
      const next = Math.round(100 - ((event.y - top) / line) * 100);
      scheduleOnRN(onLevel, Math.min(100, Math.max(0, next)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const fill = useAnimatedStyle(() => ({ transform: [{ scaleY: light.get() / 100 }] }));
  const handle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - light.get() / 100) * line - 2.5 }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={{ width, height }}>
        <Wall kind={kind} width={width} height={wall} light={light} />
        <TableEdge light={light} />
        <View
          accessible
          accessibilityRole="adjustable"
          aria-label={`${name} brightness`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={level}
          aria-valuetext={level > 0 ? `${level} percent` : "Off"}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? 10 : -10;
            onLevel(Math.min(100, Math.max(0, level + by)));
          }}
          style={[styles.slider, { top, height: line }]}
        >
          <View style={styles.track}>
            <Animated.View style={[styles.fill, fill]} />
          </View>
          <Animated.View style={[styles.handle, handle]} />
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slider: { position: "absolute", right: 14, width: 44, alignItems: "center" },
  track: { width: 3, height: "100%", backgroundColor: colors.table },
  fill: { flex: 1, backgroundColor: colors.words, transformOrigin: "bottom" },
  handle: {
    position: "absolute",
    top: 0,
    width: HANDLE,
    height: 5,
    backgroundColor: colors.words,
  },
});
