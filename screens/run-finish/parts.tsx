import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Fact({ size, value, label }: { size: number; value: string; label: string }) {
  return (
    <View>
      <Text
        allowFontScaling={false}
        style={[styles.value, { fontSize: size, lineHeight: size * 1.05 }]}
      >
        {value}
      </Text>
      <Text allowFontScaling={false} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

type SaveProps = { saved: boolean; onPress: () => void };

/** Saves in place; pressing it again takes the run out. */
export function SaveButton({ saved, onPress }: SaveProps) {
  return (
    <Pressable
      role="button"
      aria-label={saved ? "Saved to your runs. Take it out again" : "Save run"}
      onPress={onPress}
      style={({ pressed }) => [
        styles.save,
        saved && { backgroundColor: colors.line },
        pressed && { opacity: 0.8 },
      ]}
    >
      {saved && <Check size={24} strokeWidth={3} color={colors.ink} />}
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.3}
        style={[styles.saveWord, saved && { color: colors.ink }]}
      >
        {saved ? "Saved to your runs" : "Save run"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  value: { ...tight, fontFamily: fonts.number, color: colors.ink },
  label: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.ink },
  save: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 64,
    backgroundColor: colors.ink,
    borderRadius: 14,
  },
  saveWord: { ...tight, fontFamily: fonts.body, fontSize: 20, color: colors.line },
});
