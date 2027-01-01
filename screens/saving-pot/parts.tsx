import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off, onPress }: ButtonProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <Pressable
        role="button"
        aria-disabled={off}
        disabled={off}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          off && { backgroundColor: colors.sand },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1.3}
          style={[styles.word, off && { color: colors.muted }]}
        >
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 24, paddingTop: 10 },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brick,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: "#FFFFFF" },
  back: { width: 48, height: 48, justifyContent: "center" },
});
