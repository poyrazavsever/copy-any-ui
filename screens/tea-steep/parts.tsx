import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={27} strokeWidth={1.5} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.pure,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.ink },
  back: { width: 46, height: 48, justifyContent: "center" },
});
