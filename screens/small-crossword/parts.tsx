import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; color?: string; onPress: () => void };

export function IconButton({ icon: Icon, label, color = colors.ink, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      <Icon size={25} strokeWidth={1.8} color={color} />
    </Pressable>
  );
}

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.press }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 2,
    backgroundColor: colors.persimmon,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
});
