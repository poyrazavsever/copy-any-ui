import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { dayAt, LOAN, type Loan } from "./data";
import { colors, fonts, tight } from "./theme";

/** A book at home. The white strip is the time it has left, and renewing lets it out once more. */
export function LoanRow({ loan, onRenew }: { loan: Loan; onRenew: () => void }) {
  const still = useReducedMotion();
  const part = loan.left / LOAN;
  const long = useSharedValue(part);
  useEffect(() => {
    long.set(still ? part : withSpring(part, { stiffness: 90, damping: 16, mass: 1 }));
  }, [part, still, long]);
  const strip = useAnimatedStyle(() => ({ width: `${long.get() * 100}%` }));

  return (
    <View style={styles.row}>
      <Animated.View style={[styles.strip, strip]} />
      <Text aria-hidden maxFontSizeMultiplier={1} style={styles.left}>
        {loan.left}
      </Text>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.title}>
          {loan.title}
        </Text>
        <Text
          aria-live="polite"
          aria-label={`${loan.left} days left, back by ${dayAt(loan.left).text}`}
          maxFontSizeMultiplier={1.2}
          style={styles.when}
        >
          days, until {dayAt(loan.left).number} {dayAt(loan.left).month}
        </Text>
      </View>
      {loan.renewed ? (
        <Text maxFontSizeMultiplier={1.1} style={styles.renewed}>
          Renewed
        </Text>
      ) : (
        <Pressable
          role="button"
          aria-label={`Renew ${loan.title}`}
          onPress={onRenew}
          style={({ pressed }) => [styles.renew, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.1} style={styles.renewText}>
            Renew
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 74,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    paddingRight: 10,
    borderRadius: 6,
    backgroundColor: colors.deep,
  },
  strip: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: colors.white },
  left: {
    ...tight,
    width: 62,
    textAlign: "center",
    fontFamily: fonts.narrow,
    fontSize: 46,
    lineHeight: 52,
    color: colors.oxblood,
  },
  words: { flex: 1, paddingRight: 6 },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  renew: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: colors.oxblood,
  },
  renewText: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.white },
  renewed: { ...tight, paddingRight: 4, fontFamily: fonts.strong, fontSize: 15, color: colors.ink },
});
