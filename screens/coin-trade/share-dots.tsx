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

/** One row; every dot is five percent. */
const COLUMNS = 20;
const HEIGHT = 48;

type Props = { share: number; width: number; says: string; onShare: (share: number) => void };

/** A slider made of dots. Drag to fill it from the left. */
export function ShareDots({ share, width, says, onShare }: Props) {
  const still = useReducedMotion();
  const fill = useSharedValue(share);
  const held = useSharedValue(false);
  const cell = width / COLUMNS;

  const path = useMemo(
    () =>
      dotPath(
        Array.from({ length: COLUMNS }, (_, i) => ({ x: (i + 0.5) * cell, y: HEIGHT / 2 })),
        cell * 0.4,
      ),
    [cell],
  );

  // The quick buttons move it too; while a finger is on it, the finger decides.
  useEffect(() => {
    if (!held.get()) fill.set(still ? share : withSpring(share, { stiffness: 170, damping: 22 }));
  }, [share, still, fill, held]);

  useAnimatedReaction(
    () => (held.get() ? Math.round(fill.get() * 100) / 100 : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(onShare, now);
    },
  );

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      held.set(true);
    },
    onUpdate: (event) => {
      "worklet";
      fill.set(Math.min(1, Math.max(0, event.x / width)));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
    },
  });

  const lit = useAnimatedStyle(() => ({ width: fill.get() * width }));
  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="How much"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 0.05 : -0.05;
          onShare(Math.min(1, Math.max(0, Math.round((share + by) * 100) / 100)));
        }}
        style={{ width, height: HEIGHT }}
      >
        <Svg width={width} height={HEIGHT} style={StyleSheet.absoluteFill}>
          <Path d={path} fill={colors.limeDeep} />
        </Svg>
        <Animated.View style={[styles.lit, lit]}>
          <Svg width={width} height={HEIGHT}>
            <Path d={path} fill={colors.onLime} />
          </Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  lit: { position: "absolute", top: 0, left: 0, height: HEIGHT, overflow: "hidden" },
});
