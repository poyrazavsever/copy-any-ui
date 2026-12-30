import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type MainButtonProps = {
  word: string;
  /** Turns the button into a switch that shows it is on. */
  on?: boolean;
  onPress: () => void;
};

export function MainButton({ word, on, onPress }: MainButtonProps) {
  return (
    <Pressable
      role={on === undefined ? "button" : "switch"}
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => [styles.main, on && styles.on, pressed && { opacity: 0.88 }]}
    >
      {on && <Check size={21} strokeWidth={2.6} color={colors.navy} />}
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, on && { color: colors.navy }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  main: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.navy,
    borderRadius: 18,
  },
  on: { backgroundColor: colors.mint },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.onNavy },
});
