import * as Haptics from "expo-haptics";
import { Lock, LockOpen } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { colors, fonts, tight } from "./theme";

const LONG = 1100;

/** Keep your finger on it until it is full. Let go early and nothing happens. */
export function Hold({ open, onChange }: { open: boolean; onChange: (open: boolean) => void }) {
  const still = useReducedMotion();
  const at = useSharedValue(0);
  const [held, setHeld] = useState(false);

  const done = () => {
    setHeld(false);
    onChange(!open);
    at.set(withTiming(0, { duration: 0 }));
    if (Platform.OS === "web") return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  };
  const press = () => {
    setHeld(true);
    at.set(
      withTiming(1, { duration: LONG, easing: Easing.linear }, (full) => {
        if (full) scheduleOnRN(done);
      }),
    );
  };
  const release = () => {
    setHeld(false);
    at.set(withTiming(0, { duration: 220 }));
  };

  // With reduced motion the button fills without a moving edge.
  const fill = useAnimatedStyle(() =>
    still ? { width: "100%", opacity: at.get() } : { width: `${at.get() * 100}%`, opacity: 1 },
  );
  const Icon = open ? LockOpen : Lock;
  const word = open ? "Hold to lock" : "Hold to unlock";

  return (
    <Pressable
      role="button"
      aria-label={word}
      onPressIn={press}
      onPressOut={release}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={done}
      style={[styles.hold, { backgroundColor: open ? colors.petrolSoft : colors.fresh }]}
    >
      <Animated.View style={[styles.fill, fill, open && { backgroundColor: colors.teal }]} />
      <View style={styles.words}>
        <Icon size={24} strokeWidth={2.3} color={open ? colors.white : colors.ink} />
        <Text maxFontSizeMultiplier={1.2} style={[styles.word, open && { color: colors.white }]}>
          {held ? "Keep holding" : word}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hold: { minHeight: 72, overflow: "hidden", justifyContent: "center", borderRadius: 14 },
  fill: { position: "absolute", top: 0, bottom: 0, left: 0, backgroundColor: colors.white },
  words: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ink },
});
