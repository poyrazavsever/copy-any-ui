import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: colors.redDeep },
        off && { backgroundColor: colors.muted },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

type IconProps = { label: string; children: ReactNode; onPress: () => void };

export function IconButton({ label, children, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 4,
    backgroundColor: colors.red,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.card },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
