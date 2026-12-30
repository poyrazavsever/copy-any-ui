import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = { label: string; onPress: () => void; off?: boolean; children?: ReactNode };

/** The one wide button at the foot of a page. */
export function PillButton({ label, onPress, off = false, children }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, off && styles.off, pressed && { opacity: 0.85 }]}
    >
      {children}
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, off && { color: colors.muted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.aubergine,
    borderRadius: 30,
  },
  off: { backgroundColor: colors.tint },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.white },
});
