import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; light?: boolean; onPress: () => void };

export function Button({ word, light, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: light ? colors.milk : pressed ? colors.jam : colors.raspberry },
        light && pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.2}
        style={[styles.word, light && { color: colors.raspberry }]}
      >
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
      <ArrowLeft size={26} strokeWidth={2.4} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 29,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.white },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
