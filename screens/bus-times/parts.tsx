import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; side?: string; white?: boolean; onPress: () => void };

/** The wide button that ends every page. `side` is a second word at its right end. */
export function Button({ word, side, white, onPress }: ButtonProps) {
  const color = { color: white ? colors.blue : colors.white };
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        white && { backgroundColor: colors.white },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, color]}>
        {word}
      </Text>
      {side && (
        <Text maxFontSizeMultiplier={1.2} style={[styles.word, color]}>
          {side}
        </Text>
      )}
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
      <ArrowLeft size={28} strokeWidth={2.6} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "center",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.blue,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, fontVariant: ["tabular-nums"] },
  back: { width: 48, height: 48, justifyContent: "center" },
});
