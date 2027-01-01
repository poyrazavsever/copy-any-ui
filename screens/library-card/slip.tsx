import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { dayAt, type Hold, KEPT } from "./data";
import { colors, fonts, tight } from "./theme";

/** The paper slip that goes into the book with your name on it. */
export function Slip({ hold, onCancel }: { hold: Hold; onCancel: () => void }) {
  const still = useReducedMotion();
  const out = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    out.set(still ? 1 : withSpring(1, { stiffness: 120, damping: 18, mass: 1 }));
  }, [still, out]);
  const come = useAnimatedStyle(() => ({
    opacity: Math.min(out.get() * 2, 1),
    transform: [{ translateY: (1 - out.get()) * -70 }],
  }));
  const from = dayAt(hold.day);
  const until = dayAt(hold.day + KEPT);

  return (
    <Animated.View style={[styles.slip, come]}>
      <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.title}>
        We hold it for you
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.text}>
        {hold.branch}, from {from.text} until {until.text}. Bring your card.
      </Text>
      <View style={styles.line} />
      <Pressable role="button" onPress={onCancel} style={styles.cancel}>
        <Text maxFontSizeMultiplier={1.2} style={styles.cancelText}>
          Let it go again
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slip: {
    marginHorizontal: 20,
    marginTop: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 6,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  title: {
    ...tight,
    fontFamily: fonts.narrow,
    fontSize: 44,
    lineHeight: 50,
    color: colors.oxblood,
  },
  text: {
    ...tight,
    paddingTop: 6,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
  line: { height: 1.5, marginTop: 18, backgroundColor: colors.page },
  cancel: { minHeight: 52, justifyContent: "center" },
  cancelText: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.oxblood },
});
