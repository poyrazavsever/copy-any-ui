import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Sheet } from "./sheet";
import type { SketchPage } from "./sketchbook";

const GAP = 16;
const SETTLE = { stiffness: 240, damping: 30 };

type Props = { book: SketchPage[]; at: number; wide: number; onTurn: (at: number) => void };

/** The pages side by side, one in the middle. Swipe to leaf through. */
export function Pager({ book, at, wide, onTurn }: Props) {
  const still = useReducedMotion();
  const way = wide + GAP;
  const shown = useSharedValue(at);
  const from = useSharedValue(at);
  const last = book.length - 1;

  useEffect(() => {
    shown.set(still ? at : withSpring(at, SETTLE));
  }, [at, still, shown]);

  const pan = usePanGesture({
    // Sideways only, so the page can still scroll up and down.
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      from.set(shown.get());
    },
    onUpdate: (event) => {
      "worklet";
      const to = from.get() - event.translationX / way;
      // Past the first and the last page the book gives way only a little.
      const kept = Math.min(Math.max(to, 0), last);
      shown.set(kept + (to - kept) * 0.25);
    },
    onDeactivate: (event) => {
      "worklet";
      const aim = Math.round(shown.get() - (event.velocityX / way) * 0.15);
      const near = Math.round(from.get());
      const to = Math.min(Math.max(aim, near - 1, 0), near + 1, last);
      shown.set(still ? to : withSpring(to, SETTLE));
      scheduleOnRN(onTurn, to);
    },
  });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: -shown.get() * way }] }));

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.window}>
        <Animated.View style={[styles.row, { width: wide }, row]}>
          {book.map((page, i) => (
            <View key={page.id} aria-hidden={i !== at} style={{ width: wide, flexShrink: 0 }}>
              <Sheet page={page} number={i + 1} wide={wide} />
            </View>
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  window: { alignItems: "center", overflow: "hidden", paddingVertical: 4 },
  row: { flexDirection: "row", gap: GAP },
});
