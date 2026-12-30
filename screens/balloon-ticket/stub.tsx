import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Bars, Edge } from "./perforation";
import { colors, fonts, tight } from "./theme";

/** How far a finger pulls before the paper gives way. */
const PULL = 150;

type Props = {
  width: number;
  height: number;
  /** How far it has to fall to leave the screen. */
  drop: number;
  torn: boolean;
  code: string;
  onTear: () => void;
};

export function Stub({ width, height, drop, torn, code, onTear }: Props) {
  const still = useReducedMotion();
  /** 0 is attached; at 1 the last bit of paper gives way. It hangs on the left side. */
  const pull = useSharedValue(0);
  const fall = useSharedValue(0);
  /** 1 from the first move until just after the finger lifts. */
  const dragged = useSharedValue(0);

  useEffect(() => {
    if (still) {
      pull.set(torn ? 1 : 0);
      fall.set(torn ? 1 : 0);
    } else if (torn) {
      pull.set(withTiming(1, { duration: 240, easing: Easing.out(Easing.quad) }));
      fall.set(withDelay(170, withTiming(1, { duration: 720, easing: Easing.in(Easing.quad) })));
    } else {
      fall.set(withSpring(0, { stiffness: 120, damping: 19 }));
      pull.set(withDelay(160, withSpring(0, { stiffness: 160, damping: 18 })));
    }
  }, [torn, still, pull, fall]);

  const pan = usePanGesture({
    enabled: !torn,
    activeOffsetX: [-8, 8],
    onUpdate: (event) => {
      "worklet";
      dragged.set(1);
      const way = Math.hypot(event.translationX, Math.max(0, event.translationY)) - 8;
      pull.set(Math.min(Math.max(way / PULL, 0), 1));
    },
    onDeactivate: () => {
      "worklet";
      if (pull.get() > 0.45) scheduleOnRN(onTear);
      else pull.set(withSpring(0, { stiffness: 260, damping: 18 }));
      dragged.set(withDelay(120, withTiming(0, { duration: 1 })));
    },
  });

  const paper = useAnimatedStyle(() => ({
    transform: [
      { translateX: fall.get() * width * 0.1 },
      { translateY: pull.get() * 4 + fall.get() * drop },
      { rotate: `${pull.get() * 9 + fall.get() * 17}deg` },
    ],
  }));

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        aria-hidden={torn}
        pointerEvents={torn ? "none" : "auto"}
        style={[styles.stub, { width, height }, paper]}
      >
        <Pressable
          role="button"
          aria-label="Check in"
          disabled={torn}
          // A pull that was let go too early must not count as a tap.
          onPress={() => dragged.get() === 0 && onTear()}
          style={({ pressed }) => [styles.press, pressed && { opacity: 0.9 }]}
        >
          <Edge width={width} color={colors.stub} side="below" />
          <View style={styles.inside}>
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.2} style={styles.action}>
                Check in
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.code}>
                {code}
              </Text>
            </View>
            <Bars height={height * 0.46} color={colors.onStub} />
          </View>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  stub: { transformOrigin: "0% 0%" },
  press: { flex: 1 },
  inside: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 22,
    paddingBottom: 8,
    backgroundColor: colors.stub,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  words: { flexShrink: 1, gap: 2 },
  action: { ...tight, fontFamily: fonts.bold, fontSize: 25, lineHeight: 30, color: colors.onStub },
  code: { ...tight, fontFamily: fonts.mono, fontSize: 15, lineHeight: 20, color: colors.onStub },
});
