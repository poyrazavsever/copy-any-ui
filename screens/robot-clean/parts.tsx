import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import type { Run } from "./run";
import { colors, fonts, tight } from "./theme";

type ButtonProps = {
  label: string;
  icon?: ReactNode;
  quiet?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function Button({ label, icon, quiet, disabled, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.floor },
        disabled && { backgroundColor: colors.line },
        pressed && { opacity: 0.8 },
      ]}
    >
      {icon}
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, (quiet || disabled) && { color: colors.ink }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** What the robot is doing, in a few words. */
export function headline({ stage, picked, roomName }: Run) {
  if (stage === "done") return "All clean";
  if (stage === "ready") return picked.length ? "Ready to clean" : "Pick a room";
  if (stage === "paused") return "Paused";
  return roomName ? `Cleaning the ${roomName.toLowerCase()}` : "Driving home";
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.grass,
    borderRadius: 12,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onGrass },
});
