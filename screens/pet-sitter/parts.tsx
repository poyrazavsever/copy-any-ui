import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type FootProps = { word: string; off?: boolean; onPress: () => void };

export function Foot({ word, off, onPress }: FootProps) {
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
          off && { backgroundColor: colors.rule },
          pressed && { opacity: 0.88 },
        ]}
      >
        <Text maxFontSizeMultiplier={1.3} style={[styles.word, off && { color: colors.muted }]}>
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

export function Back({ dark, onPress }: { dark?: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [
        styles.back,
        dark && { backgroundColor: colors.chestnut },
        pressed && { opacity: 0.7 },
      ]}
    >
      <ArrowLeft size={24} strokeWidth={2.6} color={dark ? colors.white : colors.chestnut} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 20, paddingTop: 10 },
  button: {
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.chestnut,
    borderRadius: 22,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.white },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 24,
  },
});
