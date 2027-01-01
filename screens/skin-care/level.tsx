import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { leftInWords } from "./data";
import { colors } from "./theme";

const STEP = 5;
const SETTLE = { stiffness: 220, damping: 24 };

type Props = {
  height: number;
  /** Where full and empty are, in pixels from the top. */
  full: number;
  empty: number;
  left: number;
  onLeft: (left: number) => void;
  children: ReactNode;
};

/** A line across the bottle that you pull to where the contents end. */
export function Level({ height, full, empty, left, onLeft, children }: Props) {
  const still = useReducedMotion();
  const room = Math.max(empty - full, 1);
  const rest = empty - (left / 100) * room;
  const y = useSharedValue(rest);
  const held = useSharedValue(false);
  const from = useSharedValue(0);

  useEffect(() => {
    if (!held.get()) y.set(still ? rest : withSpring(rest, SETTLE));
  }, [rest, still, y, held]);

  const pull = usePanGesture({
    activeOffsetY: [-4, 4],
    onActivate: () => {
      held.set(true);
      from.set(y.get());
    },
    onUpdate: (event) => {
      const to = Math.min(Math.max(from.get() + event.translationY, full), empty);
      y.set(to);
      scheduleOnRN(onLeft, Math.round(((empty - to) / room) * (100 / STEP)) * STEP);
    },
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      const near = Math.round(((empty - y.get()) / room) * (100 / STEP)) * STEP;
      const to = empty - (near / 100) * room;
      y.set(still ? to : withSpring(to, SETTLE));
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() - 24 }] }));

  return (
    <View style={{ height }}>
      {children}
      <GestureDetector gesture={pull}>
        <Animated.View
          role="slider"
          aria-label="How much is left"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={left}
          aria-valuetext={leftInWords(left)}
          accessibilityValue={{ text: leftInWords(left) }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            const by = event.nativeEvent.actionName === "increment" ? STEP : -STEP;
            onLeft(Math.min(Math.max(left + by, 0), 100));
          }}
          style={[styles.pull, move]}
        >
          <View style={styles.line} />
          <View style={styles.knob}>
            <View style={styles.grip} />
            <View style={styles.grip} />
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  pull: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 20,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
  },
  line: { flex: 1, height: 2, backgroundColor: colors.ink },
  knob: {
    width: 48,
    height: 36,
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.white,
    boxShadow: "0 2px 8px rgba(32,51,63,0.2)",
  },
  grip: { width: 18, height: 2, borderRadius: 1, backgroundColor: colors.ink },
});
