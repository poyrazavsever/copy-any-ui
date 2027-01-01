import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; icon?: ReactNode; onPress: () => void };

export function Button({ word, quiet, icon, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.field },
        pressed && { opacity: 0.75 },
      ]}
    >
      {icon}
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, quiet && { color: colors.ink }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.ink,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.field },
});
