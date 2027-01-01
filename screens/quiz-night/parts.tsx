import { X } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type Props = { word: string; light?: boolean; onPress: () => void };

export function Button({ word, light, onPress }: Props) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        light && { backgroundColor: colors.white },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        style={[styles.word, light && { color: colors.navy }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

export function Close({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
    >
      <X size={28} strokeWidth={3} color={colors.navy} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 18,
    backgroundColor: colors.navy,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.white },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
