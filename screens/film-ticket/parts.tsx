import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} color={colors.cream} />
    </Pressable>
  );
}

type MainProps = { label: string; off?: boolean; onPress: () => void };

export function Main({ label, off, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        off && { backgroundColor: colors.plumSoft },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[styles.word, off && { color: colors.muted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  main: {
    minHeight: 60,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.pink,
    borderRadius: 18,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
