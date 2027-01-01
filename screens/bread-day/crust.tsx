import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { crustName, LID_OFF } from "./data";
import { colors, crusts } from "./theme";

const MARK = 10;
const { least, most } = LID_OFF;

type Props = {
  /** Runs smoothly under the thumb; the minutes below jump. */
  exact: SharedValue<number>;
  minutes: number;
  onChange: (minutes: number) => void;
};

/** A strip of crust from pale to dark. Drag along it and the loaf takes that colour. */
export function Crust({ exact, minutes, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const run = Math.max(1, width - MARK);

  const pick = (next: number) => {
    const safe = Math.max(least, Math.min(most, next));
    if (safe === minutes) return;
    onChange(safe);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  const pan = usePanGesture({
    minDistance: 0,
    onUpdate: (event) => {
      "worklet";
      const part = Math.max(0, Math.min(1, (event.x - MARK / 2) / run));
      const next = least + part * (most - least);
      exact.set(next);
      scheduleOnRN(pick, Math.round(next));
    },
    onFinalize: (event) => {
      "worklet";
      const part = Math.max(0, Math.min(1, (event.x - MARK / 2) / run));
      const next = Math.round(least + part * (most - least));
      exact.set(withTiming(next, { duration: 220 }));
      scheduleOnRN(pick, next);
    },
  });
  const step = (by: number) => {
    const next = Math.max(least, Math.min(most, minutes + by));
    exact.set(withTiming(next, { duration: 220 }));
    pick(next);
  };
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: ((exact.get() - least) / (most - least)) * run }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Crust"
        aria-valuemin={least}
        aria-valuemax={most}
        aria-valuenow={minutes}
        aria-valuetext={`${crustName(minutes)}, ${minutes} minutes`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.touch}
      >
        <LinearGradient
          colors={[crusts.pale, crusts.golden, crusts.dark]}
          locations={[0, 1 / 3, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.strip}
        />
        <Animated.View style={[styles.mark, move]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touch: { height: 64, justifyContent: "center" },
  strip: { height: 40 },
  mark: {
    position: "absolute",
    left: 0,
    width: MARK,
    height: 64,
    backgroundColor: colors.white,
    boxShadow: "0 0 0 2px #1A3560",
  },
});
