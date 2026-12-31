import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; quiet?: boolean; onPress: () => void };

export function BigButton({ word, off = false, quiet = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (quiet || off) && { backgroundColor: colors.mist },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, off && { color: colors.muted }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type SquareProps = { icon: LucideIcon; label: string; onPress: () => void };

export function SquareButton({ icon: Icon, label, onPress }: SquareProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.square, pressed && { opacity: 0.75 }]}
    >
      <Icon size={24} strokeWidth={2.2} color={colors.ink} />
    </Pressable>
  );
}

/** The bar at the bottom of every page: what it costs on the left, what comes next on the right. */
export function Foot({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>{children}</View>
  );
}

export function Sum({ price, time }: { price: string; time: string }) {
  return (
    <View aria-live="polite" style={styles.sum}>
      <Text maxFontSizeMultiplier={1.15} style={styles.price}>
        {price}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.time}>
        {time}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.lemon,
    borderRadius: 16,
  },
  word: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    color: colors.ink,
  },
  square: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 14,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
  },
  sum: { minWidth: 112 },
  price: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  time: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
});
