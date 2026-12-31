import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; dark?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, dark = false, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        { backgroundColor: dark ? colors.night : colors.plum },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon size={24} strokeWidth={2.2} color={colors.bone} />
    </Pressable>
  );
}

type ButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function BigButton({ word, quiet = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.plum },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.word, { color: quiet ? colors.bone : colors.night }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 52, height: 52, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.bone,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 19, textAlign: "center" },
});
