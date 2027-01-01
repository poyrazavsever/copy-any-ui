import { Lock, LockOpen } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const HOLD = 800;
/** How long the lock stays open. Set it to what your lock does. */
const OPEN_FOR = 5000;

type Props = { open: boolean; onOpen: () => void; onLock: () => void };

/** Hold it until it is full and the door unlocks; then it runs empty and the door is locked again. */
export function Unlock({ open, onOpen, onLock }: Props) {
  const still = useReducedMotion();
  const full = useSharedValue(open ? 1 : 0);

  const press = () => {
    if (open) return;
    const config = { duration: HOLD * (1 - full.get()), easing: Easing.linear };
    full.set(
      withTiming(1, config, (done) => {
        "worklet";
        if (done) scheduleOnRN(onOpen);
      }),
    );
  };
  const release = () => {
    if (!open && full.get() < 1) full.set(withTiming(0, { duration: 180 }));
  };

  // The timer locks it, the bar only shows the time. So it also works with motion switched off.
  useEffect(() => {
    if (!open) return;
    full.set(still ? 1 : withTiming(0, { duration: OPEN_FOR, easing: Easing.linear }));
    const timer = setTimeout(() => {
      onLock();
      full.set(0);
    }, OPEN_FOR);
    return () => {
      clearTimeout(timer);
      cancelAnimation(full);
    };
  }, [open, still, onLock, full]);

  const fill = useAnimatedStyle(() => ({ width: `${full.get() * 100}%` }));
  const Icon = open ? LockOpen : Lock;
  return (
    <Pressable
      role="button"
      aria-label={open ? "Door is open" : "Hold to open"}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={() => !open && onOpen()}
      onPressIn={press}
      onPressOut={release}
      style={styles.button}
    >
      <Animated.View style={[styles.fill, fill]} />
      <View style={styles.words}>
        <Icon size={20} strokeWidth={2.2} color={colors.white} />
        <Text maxFontSizeMultiplier={1.15} style={styles.word}>
          {open ? "Open" : "Hold to open"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // Its words are longer than those of the button beside it.
    flex: 1.2,
    minHeight: 62,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
    borderRadius: 31,
  },
  words: { flexDirection: "row", alignItems: "center", gap: 7 },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: "#4A5FA3" },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
});
