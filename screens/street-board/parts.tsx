import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type FootProps = { word: string; quiet?: boolean; off?: boolean; onPress: () => void };

export function Foot({ word, quiet, off, onPress }: FootProps) {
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
          quiet && { backgroundColor: colors.grassPale },
          off && { backgroundColor: colors.rule },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.word, quiet && { color: colors.ink }, off && { color: colors.muted }]}
        >
          {word}
        </Text>
      </Pressable>
    </View>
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
  foot: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: colors.paper },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.brick,
    borderRadius: 8,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.paper },
  back: { width: 48, height: 48, justifyContent: "center" },
});
