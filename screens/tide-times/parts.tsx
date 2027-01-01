import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; yellow?: boolean; onPress: () => void };

export function Button({ word, yellow = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: yellow ? colors.yellow : colors.deep },
        pressed && { backgroundColor: yellow ? colors.yellowDeep : colors.night },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.word, { color: yellow ? colors.ink : colors.foam }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

type IconProps = { label: string; icon?: LucideIcon; color: string; onPress: () => void };

export function IconButton({ label, icon: Icon = ArrowLeft, color, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      <Icon size={26} strokeWidth={2} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 16,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 17, textAlign: "center" },
  // The icon lines up with the text below it, the touch area reaches past it.
  icon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: -11,
  },
});
