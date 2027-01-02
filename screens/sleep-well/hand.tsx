import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { angleOf } from "./turn";

type HandProps = {
  at: SharedValue<number>;
  reach: number;
  centre: number;
  color: string;
  label: string;
  /** Least, now and most. */
  range: [number, number, number];
  says: string;
  onStep: (by: 1 | -1) => void;
};

/** One hand of the clock, turned around the middle of the face. */
export function Hand({ at, reach, centre, color, label, range, says, onStep }: HandProps) {
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${angleOf(at.get())}rad` }] }));
  return (
    <Animated.View
      role="slider"
      accessible
      tabIndex={0}
      aria-label={label}
      aria-valuemin={range[0]}
      aria-valuenow={range[1]}
      aria-valuemax={range[2]}
      aria-valuetext={says}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) =>
        onStep(event.nativeEvent.actionName === "increment" ? 1 : -1)
      }
      style={[
        styles.hand,
        { left: centre - 22, top: centre - reach, height: reach + 9 },
        { transformOrigin: [22, reach, 0] },
        turn,
      ]}
    >
      <View style={[styles.bar, { backgroundColor: color }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hand: { position: "absolute", width: 44, alignItems: "center" },
  bar: { flex: 1, width: 18, borderRadius: 9 },
});
