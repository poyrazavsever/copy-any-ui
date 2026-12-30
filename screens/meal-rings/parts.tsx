import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

/** The one tomato button of each page. */
export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.word}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tomato,
    borderRadius: 29,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onTomato },
});
