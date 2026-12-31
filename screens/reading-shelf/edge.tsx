import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";

const TALL = 84;
const LINES = Array.from({ length: 48 }, (_, index) => index);

type Props = { page: number; pages: number; onChange: (page: number) => void };

/** The closed book from the side. Drag the ribbon through its pages, or tap where you are. */
export function Edge({ page, pages, onChange }: Props) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const at = useSharedValue(page / pages);
  const from = useSharedValue(0);
  const held = useSharedValue(false);

  // Steps from the buttons glide; under a finger the ribbon is already there.
  useEffect(() => {
    if (held.get()) return;
    at.set(still ? page / pages : withTiming(page / pages, { duration: 180 }));
  }, [page, pages, still, at, held]);

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      held.set(true);
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      if (wide === 0) return;
      const next = Math.min(1, Math.max(0, from.get() + event.translationX / wide));
      at.set(next);
      scheduleOnRN(onChange, Math.round(next * pages));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      if (wide > 0) scheduleOnRN(onChange, Math.round((event.x / wide) * pages));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const read = useAnimatedStyle(() => ({ transform: [{ translateX: (at.get() - 1) * wide }] }));
  const ribbon = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * wide }] }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Page you are on"
        aria-valuemin={0}
        aria-valuemax={pages}
        aria-valuenow={page}
        aria-valuetext={`Page ${page} of ${pages}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 5 : -5;
          onChange(Math.min(pages, Math.max(0, page + by)));
        }}
        onLayout={(event) => setWide(event.nativeEvent.layout.width)}
        style={styles.touch}
      >
        <View style={styles.block}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.read, read]} />
          <View style={styles.lines}>
            {LINES.map((line) => (
              <View key={line} style={styles.line} />
            ))}
          </View>
        </View>
        <Animated.View style={[styles.ribbon, ribbon]}>
          <Svg width={16} height={TALL + 30} viewBox={`0 0 16 ${TALL + 30}`}>
            <Path d={`M0 0H16V${TALL + 30}L8 ${TALL + 22}L0 ${TALL + 30}Z`} fill={colors.ink} />
          </Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touch: { height: TALL + 34, paddingTop: 4 },
  block: { height: TALL, overflow: "hidden", backgroundColor: colors.paperDeep, borderRadius: 3 },
  read: { backgroundColor: colors.coral },
  lines: { flex: 1, flexDirection: "row", justifyContent: "space-evenly" },
  line: { width: 1, backgroundColor: colors.ink, opacity: 0.16 },
  ribbon: { position: "absolute", top: 0, left: -8 },
});
