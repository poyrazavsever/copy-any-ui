import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { text: string; look?: "white" | "cobalt" | "pale"; onPress: () => void };

const LOOKS = {
  white: { back: colors.white, text: colors.cobalt },
  cobalt: { back: colors.cobalt, text: colors.white },
  pale: { back: colors.pale, text: colors.cobalt },
};

/** The one main button of a page. */
export function Button({ text, look = "white", onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: LOOKS[look].back },
        pressed && styles.pressed,
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.buttonText, { color: LOOKS[look].text }]}>
        {text}
      </Text>
    </Pressable>
  );
}

export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back to the ride"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} strokeWidth={2.4} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 18,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  buttonText: { ...tight, fontFamily: fonts.bold, fontSize: 18 },
  back: { width: 48, height: 48, marginLeft: -11, alignItems: "center", justifyContent: "center" },
});
