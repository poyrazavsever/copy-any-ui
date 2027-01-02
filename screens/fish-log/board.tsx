import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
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
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { type Kind, SHORTEST } from "./data";
import { Fish, sizeOf } from "./fish";
import { colors, fonts, tight } from "./theme";

const DEEP = 58;
const SETTLE = { stiffness: 260, damping: 32 };

type Props = {
  kind: Kind;
  cm: number;
  onCm: (cm: number) => void;
  /** Where the nose lies, and the room from there to the end of the board. */
  left: number;
  long: number;
};

/** A measuring board: the nose lies against the stop, drag the tail to where it ends. */
export function Board({ kind, cm, onCm, left, long }: Props) {
  const still = useReducedMotion();
  const most = kind.board;
  const one = long / most;
  const { height } = sizeOf(kind.id, long);
  const at = useSharedValue(cm);
  const from = useSharedValue(cm);
  const byHand = useSharedValue(false);
  const told = useRef(cm);

  // A button or another kind changed the number: the fish follows.
  useEffect(() => {
    if (told.current === cm) return;
    told.current = cm;
    byHand.set(false);
    at.set(still ? cm : withSpring(cm, SETTLE));
  }, [cm, still, at, byHand]);

  const report = useCallback(
    (now: number) => {
      told.current = now;
      if (Platform.OS !== "web") Haptics.selectionAsync();
      onCm(now);
    },
    [onCm],
  );
  useAnimatedReaction(
    () => Math.round(at.get()),
    (now, before) => {
      if (before !== null && now !== before && byHand.get()) scheduleOnRN(report, now);
    },
  );

  const pan = usePanGesture({
    // Only sideways drags measure, so the page can still scroll.
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      byHand.set(true);
      from.set(at.get());
    },
    onUpdate: (event) => {
      "worklet";
      at.set(Math.min(most, Math.max(SHORTEST, from.get() + event.translationX / one)));
    },
    onDeactivate: () => {
      "worklet";
      at.set(still ? Math.round(at.get()) : withSpring(Math.round(at.get()), SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      byHand.set(true);
      const to = Math.round(Math.min(most, Math.max(SHORTEST, (event.x - left) / one)));
      at.set(still ? to : withSpring(to, { ...SETTLE, overshootClamping: true }));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const grow = useAnimatedStyle(() => ({ transform: [{ scale: at.get() / most }] }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * one }] }));

  // Long boards get fewer marks, or they run together.
  const [step, label] = most > 70 ? [5, 20] : [1, 10];
  const marks = Array.from({ length: most / step + 1 }, (_, i) => i * step);
  const path = marks
    .map((mark) => {
      const tall = mark % label === 0 ? 24 : mark % (label / 2) === 0 ? 17 : 10;
      return `M${left + mark * one} 0V${tall}`;
    })
    .join("");

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={`Length of the ${kind.name.toLowerCase()}`}
        aria-valuemin={SHORTEST}
        aria-valuemax={most}
        aria-valuenow={cm}
        aria-valuetext={`${cm} centimetres`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onCm(Math.min(most, Math.max(SHORTEST, cm + by)));
        }}
      >
        <View style={[styles.stage, { height: long * 0.44 }]}>
          <Animated.View style={[{ marginLeft: left, width: long, height }, styles.fish, grow]}>
            <Fish id={kind.id} long={long} faces="left" />
          </Animated.View>
        </View>
        <View style={styles.board}>
          <Svg width="100%" height={DEEP}>
            <Path d={path} stroke={colors.ink} strokeWidth={1.5} />
          </Svg>
          {marks
            .filter((mark) => mark % label === 0 && mark > 0)
            .map((mark) => (
              <Text
                key={mark}
                maxFontSizeMultiplier={1}
                style={[styles.label, { left: left + mark * one - 20 }]}
              >
                {mark}
              </Text>
            ))}
        </View>
        <View style={[styles.stop, { width: left }]} />
        <Animated.View style={[styles.tail, { left: left - 1.5 }, slide]}>
          <View style={styles.grip} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  stage: { justifyContent: "flex-end", overflow: "hidden" },
  fish: { transformOrigin: "left bottom" },
  board: { height: DEEP, backgroundColor: colors.reed },
  label: {
    ...tight,
    position: "absolute",
    top: 30,
    width: 40,
    fontFamily: fonts.strong,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
    color: colors.ink,
  },
  /** The upright end of the board, where the nose goes. */
  stop: {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: DEEP + 62,
    backgroundColor: colors.ink,
  },
  tail: {
    position: "absolute",
    bottom: -13,
    width: 3,
    height: DEEP + 75,
    alignItems: "center",
    justifyContent: "flex-end",
    backgroundColor: colors.ink,
  },
  grip: { width: 26, height: 26, backgroundColor: colors.ink, borderRadius: 6 },
});
