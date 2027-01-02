import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { wineAt } from "./cellar";
import { Bottle, SLIM } from "./glass";

/**
 * The bottle you pulled out, lying on its side with the cap to the right.
 * A new one waits until the old one is back in, then slides out.
 */
export function Pulled({ slot, long }: { slot: number; long: number }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(slot);
  const out = useSharedValue(1);
  const thick = long * SLIM;
  const wine = wineAt(still ? slot : shown);

  useEffect(() => {
    if (still) {
      out.set(1);
    } else if (shown === slot) {
      out.set(withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }));
    } else {
      out.set(
        withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }, (finished) => {
          "worklet";
          if (finished) scheduleOnRN(setShown, slot);
        }),
      );
    }
  }, [slot, shown, still, out]);

  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (out.get() - 1) * long }],
  }));

  return (
    <Animated.View style={[{ width: long, height: thick }, slide]}>
      {wine && (
        <View
          style={[
            styles.lying,
            { left: (long - thick) / 2, top: (thick - long) / 2, width: thick, height: long },
          ]}
        >
          <Bottle wine={wine} tall={long} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  lying: { position: "absolute", transform: [{ rotate: "90deg" }] },
});
