import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { PAINTS } from "./data";

const HIGH = 76;
const LOW = 52;
const SPRING = { stiffness: 420, damping: 30 };

/** Twelve colours side by side. Tap one, or run the thumb along them and the wall follows. */
export function Strip({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const [width, setWidth] = useState(0);
  const at = PAINTS.findIndex((one) => one.id === id);
  const pick = (next: number) => {
    const one = PAINTS[Math.min(PAINTS.length - 1, Math.max(0, next))];
    if (!one || one.id === id) return;
    onPick(one.id);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  // No distance first, so a tap picks on the way down as well.
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      scheduleOnRN(pick, Math.floor((event.x / width) * PAINTS.length));
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(pick, Math.floor((event.x / width) * PAINTS.length));
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Wall colour"
        aria-valuemin={1}
        aria-valuemax={PAINTS.length}
        aria-valuenow={at + 1}
        aria-valuetext={PAINTS[at]?.name}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          pick(at + (event.nativeEvent.actionName === "increment" ? 1 : -1))
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.strip}
      >
        {PAINTS.map((one) => (
          <Chip key={one.id} hex={one.hex} on={one.id === id} />
        ))}
      </View>
    </GestureDetector>
  );
}

function Chip({ hex, on }: { hex: string; on: boolean }) {
  const still = useReducedMotion();
  const up = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    up.set(still ? to : withSpring(to, SPRING));
  }, [on, still, up]);
  const rise = useAnimatedStyle(() => ({ height: LOW + up.get() * (HIGH - LOW) }));
  return <Animated.View style={[styles.chip, { backgroundColor: hex }, rise]} />;
}

const styles = StyleSheet.create({
  strip: { height: HIGH + 8, flexDirection: "row", alignItems: "flex-end" },
  chip: { flex: 1 },
});
